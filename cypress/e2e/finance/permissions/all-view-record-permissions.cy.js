import CapabilitySets from '../../../support/dictionary/capabilitySets';
import Budgets from '../../../support/fragments/finance/budgets/budgets';
import BudgetDetails from '../../../support/fragments/finance/budgets/budgetDetails';
import FinanceDetails from '../../../support/fragments/finance/financeDetails';
import FinanceHelper from '../../../support/fragments/finance/financeHelper';
import FiscalYears from '../../../support/fragments/finance/fiscalYears/fiscalYears';
import FiscalYearDetails from '../../../support/fragments/finance/fiscalYears/fiscalYearDetails';
import FundDetails from '../../../support/fragments/finance/funds/fundDetails';
import Funds from '../../../support/fragments/finance/funds/funds';
import GroupDetails from '../../../support/fragments/finance/groups/groupDetails';
import Groups from '../../../support/fragments/finance/groups/groups';
import LedgerDetails from '../../../support/fragments/finance/ledgers/ledgerDetails';
import Ledgers from '../../../support/fragments/finance/ledgers/ledgers';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Finance', () => {
  const testData = {};

  before('Create test data', () => {
    const postfix = getRandomPostfix();

    cy.getAdminToken();
    const { fiscalYear, ledger, fund, budget } = Budgets.createBudgetWithFundLedgerAndFYViaApi({
      fiscalYear: { name: `AT_C1253_FiscalYear_${postfix}` },
      ledger: { name: `AT_C1253_Ledger_${postfix}` },
      fund: { name: `AT_C1253_Fund_${postfix}` },
      budget: { name: `AT_C1253_Budget_${postfix}` },
    });

    testData.fiscalYear = fiscalYear;
    testData.ledger = ledger;
    testData.fund = fund;
    testData.budget = budget;
    testData.group = { ...Groups.getDefaultGroup(), name: `AT_C1253_Group_${postfix}` };
    Groups.createViaApi(testData.group);

    // Steps 1-3: create a user with the view-only finance capability sets and log in
    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [
          CapabilitySets.uiFinanceFiscalYearView,
          CapabilitySets.uiFinanceFundBudgetView,
          CapabilitySets.uiFinanceGroupView,
          CapabilitySets.uiFinanceLedgerView,
        ],
      );
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.fiscalYearPath,
        waiter: FiscalYears.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Users.deleteViaApi(testData.user.userId);
    Groups.deleteGroupViaApi(testData.group.id);
    Budgets.deleteBudgetWithFundLedgerAndFYViaApi(testData.budget);
  });

  it(
    'C1253 Finance: all view record permissions (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C1253'] },
    () => {
      // View each Finance record - it can be searched and viewed, but not edited or created
      // Fiscal year
      FiscalYears.searchByName(testData.fiscalYear.name);
      FinanceHelper.checkNewButtonAbsent();
      FiscalYears.selectFiscalYear(testData.fiscalYear.name);
      FiscalYearDetails.verifyFiscalYearName(testData.fiscalYear.name);
      FiscalYears.clickActionsButtonInFY();
      FinanceDetails.checkEditActionAbsent();
      FinanceDetails.checkDeleteActionAbsent();

      // Ledger
      FinanceHelper.selectLedgersNavigation();
      Ledgers.waitLoading();
      Ledgers.searchByName(testData.ledger.name);
      FinanceHelper.expandActionsDropdown();
      FinanceHelper.checkNewButtonAbsent();
      Ledgers.selectLedger(testData.ledger.name);
      LedgerDetails.checkLedgerDetails({
        information: [{ key: 'Name', value: testData.ledger.name }],
      });
      LedgerDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionAbsent();
      FinanceDetails.checkDeleteActionAbsent();

      // Group
      FinanceHelper.selectGroupsNavigation();
      Groups.waitLoading();
      Groups.searchByName(testData.group.name);
      FinanceHelper.expandActionsDropdown();
      FinanceHelper.checkNewButtonAbsent();
      Groups.selectGroupByName(testData.group.name);
      GroupDetails.verifyGroupName(testData.group.name);
      GroupDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionAbsent();
      FinanceDetails.checkDeleteActionAbsent();

      // Fund
      FinanceHelper.selectFundsNavigation();
      Funds.waitLoading();
      Funds.searchByName(testData.fund.name);
      FinanceHelper.checkNewButtonAbsent();
      Funds.selectFund(testData.fund.name);
      FundDetails.checkFundDetails({ information: [{ key: 'Name', value: testData.fund.name }] });
      FundDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionAbsent();
      FinanceDetails.checkDeleteActionAbsent();

      // Budget
      FundDetails.openCurrentBudgetDetails();
      BudgetDetails.checkBudgetDetails({
        summary: [{ key: 'Initial allocation', value: '$50.00' }],
      });
      BudgetDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionAbsent();
      FinanceDetails.checkDeleteActionAbsent();
    },
  );
});
