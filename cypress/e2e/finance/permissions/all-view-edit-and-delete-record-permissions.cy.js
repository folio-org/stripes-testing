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

  const createUserWithCapabilitySet = (userKey, capabilitySet) => {
    cy.createTempUser([]).then((userProperties) => {
      testData[userKey] = userProperties;

      cy.assignCapabilitiesToExistingUser(userProperties.userId, [], [capabilitySet]);
    });
  };

  before('Create test data', () => {
    const postfix = getRandomPostfix();

    cy.getAdminToken();
    const { fiscalYear, ledger, fund, budget } = Budgets.createBudgetWithFundLedgerAndFYViaApi({
      fiscalYear: { name: `AT_C17139_FiscalYear_${postfix}` },
      ledger: { name: `AT_C17139_Ledger_${postfix}` },
      fund: { name: `AT_C17139_Fund_${postfix}` },
      budget: { name: `AT_C17139_Budget_${postfix}` },
    });

    testData.fiscalYear = fiscalYear;
    testData.ledger = ledger;
    testData.fund = fund;
    testData.budget = budget;
    testData.group = { ...Groups.getDefaultGroup(), name: `AT_C17139_Group_${postfix}` };
    Groups.createViaApi(testData.group);

    // Step 2: create a user for each delete capability set
    createUserWithCapabilitySet('fiscalYearDeleteUser', CapabilitySets.uiFinanceFiscalYearDelete);
    createUserWithCapabilitySet('ledgerDeleteUser', CapabilitySets.uiFinanceLedgerDelete);
    createUserWithCapabilitySet('groupDeleteUser', CapabilitySets.uiFinanceGroupDelete);
    createUserWithCapabilitySet('fundBudgetDeleteUser', CapabilitySets.uiFinanceFundBudgetDelete);
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    [
      testData.fiscalYearDeleteUser,
      testData.ledgerDeleteUser,
      testData.groupDeleteUser,
      testData.fundBudgetDeleteUser,
    ].forEach((user) => Users.deleteViaApi(user.userId));
    Groups.deleteGroupViaApi(testData.group.id);
    Budgets.deleteBudgetWithFundLedgerAndFYViaApi(testData.budget);
  });

  it(
    'C17139 Finance: all view, edit and delete record permissions (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C17139'] },
    () => {
      // Steps 3-4: Fiscal year delete permission - only fiscal years are available, editable and deletable
      cy.login(testData.fiscalYearDeleteUser.username, testData.fiscalYearDeleteUser.password, {
        path: TopMenu.fiscalYearPath,
        waiter: FiscalYears.waitLoading,
      });
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      FinanceHelper.checkNewButtonAbsent();
      FiscalYears.searchByName(testData.fiscalYear.name);
      FiscalYears.selectFiscalYear(testData.fiscalYear.name);
      FiscalYearDetails.verifyFiscalYearName(testData.fiscalYear.name);
      FiscalYears.clickActionsButtonInFY();
      FinanceDetails.checkEditActionEnabled();
      FinanceDetails.checkDeleteActionEnabled();
      cy.logout();

      // Steps 3-4: Ledger delete permission - only ledgers are available, editable and deletable
      cy.login(testData.ledgerDeleteUser.username, testData.ledgerDeleteUser.password, {
        path: TopMenu.ledgerPath,
        waiter: Ledgers.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      FinanceHelper.expandActionsDropdown();
      FinanceHelper.checkNewButtonAbsent();
      Ledgers.searchByName(testData.ledger.name);
      Ledgers.selectLedger(testData.ledger.name);
      LedgerDetails.checkLedgerDetails({
        information: [{ key: 'Name', value: testData.ledger.name }],
      });
      LedgerDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      FinanceDetails.checkDeleteActionEnabled();
      cy.logout();

      // Steps 3-4: Group delete permission - only groups are available, editable and deletable
      cy.login(testData.groupDeleteUser.username, testData.groupDeleteUser.password, {
        path: TopMenu.groupsPath,
        waiter: Groups.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      FinanceHelper.expandActionsDropdown();
      FinanceHelper.checkNewButtonAbsent();
      Groups.searchByName(testData.group.name);
      Groups.selectGroupByName(testData.group.name);
      GroupDetails.verifyGroupName(testData.group.name);
      GroupDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      FinanceDetails.checkDeleteActionEnabled();
      cy.logout();

      // Steps 3-4: Fund-Budget delete permission - only funds and budgets are available, editable and deletable
      cy.login(testData.fundBudgetDeleteUser.username, testData.fundBudgetDeleteUser.password, {
        path: TopMenu.fundPath,
        waiter: Funds.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      FinanceHelper.checkNewButtonAbsent();
      Funds.searchByName(testData.fund.name);
      Funds.selectFund(testData.fund.name);
      FundDetails.checkFundDetails({ information: [{ key: 'Name', value: testData.fund.name }] });
      FundDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      FinanceDetails.checkDeleteActionEnabled();
      FundDetails.openCurrentBudgetDetails();
      BudgetDetails.checkBudgetDetails({
        summary: [{ key: 'Initial allocation', value: '$50.00' }],
      });
      BudgetDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      FinanceDetails.checkDeleteActionEnabled();
    },
  );
});
