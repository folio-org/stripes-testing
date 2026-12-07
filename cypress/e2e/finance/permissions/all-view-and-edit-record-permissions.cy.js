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
      fiscalYear: { name: `AT_C2384_FiscalYear_${postfix}` },
      ledger: { name: `AT_C2384_Ledger_${postfix}` },
      fund: { name: `AT_C2384_Fund_${postfix}` },
      budget: { name: `AT_C2384_Budget_${postfix}` },
    });

    testData.fiscalYear = fiscalYear;
    testData.ledger = ledger;
    testData.fund = fund;
    testData.budget = budget;
    testData.group = { ...Groups.getDefaultGroup(), name: `AT_C2384_Group_${postfix}` };
    Groups.createViaApi(testData.group);

    // Step 2: create a user for each edit capability set
    createUserWithCapabilitySet('fiscalYearEditUser', CapabilitySets.uiFinanceFiscalYearEdit);
    createUserWithCapabilitySet('ledgerEditUser', CapabilitySets.uiFinanceLedgerEdit);
    createUserWithCapabilitySet('groupEditUser', CapabilitySets.uiFinanceGroupEdit);
    createUserWithCapabilitySet('fundBudgetEditUser', CapabilitySets.uiFinanceFundBudgetEdit);
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    [
      testData.fiscalYearEditUser,
      testData.ledgerEditUser,
      testData.groupEditUser,
      testData.fundBudgetEditUser,
    ].forEach((user) => Users.deleteViaApi(user.userId));
    Groups.deleteGroupViaApi(testData.group.id);
    Budgets.deleteBudgetWithFundLedgerAndFYViaApi(testData.budget);
  });

  it(
    'C2384 Finance: all view and edit record permissions (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C2384'] },
    () => {
      // Steps 3-4: Fiscal year edit permission - only fiscal years are available and editable
      cy.login(testData.fiscalYearEditUser.username, testData.fiscalYearEditUser.password, {
        path: TopMenu.fiscalYearPath,
        waiter: FiscalYears.waitLoading,
      });
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      FiscalYears.searchByName(testData.fiscalYear.name);
      FiscalYears.selectFiscalYear(testData.fiscalYear.name);
      FiscalYearDetails.verifyFiscalYearName(testData.fiscalYear.name);
      FiscalYears.clickActionsButtonInFY();
      FinanceDetails.checkEditActionEnabled();
      cy.logout();

      // Steps 3-4: Ledger edit permission - only ledgers are available and editable
      cy.login(testData.ledgerEditUser.username, testData.ledgerEditUser.password, {
        path: TopMenu.ledgerPath,
        waiter: Ledgers.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      Ledgers.searchByName(testData.ledger.name);
      Ledgers.selectLedger(testData.ledger.name);
      LedgerDetails.checkLedgerDetails({
        information: [{ key: 'Name', value: testData.ledger.name }],
      });
      LedgerDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      cy.logout();

      // Steps 3-4: Group edit permission - only groups are available and editable
      cy.login(testData.groupEditUser.username, testData.groupEditUser.password, {
        path: TopMenu.groupsPath,
        waiter: Groups.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      Groups.searchByName(testData.group.name);
      Groups.selectGroupByName(testData.group.name);
      GroupDetails.verifyGroupName(testData.group.name);
      GroupDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      cy.logout();

      // Steps 3-4: Fund-Budget edit permission - only funds and budgets are available and editable
      cy.login(testData.fundBudgetEditUser.username, testData.fundBudgetEditUser.password, {
        path: TopMenu.fundPath,
        waiter: Funds.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      Funds.searchByName(testData.fund.name);
      Funds.selectFund(testData.fund.name);
      FundDetails.checkFundDetails({ information: [{ key: 'Name', value: testData.fund.name }] });
      FundDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      FundDetails.openCurrentBudgetDetails();
      BudgetDetails.checkBudgetDetails({
        summary: [{ key: 'Initial allocation', value: '$50.00' }],
      });
      BudgetDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      cy.logout();
    },
  );
});
