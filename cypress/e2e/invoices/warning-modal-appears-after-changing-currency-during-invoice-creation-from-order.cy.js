import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  CURRENCIES,
  FUND_DISTRIBUTION_TYPES,
  INVOICE_BATCH_GROUPS,
  INVOICE_LINE_VIEW_FIELDS,
  INVOICE_PAYMENT_METHODS,
  INVOICE_VIEW_FIELDS,
  ORDER_STATUSES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { Budgets } from '../../support/fragments/finance';
import { InvoiceEditForm, Invoices, InvoiceView } from '../../support/fragments/invoices';
import InvoiceLineEditForm from '../../support/fragments/invoices/invoiceLineEditForm';
import DifferentCurrencyConfirmationModal from '../../support/fragments/invoices/modal/differentCurrencyConfirmationModal';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderLines,
  Orders,
} from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import DateTools from '../../support/utils/dateTools';
import getRandomPostfix from '../../support/utils/stringTools';

const defaultCurrencySymbol = '$';
const createdInvoiceCurrency = { name: CURRENCIES.EUR, symbol: '€' };
const editedInvoiceCurrency = { name: CURRENCIES.GBP, symbol: '£' };
const orderLinePrice = 10;

describe('Invoices', () => {
  const testData = {};

  before('Create test data', () => {
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C808485_Organization_${getRandomPostfix()}`,
    };
    testData.invoice = {
      invoiceDate: DateTools.getCurrentDate(),
      batchGroupName: INVOICE_BATCH_GROUPS.FOLIO,
      vendorInvoiceNo: `AT_C808485_${getRandomPostfix()}`,
      paymentMethod: INVOICE_PAYMENT_METHODS.EFT,
    };

    cy.getAdminToken();
    // Active Fund A with current budget having money allocation
    testData.finance = Budgets.createBudgetWithFundLedgerAndFYViaApi({
      budget: { allocated: 1000 },
    });
    testData.fund = testData.finance.fund;

    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    cy.getAcquisitionMethodsApi({
      query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
    }).then(({ body }) => {
      testData.acquisitionMethod = body.acquisitionMethods[0];
    });

    // Open order with one PO line in the default currency with Fund A in fund distribution
    cy.then(() => {
      Orders.createOrderViaApi({
        ...NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        reEncumber: true,
      }).then((order) => {
        testData.order = order;

        OrderLines.createOrderLineViaApi(
          BasicOrderLine.getDefaultOrderLine({
            purchaseOrderId: order.id,
            acquisitionMethod: testData.acquisitionMethod.id,
            title: `AT_C808485_POL_${getRandomPostfix()}`,
            listUnitPrice: orderLinePrice,
            poLineEstimatedPrice: orderLinePrice,
            fundDistribution: [
              {
                code: testData.fund.code,
                fundId: testData.fund.id,
                distributionType: FUND_DISTRIBUTION_TYPES.PERCENTAGE,
                value: 100,
              },
            ],
          }),
        ).then((orderLine) => {
          testData.orderLine = orderLine;
        });

        Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [
          CapabilitySets.uiInvoiceInvoiceEdit,
          CapabilitySets.uiInvoiceInvoiceCreate,
          CapabilitySets.uiOrdersOrdersView,
        ],
      );
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });
      // The details pane of the order is open
      Orders.selectOrderByPONumber(testData.order.poNumber);
      OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Users.deleteViaApi(testData.user.userId);
    Invoices.getInvoiceViaApi({
      query: `vendorInvoiceNo="${testData.invoice.vendorInvoiceNo}"`,
    }).then(({ invoices }) => {
      invoices.forEach(({ id }) => Invoices.deleteInvoiceViaApi(id));
    });
    Orders.deleteOrderViaApi(testData.order.id, false);
    Budgets.deleteBudgetWithFundLedgerAndFYViaApi({
      id: testData.finance.budget.id,
      fundId: testData.finance.fund.id,
      ledgerId: testData.finance.ledger.id,
      fiscalYearId: testData.finance.fiscalYear.id,
    });
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C808485 Warning modal appears after changing the currency during invoice creation from an order (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C808485'] },
    () => {
      // Step 1: Actions > "New invoice" > "Submit" in the "Create invoice" modal
      OrderDetails.createNewInvoice();
      InvoiceEditForm.waitLoading();
      InvoiceEditForm.checkCurrency(CURRENCIES.USD);

      // Step 2: Select a currency different from the one specified in the PO line
      InvoiceEditForm.fillInvoiceFields({ currency: createdInvoiceCurrency.name });
      DifferentCurrencyConfirmationModal.verifyInvoiceCurrencyChangeModalView();

      // Step 3: Click "Cancel" button
      DifferentCurrencyConfirmationModal.cancelInvoiceCurrencyChange();
      InvoiceEditForm.checkCurrency(CURRENCIES.USD);

      // Step 4: Select a currency different from the one specified in the PO line again
      InvoiceEditForm.fillInvoiceFields({ currency: createdInvoiceCurrency.name });
      DifferentCurrencyConfirmationModal.verifyInvoiceCurrencyChangeModalView();

      // Step 5: Click "Confirm" button
      DifferentCurrencyConfirmationModal.confirmInvoiceCurrencyChange();
      InvoiceEditForm.checkCurrency(createdInvoiceCurrency.name);

      // Step 6: Fill all mandatory fields and click "Save & close"
      InvoiceEditForm.fillInvoiceFields(testData.invoice);
      InvoiceEditForm.clickSaveButton();
      InvoiceView.waitLoading();
      InvoiceView.checkInvoiceDetails({
        title: testData.invoice.vendorInvoiceNo,
        invoiceInformation: [
          {
            key: INVOICE_VIEW_FIELDS.SUB_TOTAL,
            value: `${createdInvoiceCurrency.symbol}${orderLinePrice}.00`,
          },
          {
            key: INVOICE_VIEW_FIELDS.TOTAL_ADJUSTMENTS,
            value: `${createdInvoiceCurrency.symbol}0.00`,
          },
          {
            key: INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT,
            value: `${createdInvoiceCurrency.symbol}${orderLinePrice}.00`,
          },
          // the amount is converted with the exchange rate of the invoice, so only the currency is checked
          {
            key: INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT_EXCHANGED,
            value: defaultCurrencySymbol,
          },
        ],
      });

      // Step 7: Actions > "Edit" and select a currency different from the previous and PO line ones
      InvoiceView.openInvoiceEditForm();
      InvoiceEditForm.fillInvoiceFields({ currency: editedInvoiceCurrency.name });
      InvoiceEditForm.checkCurrency(editedInvoiceCurrency.name);

      // Step 8: Click "Save & close" button
      InvoiceEditForm.clickSaveButton();
      InvoiceView.waitLoading();
      InvoiceView.checkInvoiceDetails({
        title: testData.invoice.vendorInvoiceNo,
        invoiceInformation: [
          {
            key: INVOICE_VIEW_FIELDS.SUB_TOTAL,
            value: `${editedInvoiceCurrency.symbol}${orderLinePrice}.00`,
          },
          {
            key: INVOICE_VIEW_FIELDS.TOTAL_ADJUSTMENTS,
            value: `${editedInvoiceCurrency.symbol}0.00`,
          },
          {
            key: INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT,
            value: `${editedInvoiceCurrency.symbol}${orderLinePrice}.00`,
          },
          // the amount is converted with the exchange rate of the invoice, so only the currency is checked
          {
            key: INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT_EXCHANGED,
            value: defaultCurrencySymbol,
          },
        ],
      });

      // Step 9: "Invoice lines" accordion > Actions > "New blank line"
      InvoiceView.openInvoiceLineEditForm();

      // Step 10: Click "POL look-up" and select the PO line from preconditions
      InvoiceLineEditForm.selectOrderLines(testData.orderLine.poLineNumber);
      DifferentCurrencyConfirmationModal.verifyModalView();

      // Step 11: Click "Confirm" button
      DifferentCurrencyConfirmationModal.clickConfirmButton();
      InvoiceLineEditForm.checkFieldsConditions([
        {
          label: INVOICE_LINE_VIEW_FIELDS.DESCRIPTION,
          conditions: { value: testData.orderLine.titleOrPackage },
        },
        { label: 'POL number', conditions: { value: testData.orderLine.poLineNumber } },
        {
          label: INVOICE_LINE_VIEW_FIELDS.QUANTITY,
          conditions: { value: String(testData.orderLine.cost.quantityPhysical) },
        },
        {
          label: INVOICE_LINE_VIEW_FIELDS.SUB_TOTAL,
          conditions: { value: String(orderLinePrice) },
        },
      ]);

      // Step 12: Click "Save & close" button
      InvoiceLineEditForm.clickSaveButton();
      InvoiceView.waitLoading();
      InvoiceView.checkInvoiceDetails({
        title: testData.invoice.vendorInvoiceNo,
        invoiceInformation: [
          {
            key: INVOICE_VIEW_FIELDS.SUB_TOTAL,
            value: `${editedInvoiceCurrency.symbol}${orderLinePrice * 2}.00`,
          },
          {
            key: INVOICE_VIEW_FIELDS.TOTAL_ADJUSTMENTS,
            value: `${editedInvoiceCurrency.symbol}0.00`,
          },
          {
            key: INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT,
            value: `${editedInvoiceCurrency.symbol}${orderLinePrice * 2}.00`,
          },
          // the amount is converted with the exchange rate of the invoice, so only the currency is checked
          {
            key: INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT_EXCHANGED,
            value: defaultCurrencySymbol,
          },
        ],
      });
    },
  );
});
