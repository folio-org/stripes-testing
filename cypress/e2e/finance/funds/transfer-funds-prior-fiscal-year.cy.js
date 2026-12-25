import {
  TRANSACTION_DETAIL_FIELDS,
  TRANSACTION_SOURCE_TYPES,
  TRANSACTION_TYPES,
} from '../../../support/constants';
import Permissions from '../../../support/dictionary/permissions';
import Budgets from '../../../support/fragments/finance/budgets/budgets';
import FiscalYears from '../../../support/fragments/finance/fiscalYears/fiscalYears';
import Funds from '../../../support/fragments/finance/funds/funds';
import Ledgers from '../../../support/fragments/finance/ledgers/ledgers';
import AddTransferModal from '../../../support/fragments/finance/modals/addTransferModal';
import States from '../../../support/fragments/finance/states';
import TransactionDetails from '../../../support/fragments/finance/transactions/transactionDetails';
import { TRANSFER_ACTIONS } from '../../../support/fragments/finance/transfer/constants';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import DateTools from '../../../support/utils/dateTools';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Finance', () => {
  describe('Funds', () => {
    let user;
    const fiscalYear1 = { ...FiscalYears.defaultUiFiscalYear };
    const fiscalYear2 = {
      name: `autotest_year_${getRandomPostfix()}`,
      code: DateTools.getRandomFiscalYearCodeForRollover(2000, 9999),
      periodStart: `${DateTools.get3DaysAfterTomorrowDateForFiscalYear()}T00:00:00.000+00:00`,
      periodEnd: `${DateTools.get4DaysAfterTomorrowDateForFiscalYear()}T00:00:00.000+00:00`,
      description: `This is fiscal year created by E2E test automation script_${getRandomPostfix()}`,
      series: 'FY',
    };
    const ledger = { ...Ledgers.defaultUiLedger };
    const fundA = { ...Funds.defaultUiFund };
    const fundB = {
      ...Funds.defaultUiFund,
      name: `autotest_fund_B_${getRandomPostfix()}`,
      code: `${getRandomPostfix()}_2`,
      allocatedToIds: [],
    };
    const budgetACurrent = { ...Budgets.getDefaultBudget(), allocated: 100 };
    const budgetAPlanned = {
      ...Budgets.getDefaultBudget(),
      allocated: 100,
      budgetStatus: 'Planned',
    };
    const budgetBCurrent = { ...Budgets.getDefaultBudget(), allocated: 100 };
    const budgetBPlanned = {
      ...Budgets.getDefaultBudget(),
      allocated: 100,
      budgetStatus: 'Planned',
    };

    before('Setup data', () => {
      cy.getAdminToken();

      FiscalYears.createViaApi(fiscalYear1).then((fy1) => {
        fiscalYear1.id = fy1.id;
        fiscalYear1.code = fy1.code;
        ledger.fiscalYearOneId = fy1.id;
        budgetACurrent.fiscalYearId = fy1.id;
        budgetBCurrent.fiscalYearId = fy1.id;
        fiscalYear2.code = fy1.code.slice(0, -1) + '2';
        FiscalYears.createViaApi(fiscalYear2).then((fy2) => {
          fiscalYear2.id = fy2.id;
          budgetAPlanned.fiscalYearId = fy2.id;
          budgetBPlanned.fiscalYearId = fy2.id;

          Ledgers.createViaApi(ledger).then((ledgerResponse) => {
            ledger.id = ledgerResponse.id;
            fundA.ledgerId = ledgerResponse.id;
            fundB.ledgerId = ledgerResponse.id;

            Funds.createViaApi(fundA).then((fundAResponse) => {
              fundA.id = fundAResponse.fund.id;
              budgetAPlanned.fundId = fundAResponse.fund.id;
              budgetACurrent.fundId = fundAResponse.fund.id;
              fundB.allocatedToIds.push(fundAResponse.fund.id);
              Budgets.createViaApi(budgetAPlanned);
              Budgets.createViaApi(budgetACurrent);
            });

            Funds.createViaApi(fundB).then((fundBResponse) => {
              fundB.id = fundBResponse.fund.id;
              budgetBCurrent.fundId = fundBResponse.fund.id;
              budgetBPlanned.fundId = fundBResponse.fund.id;
              Budgets.createViaApi(budgetBPlanned);
              Budgets.createViaApi(budgetBCurrent);
            });

            // Move the first fiscal year to the past and make the second one current
            FiscalYears.updateFiscalYearViaApi({
              ...fy1,
              periodStart: `${DateTools.getThreePreviousDaysDateForFiscalYear()}T00:00:00.000+00:00`,
              periodEnd: `${DateTools.getTwoPreviousDaysDateForFiscalYear()}T00:00:00.000+00:00`,
            });
            FiscalYears.updateFiscalYearViaApi({
              ...fy2,
              periodStart: `${DateTools.getPreviousDayDateForFiscalYear()}T00:00:00.000+00:00`,
              periodEnd: `${DateTools.getDayTomorrowDateForFiscalYear()}T00:00:00.000+00:00`,
            });
          });
        });
      });

      cy.createTempUser([
        Permissions.uiFinanceCreateTransfers.gui,
        Permissions.uiFinanceCreateAllocations.gui,
        Permissions.uiFinanceViewFundAndBudget.gui,
      ]).then((userProperties) => {
        user = userProperties;
        cy.login(user.username, user.password, {
          path: TopMenu.fundPath,
          waiter: Funds.waitLoading,
        });
      });
    });

    after('Clean up', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user.userId);
    });

    it(
      'C692240 Transferring funds in prior fiscal year and canceling allocation increase (thunderjet)',
      { tags: ['criticalPath', 'thunderjet', 'C692240'] },
      () => {
        Funds.searchByName(fundB.name);
        Funds.selectFund(fundB.name);
        Funds.selectPreviousBudgetDetails();
        Funds.transfer(fundA, fundB);
        InteractorsTools.checkCalloutMessage(
          States.amountTransferredToBudgetSuccessfully('10', budgetACurrent.name),
        );
        Funds.openIncreaseAllocationModal();
        AddTransferModal.verifyModalView({ header: TRANSFER_ACTIONS.INCREASE_ALLOCATION });
        Funds.cancelIncreaseAllocationModal();
        Funds.openDecreaseAllocationModal();
        AddTransferModal.verifyModalView({ header: TRANSFER_ACTIONS.DECREASE_ALLOCATION });
        Funds.cancelDecreaseAllocationModal();
        Funds.closeBudgetDetails();
        Funds.searchByName(fundA.name);
        Funds.selectFund(fundA.name);
        Funds.selectPreviousBudgetDetails();
        Funds.viewTransactions();
        Funds.selectTransactionInList(TRANSACTION_TYPES.TRANSFER);
        TransactionDetails.checkTransactionDetails({
          information: [
            { key: TRANSACTION_DETAIL_FIELDS.FISCAL_YEAR, value: fiscalYear1.code },
            { key: TRANSACTION_DETAIL_FIELDS.AMOUNT, value: '$10.00' },
            { key: TRANSACTION_DETAIL_FIELDS.SOURCE, value: TRANSACTION_SOURCE_TYPES.USER },
            { key: TRANSACTION_DETAIL_FIELDS.TYPE, value: TRANSACTION_TYPES.TRANSFER },
            { key: TRANSACTION_DETAIL_FIELDS.FROM, value: `${fundB.name} (${fundB.code})` },
          ],
        });
      },
    );
  });
});
