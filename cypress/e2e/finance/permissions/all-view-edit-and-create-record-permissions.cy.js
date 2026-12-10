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
import { CodeTools, StringTools } from '../../../support/utils';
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
    // Fiscal years of one series share the code prefix and differ by the last two digits
    const fiscalYearCode = `${CodeTools(4)}${StringTools.randomTwoDigitNumber()}`;

    cy.getAdminToken();
    const { fiscalYear, ledger, fund, budget } = Budgets.createBudgetWithFundLedgerAndFYViaApi({
      fiscalYear: { name: `AT_C17138_FiscalYear_${postfix}`, code: `${fiscalYearCode}01` },
      ledger: { name: `AT_C17138_Ledger_${postfix}` },
      fund: { name: `AT_C17138_Fund_${postfix}` },
      budget: { name: `AT_C17138_Budget_${postfix}` },
    });

    testData.fiscalYear = fiscalYear;
    testData.ledger = ledger;
    testData.fund = fund;
    testData.budget = budget;
    testData.group = { ...Groups.getDefaultGroup(), name: `AT_C17138_Group_${postfix}` };
    Groups.createViaApi(testData.group);

    // "New" in the "Planned budget" accordion is available only when an upcoming fiscal year exists
    const nextYear = new Date().getFullYear() + 1;

    testData.upcomingFiscalYear = {
      ...FiscalYears.getDefaultFiscalYear(),
      name: `AT_C17138_UpcomingFiscalYear_${postfix}`,
      code: `${fiscalYearCode}02`,
      periodStart: new Date(nextYear, 0, 1),
      periodEnd: new Date(nextYear, 11, 31),
    };
    FiscalYears.createViaApi(testData.upcomingFiscalYear);

    // Step 2: create a user for each create capability set
    createUserWithCapabilitySet('fiscalYearCreateUser', CapabilitySets.uiFinanceFiscalYearCreate);
    createUserWithCapabilitySet('ledgerCreateUser', CapabilitySets.uiFinanceLedgerCreate);
    createUserWithCapabilitySet('groupCreateUser', CapabilitySets.uiFinanceGroupCreate);
    createUserWithCapabilitySet('fundBudgetCreateUser', CapabilitySets.uiFinanceFundBudgetCreate);
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    [
      testData.fiscalYearCreateUser,
      testData.ledgerCreateUser,
      testData.groupCreateUser,
      testData.fundBudgetCreateUser,
    ].forEach((user) => Users.deleteViaApi(user.userId));
    Groups.deleteGroupViaApi(testData.group.id);
    Budgets.deleteBudgetWithFundLedgerAndFYViaApi(testData.budget);
    FiscalYears.deleteFiscalYearViaApi(testData.upcomingFiscalYear.id);
  });

  it(
    'C17138 Finance: all view, edit and create record permissions (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C17138'] },
    () => {
      // Steps 3-4: Fiscal year create permission - only fiscal years are available, editable and creatable
      cy.login(testData.fiscalYearCreateUser.username, testData.fiscalYearCreateUser.password, {
        path: TopMenu.fiscalYearPath,
        waiter: FiscalYears.waitLoading,
      });
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      FinanceHelper.checkNewButtonEnabled();
      FiscalYears.searchByName(testData.fiscalYear.name);
      FiscalYears.selectFiscalYear(testData.fiscalYear.name);
      FiscalYearDetails.verifyFiscalYearName(testData.fiscalYear.name);
      FiscalYears.clickActionsButtonInFY();
      FinanceDetails.checkEditActionEnabled();
      cy.logout();

      // Steps 3-4: Ledger create permission - only ledgers are available, editable and creatable
      cy.login(testData.ledgerCreateUser.username, testData.ledgerCreateUser.password, {
        path: TopMenu.ledgerPath,
        waiter: Ledgers.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      FinanceHelper.expandActionsDropdown();
      FinanceHelper.checkNewButtonEnabled();
      Ledgers.searchByName(testData.ledger.name);
      Ledgers.selectLedger(testData.ledger.name);
      LedgerDetails.checkLedgerDetails({
        information: [{ key: 'Name', value: testData.ledger.name }],
      });
      LedgerDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      cy.logout();

      // Steps 3-4: Group create permission - only groups are available, editable and creatable
      cy.login(testData.groupCreateUser.username, testData.groupCreateUser.password, {
        path: TopMenu.groupsPath,
        waiter: Groups.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkFundNavigationAbsent();
      FinanceHelper.expandActionsDropdown();
      FinanceHelper.checkNewButtonEnabled();
      Groups.searchByName(testData.group.name);
      Groups.selectGroupByName(testData.group.name);
      GroupDetails.verifyGroupName(testData.group.name);
      GroupDetails.expandActionsDropdown();
      FinanceDetails.checkEditActionEnabled();
      cy.logout();

      // Steps 3-4: Fund-Budget create permission - only funds and budgets are available, editable and creatable
      cy.login(testData.fundBudgetCreateUser.username, testData.fundBudgetCreateUser.password, {
        path: TopMenu.fundPath,
        waiter: Funds.waitLoading,
      });
      FinanceHelper.checkFiscalYearNavigationAbsent();
      FinanceHelper.checkLedgerNavigationAbsent();
      FinanceHelper.checkGroupNavigationAbsent();
      FinanceHelper.checkNewButtonEnabled();
      Funds.searchByName(testData.fund.name);
      Funds.selectFund(testData.fund.name);
      FundDetails.checkFundDetails({ information: [{ key: 'Name', value: testData.fund.name }] });
      FundDetails.checkAddPlannedBudgetButtonEnabled();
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
