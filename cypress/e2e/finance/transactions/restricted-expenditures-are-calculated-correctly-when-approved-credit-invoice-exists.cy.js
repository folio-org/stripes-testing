import uuid from 'uuid';
import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  FINANCIAL_ACTIVITY_OVERRAGES,
  FUNDING_INFORMATION_NAMES,
  INVOICE_STATUSES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  TRANSACTION_TYPES,
} from '../../../support/constants';
import permissions from '../../../support/dictionary/permissions';
import BudgetDetails from '../../../support/fragments/finance/budgets/budgetDetails';
import Budgets from '../../../support/fragments/finance/budgets/budgets';
import FiscalYears from '../../../support/fragments/finance/fiscalYears/fiscalYears';
import Funds from '../../../support/fragments/finance/funds/funds';
import Ledgers from '../../../support/fragments/finance/ledgers/ledgers';
import Transfers from '../../../support/fragments/finance/transfer/transfers';
import InvoiceLineDetails from '../../../support/fragments/invoices/invoiceLineDetails';
import Invoices from '../../../support/fragments/invoices/invoices';
import BasicOrderLine from '../../../support/fragments/orders/basicOrderLine';
import OrderLines from '../../../support/fragments/orders/orderLines';
import Orders from '../../../support/fragments/orders/orders';
import NewOrganization from '../../../support/fragments/organizations/newOrganization';
import Organizations from '../../../support/fragments/organizations/organizations';
import Approvals from '../../../support/fragments/settings/invoices/approvals';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Finance', () => {
  describe('Transactions', () => {
    const defaultFiscalYear = { ...FiscalYears.defaultUiFiscalYear };
    const firstLedger = {
      ...Ledgers.defaultUiLedger,
      restrictEncumbrance: false,
      restrictExpenditures: false,
    };
    const secondLedger = {
      name: `autotest_ledger_${getRandomPostfix()}`,
      ledgerStatus: 'Active',
      code: `test_automation_code_${getRandomPostfix()}`,
      description: 'This is ledger created by E2E test automation script',
      restrictEncumbrance: false,
      restrictExpenditures: false,
    };
    const firstFund = { ...Funds.defaultUiFund };
    const secondFund = {
      name: `autotest_fund2_${getRandomPostfix()}`,
      code: getRandomPostfix(),
      externalAccountNo: getRandomPostfix(),
      fundStatus: 'Active',
      description: `This is fund created by E2E test automation script_${getRandomPostfix()}`,
    };
    const firstOrder = {
      id: uuid(),
      vendor: '',
      orderType: 'One-Time',
      approved: true,
      reEncumber: true,
    };
    const secondOrder = {
      id: uuid(),
      vendor: '',
      orderType: 'One-Time',
      approved: true,
      reEncumber: true,
    };
    const firstBudget = {
      ...Budgets.getDefaultBudget(),
      allocated: 100,
      allowableEncumbrance: 110,
      allowableExpenditure: 110,
    };
    const secondBudget = {
      ...Budgets.getDefaultBudget(),
      allocated: 100,
      allowableEncumbrance: 100,
      allowableExpenditure: 100,
    };
    const organization = { ...NewOrganization.defaultUiOrganizations };
    const isApprovePayEnabled = false;
    let firstInvoice;
    let secondInvoice;
    let thirdInvoice;
    let user;
    let location;
    const setApprovePayValue = (isEnabled = false) => {
      cy.getAdminToken().then(() => {
        Approvals.setApprovePayValueViaApi(isEnabled);
      });
    };

    before(() => {
      cy.getAdminToken();
      // create first Fiscal Year and prepere 2 Funds for Rollover
      FiscalYears.createViaApi(defaultFiscalYear).then((firstFiscalYearResponse) => {
        defaultFiscalYear.id = firstFiscalYearResponse.id;
        firstBudget.fiscalYearId = firstFiscalYearResponse.id;
        secondBudget.fiscalYearId = firstFiscalYearResponse.id;
        firstLedger.fiscalYearOneId = defaultFiscalYear.id;
        secondLedger.fiscalYearOneId = defaultFiscalYear.id;
        Ledgers.createViaApi(firstLedger).then((ledgerResponse) => {
          firstLedger.id = ledgerResponse.id;
          firstFund.ledgerId = firstLedger.id;
          Ledgers.createViaApi(secondLedger).then((secondLedgerResponse) => {
            secondLedger.id = secondLedgerResponse.id;
            secondFund.ledgerId = secondLedger.id;

            Funds.createViaApi(firstFund).then((fundResponse) => {
              firstFund.id = fundResponse.fund.id;
              firstBudget.fundId = fundResponse.fund.id;
              Budgets.createViaApi(firstBudget);

              Funds.createViaApi(secondFund).then((secondFundResponse) => {
                secondFund.id = secondFundResponse.fund.id;
                secondBudget.fundId = secondFundResponse.fund.id;
                Budgets.createViaApi(secondBudget);
                Transfers.createTransferViaApi(
                  Transfers.getDefaultTransfer({
                    amount: 10,
                    fromFundId: firstFund.id,
                    toFundId: secondFund.id,
                    fiscalYearId: defaultFiscalYear.id,
                  }),
                );

                cy.getLocations({ limit: 1 }).then((res) => {
                  location = res;

                  cy.getDefaultMaterialType().then((mtype) => {
                    cy.getAcquisitionMethodsApi({
                      query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
                    }).then((params) => {
                      // Prepare 2 Open Orders for Rollover
                      Organizations.createOrganizationViaApi(organization).then(
                        (responseOrganizations) => {
                          organization.id = responseOrganizations;
                          firstOrder.vendor = organization.id;
                          secondOrder.vendor = organization.id;
                          const firstOrderLine = {
                            ...BasicOrderLine.defaultOrderLine,
                            cost: {
                              listUnitPrice: 10,
                              currency: 'USD',
                              discountType: 'percentage',
                              quantityPhysical: 1,
                              poLineEstimatedPrice: 10,
                            },
                            fundDistribution: [
                              { code: secondFund.code, fundId: secondFund.id, value: 100 },
                            ],
                            locations: [
                              { locationId: location.id, quantity: 1, quantityPhysical: 1 },
                            ],
                            acquisitionMethod: params.body.acquisitionMethods[0].id,
                            physical: {
                              createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
                              materialType: mtype.id,
                              materialSupplier: responseOrganizations,
                              volumes: [],
                            },
                          };

                          Orders.createOrderViaApi(firstOrder).then((firstOrderResponse) => {
                            firstOrder.id = firstOrderResponse.id;
                            firstOrderLine.purchaseOrderId = firstOrderResponse.id;

                            OrderLines.createOrderLineViaApi(firstOrderLine);
                            Orders.updateOrderViaApi({
                              ...firstOrderResponse,
                              workflowStatus: ORDER_STATUSES.OPEN,
                            });
                          });
                          Invoices.createInvoiceWithInvoiceLineViaApi({
                            vendorId: organization.id,
                            fiscalYearId: defaultFiscalYear.id,
                            fundDistributions: firstOrderLine.fundDistribution,
                            accountingCode: organization.erpCode,
                            releaseEncumbrance: true,
                            subTotal: -15,
                          }).then((invoiceResponse) => {
                            firstInvoice = invoiceResponse;

                            Invoices.changeInvoiceStatusViaApi({
                              invoice: firstInvoice,
                              status: INVOICE_STATUSES.APPROVED,
                            });
                          });

                          Invoices.createInvoiceWithInvoiceLineViaApi({
                            vendorId: organization.id,
                            fiscalYearId: defaultFiscalYear.id,
                            fundDistributions: firstOrderLine.fundDistribution,
                            accountingCode: organization.erpCode,
                            releaseEncumbrance: true,
                            subTotal: 20,
                          }).then((secondInvoiceResponse) => {
                            secondInvoice = secondInvoiceResponse;

                            Invoices.changeInvoiceStatusViaApi({
                              invoice: secondInvoice,
                              status: INVOICE_STATUSES.PAID,
                            });
                          });
                          Invoices.createInvoiceWithInvoiceLineViaApi({
                            vendorId: organization.id,
                            fiscalYearId: defaultFiscalYear.id,
                            fundDistributions: firstOrderLine.fundDistribution,
                            accountingCode: organization.erpCode,
                            releaseEncumbrance: true,
                            subTotal: 115,
                          }).then((thirdInvoiceResponse) => {
                            thirdInvoice = thirdInvoiceResponse;
                          });
                        },
                      );
                    });
                  });
                });
              });
            });
          });
        });
      });
      setApprovePayValue(isApprovePayEnabled);
      cy.createTempUser([
        permissions.uiFinanceViewFundAndBudget.gui,
        permissions.uiInvoicesApproveInvoices.gui,
        permissions.uiInvoicesCanViewAndEditInvoicesAndInvoiceLines.gui,
        permissions.uiInvoicesPayInvoices.gui,
      ]).then((userProperties) => {
        user = userProperties;
        cy.login(userProperties.username, userProperties.password, {
          path: TopMenu.invoicesPath,
          waiter: Invoices.waitLoading,
        });
      });
    });

    after(() => {
      cy.getAdminToken();
      Users.deleteViaApi(user.userId);
    });

    it(
      'C496158 Restricted expenditures are calculated correctly when approved credit invoice exists (thunderjet)',
      { tags: ['criticalPath', 'thunderjet', 'C496158', 'nonParallel'] },
      () => {
        Invoices.searchByNumber(thirdInvoice.vendorInvoiceNo);
        Invoices.selectInvoice(thirdInvoice.vendorInvoiceNo);
        Invoices.approveInvoice();
        Invoices.selectInvoiceLine();
        InvoiceLineDetails.openFundDetailsPane(secondFund.name);
        Funds.selectBudgetDetails();
        Funds.viewTransactions();
        Funds.verifyTransactionWithAmountExist(TRANSACTION_TYPES.PENDING_PAYMENT, '$15.00');
        Funds.closePaneHeader();
        BudgetDetails.checkBudgetDetails({
          summary: [
            { key: FUNDING_INFORMATION_NAMES.INITIAL_ALLOCATION, value: '$100.00' },
            { key: FUNDING_INFORMATION_NAMES.INCREASE_IN_ALLOCATION, value: '$0.00' },
            { key: FUNDING_INFORMATION_NAMES.DECREASE_IN_ALLOCATION, value: '$0.00' },
            { key: FUNDING_INFORMATION_NAMES.TOTAL_ALLOCATED, value: '$100.00' },
            { key: FUNDING_INFORMATION_NAMES.NET_TRANSFERS, value: '$10.00' },
            { key: FUNDING_INFORMATION_NAMES.TOTAL_FUNDING, value: '$110.00' },
            { key: FINANCIAL_ACTIVITY_OVERRAGES.ENCUMBERED, value: '$10.00' },
            { key: FINANCIAL_ACTIVITY_OVERRAGES.AWAITING_PAYMENT, value: '$100.00' },
            { key: FINANCIAL_ACTIVITY_OVERRAGES.EXPENDED, value: '$20.00' },
            { key: FINANCIAL_ACTIVITY_OVERRAGES.CREDITED, value: '$0.00' },
            { key: FINANCIAL_ACTIVITY_OVERRAGES.UNAVAILABLE, value: '$130.00' },
            { key: FINANCIAL_ACTIVITY_OVERRAGES.OVER_ENCUMBRANCE, value: '$10.00' },
            { key: FINANCIAL_ACTIVITY_OVERRAGES.OVER_EXPENDED, value: '$10.00' },
          ],
          balance: { cash: '$90.00', available: '($20.00)' },
        });
      },
    );
  });
});
