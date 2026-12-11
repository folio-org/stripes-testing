import { APPLICATION_NAMES } from '../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import FiscalYears from '../../../../support/fragments/finance/fiscalYears/fiscalYears';
import NewFiscalYear from '../../../../support/fragments/finance/fiscalYears/newFiscalYear';
import States from '../../../../support/fragments/finance/states';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenu from '../../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import DateTools from '../../../../support/utils/dateTools';
import InteractorsTools from '../../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Finance', () => {
  describe('Fiscal years', () => {
    describe('Consortia', () => {
      const capabilitySets = [CapabilitySets.uiFinanceFiscalYearCreate];
      const testData = {};

      before('Create test data', () => {
        const postfix = getRandomPostfix();

        testData.collegeFiscalYear = {
          ...NewFiscalYear.defaultFiscalYear,
          name: `AT_C356839_FiscalYear_college_${postfix}`,
          code: DateTools.getRandomFiscalYearCode(1000, 9999),
        };
        testData.universityFiscalYear = {
          ...NewFiscalYear.defaultFiscalYear,
          name: `AT_C356839_FiscalYear_university_${postfix}`,
          code: DateTools.getRandomFiscalYearCode(1000, 9999),
        };

        cy.resetTenant();
        cy.getAdminToken();

        // Precondition: User #1 is created in central tenant and affiliated with Tenant A (college)
        cy.createTempUser([]).then((userProperties) => {
          testData.collegeUser = userProperties;
          cy.assignCapabilitiesToExistingUser(testData.collegeUser.userId, [], capabilitySets);
          cy.assignAffiliationToUser(Affiliations.College, testData.collegeUser.userId);
          cy.setTenant(Affiliations.College);
          cy.assignCapabilitiesToExistingUser(testData.collegeUser.userId, [], capabilitySets);
          cy.resetTenant();
        });

        // Precondition: User #2 is created in central tenant and affiliated with Tenant B (university)
        cy.createTempUser([]).then((userProperties) => {
          testData.universityUser = userProperties;
          cy.assignCapabilitiesToExistingUser(testData.universityUser.userId, [], capabilitySets);
          cy.assignAffiliationToUser(Affiliations.University, testData.universityUser.userId);
          cy.setTenant(Affiliations.University);
          cy.assignCapabilitiesToExistingUser(testData.universityUser.userId, [], capabilitySets);
          cy.resetTenant();
        });

        // Precondition: User #1 is on "Fiscal year" pane of Tenant A (college)
        cy.then(() => {
          cy.login(testData.collegeUser.username, testData.collegeUser.password, {
            path: TopMenu.fiscalYearPath,
            waiter: FiscalYears.waitLoading,
          });
          ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.FINANCE);
          FiscalYears.clickOnFiscalYear();
          FiscalYears.waitLoading();
        });
      });

      after('Delete test data', () => {
        cy.resetTenant();
        cy.getAdminToken();
        Users.deleteViaApi(testData.collegeUser.userId);
        Users.deleteViaApi(testData.universityUser.userId);

        cy.setTenant(Affiliations.College);
        FiscalYears.getFiscalYearIdByName(testData.collegeFiscalYear.name).then((fiscalYearId) => {
          if (fiscalYearId) FiscalYears.deleteFiscalYearViaApi(fiscalYearId);
        });

        cy.setTenant(Affiliations.University);
        FiscalYears.getFiscalYearIdByName(testData.universityFiscalYear.name).then(
          (fiscalYearId) => {
            if (fiscalYearId) FiscalYears.deleteFiscalYearViaApi(fiscalYearId);
          },
        );
      });

      it(
        'C356839 ECS | A user can not view fiscal year created by another tenant user and vice versa (thunderjet)',
        { tags: ['extendedPathECS', 'thunderjet', 'C356839'] },
        () => {
          // Step 1: User #1 clicks "New" button on "Fiscal year" pane
          FiscalYears.clickNewFY();

          // Step 2: User #1 fills all mandatory fields with valid values and clicks "Save & Close"
          FiscalYears.fillMandatoryFields(testData.collegeFiscalYear);
          FiscalYears.clickSaveAndClose();
          InteractorsTools.checkCalloutMessage(States.fiscalYearSavedSuccessfully);
          FiscalYears.expectFY(testData.collegeFiscalYear.name);

          // Step 3: User #2 refreshes the page
          cy.logout();
          cy.login(testData.universityUser.username, testData.universityUser.password, {
            path: TopMenu.fiscalYearPath,
            waiter: FiscalYears.waitLoading,
          });
          ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.university);
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.FINANCE);
          FiscalYears.clickOnFiscalYear();
          cy.reload();
          FiscalYears.waitLoading();
          FiscalYears.searchByName(testData.collegeFiscalYear.name);
          FiscalYears.checkZeroSearchResultsHeader();
          FiscalYears.checkFiscalYearAbsent(testData.collegeFiscalYear.name);

          // Step 4: User #2 clicks "New" button on "Fiscal year" pane
          FiscalYears.clickNewFY();

          // Step 5: User #2 fills all mandatory fields with valid values and clicks "Save & Close"
          FiscalYears.fillMandatoryFields(testData.universityFiscalYear);
          FiscalYears.clickSaveAndClose();
          InteractorsTools.checkCalloutMessage(States.fiscalYearSavedSuccessfully);
          FiscalYears.searchByName(testData.universityFiscalYear.name);
          FiscalYears.expectFY(testData.universityFiscalYear.name);

          // Step 6: User #1 refreshes the page
          cy.logout();
          cy.login(testData.collegeUser.username, testData.collegeUser.password, {
            path: TopMenu.fiscalYearPath,
            waiter: FiscalYears.waitLoading,
          });
          ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.FINANCE);
          FiscalYears.clickOnFiscalYear();
          cy.reload();
          FiscalYears.waitLoading();
          FiscalYears.searchByName(testData.universityFiscalYear.name);
          FiscalYears.checkZeroSearchResultsHeader();
          FiscalYears.checkFiscalYearAbsent(testData.universityFiscalYear.name);
        },
      );
    });
  });
});
