import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  FUND_DISTRIBUTION_TYPES,
  INVOICE_BATCH_GROUPS,
  INVOICE_LINE_VIEW_FIELDS,
  INVOICE_VIEW_FIELDS,
  ORDER_STATUSES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { Budgets } from '../../support/fragments/finance';
import {
  InvoiceEditForm,
  InvoiceLineDetails,
  Invoices,
  InvoiceView,
} from '../../support/fragments/invoices';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderLines,
  Orders,
} from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import OrderLinesLimit from '../../support/fragments/settings/orders/orderLinesLimit';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import DateTools from '../../support/utils/dateTools';
import getRandomPostfix from '../../support/utils/stringTools';

// the same exchange rate for all PO lines, so encumbrance does not depend on which PO line is used
const exchangeRate = 1.5;
// each PO line has a unique currency different from the default one
const orderCurrencies = [
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
];
const orderLinePrice = 10;
const poLinesLimit = 3;

const inDefaultCurrency = (amount) => `$${amount.toFixed(2)}`;

const invoiceLinesSubTotal = orderLinePrice * orderCurrencies.length;
const encumberedAmount = inDefaultCurrency(orderLinePrice * exchangeRate);

describe('Invoices', () => {
  const testData = {};

  before('Create test data', () => {
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C440076_Organization_${getRandomPostfix()}`,
    };
    testData.invoice = {
      invoiceDate: DateTools.getCurrentDate(),
      batchGroup: INVOICE_BATCH_GROUPS.FOLIO,
      invoiceNumber: `AT_C440076_${getRandomPostfix()}`,
    };

    cy.getAdminToken();
    // Purchase order lines limit is set as "3"
    OrderLinesLimit.setPOLLimitViaApi(poLinesLimit);

    // Existing fund with current budget having money allocation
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

    // Open order with three PO lines, each one with a unique non-default currency and manual exchange rate
    cy.then(() => {
      Orders.createOrderViaApi({
        ...NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        reEncumber: true,
      }).then((order) => {
        testData.order = order;

        orderCurrencies.forEach((currency, index) => {
          const orderLine = BasicOrderLine.getDefaultOrderLine({
            purchaseOrderId: order.id,
            acquisitionMethod: testData.acquisitionMethod.id,
            title: `AT_C440076_POL_${index + 1}_${getRandomPostfix()}`,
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
          });

          OrderLines.createOrderLineViaApi({
            ...orderLine,
            cost: {
              ...orderLine.cost,
              currency: currency.code,
              exchangeRate,
            },
          });
        });

        Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiInvoiceInvoiceCreate, CapabilitySets.uiOrdersOrdersView],
      );
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Users.deleteViaApi(testData.user.userId);
    Invoices.getInvoiceViaApi({
      query: `vendorInvoiceNo="${testData.invoice.invoiceNumber}"`,
    }).then(({ invoices }) => {
      invoices.forEach(({ id }) => Invoices.deleteInvoiceViaApi(id));
    });
    OrderLinesLimit.setPOLLimitViaApi(1);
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
    'C440076 Currency is populated in invoice with the value from the corresponding currency field on related order record with three PO lines (thunderjet)',
    { tags: ['criticalPath', 'thunderjet', 'C440076', 'nonParallel'] },
    () => {
      // Step 1: Navigate to Order details pane
      Orders.selectOrderByPONumber(testData.order.poNumber);
      OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);

      // Step 2: Create an invoice based on the order
      OrderDetails.createNewInvoice();
      InvoiceEditForm.waitLoading();
      // the invoice currency is populated from one of the PO lines
      InvoiceEditForm.getCurrencyCode().then((currencyCode) => {
        const invoiceCurrency = orderCurrencies.find(({ code }) => code === currencyCode);
        const inInvoiceCurrency = (amount) => `${invoiceCurrency.symbol}${amount.toFixed(2)}`;

        expect(
          invoiceCurrency,
          `Invoice currency ${currencyCode} is one of PO lines currencies`,
        ).to.not.equal(undefined);

        InvoiceEditForm.verifyCurrentExchangeRateDisplayed();
        InvoiceEditForm.verifyIsExchangeRateChecked(true);
        InvoiceEditForm.checkExchangeRate(exchangeRate);

        // Step 3: Fill all mandatory fields and click "Save & continue"
        Invoices.createInvoiceFromOrderWithEditSequence(testData.invoice);
        Invoices.checkEditSequenceOfInvoiceLinesPage(testData.invoice.invoiceNumber);
        Invoices.checkSubTotalsInEditSequencePage(
          orderCurrencies.map(() => inInvoiceCurrency(orderLinePrice)),
        );

        // Step 4: Click "Save & close"
        Invoices.saveAndCloseEditSequencePage();
        InvoiceView.waitLoading();
        InvoiceView.checkInvoiceDetails({
          title: testData.invoice.invoiceNumber,
          invoiceInformation: [
            { key: INVOICE_VIEW_FIELDS.SUB_TOTAL, value: inInvoiceCurrency(invoiceLinesSubTotal) },
            { key: INVOICE_VIEW_FIELDS.TOTAL_ADJUSTMENTS, value: inInvoiceCurrency(0) },
            {
              key: INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT,
              value: inInvoiceCurrency(invoiceLinesSubTotal),
            },
          ],
        });

        // Step 5: Expand "Extended information" accordion
        InvoiceView.expandExtendedInformationAccordion();
        InvoiceView.checkInvoiceDetails({
          extendedInformation: [
            { key: INVOICE_VIEW_FIELDS.CURRENCY, value: invoiceCurrency.name },
            { key: INVOICE_VIEW_FIELDS.EXCHANGE_RATE, value: String(exchangeRate) },
          ],
        });

        // Step 6: Open an invoice line
        InvoiceView.selectInvoiceLine();
        InvoiceLineDetails.waitLoading();
        InvoiceLineDetails.checkInvoiceLineDetails({
          invoiceLineInformation: [
            { key: INVOICE_LINE_VIEW_FIELDS.SUB_TOTAL, value: inInvoiceCurrency(orderLinePrice) },
          ],
        });
        InvoiceLineDetails.checkFundDistibutionTableContent([
          {
            amount: inInvoiceCurrency(orderLinePrice),
            initialEncumbrance: encumberedAmount,
            currentEncumbrance: encumberedAmount,
          },
        ]);
      });
    },
  );
});
