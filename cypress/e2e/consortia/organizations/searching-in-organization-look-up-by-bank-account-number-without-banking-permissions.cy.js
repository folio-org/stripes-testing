import { APPLICATION_NAMES } from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import SelectOrganizationModal from '../../../support/fragments/orders/modals/selectOrganizationModal';
import Orders from '../../../support/fragments/orders/orders';
import Organizations from '../../../support/fragments/organizations/organizations';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import SettingsOrganizations from '../../../support/fragments/settings/organizations/settingsOrganizations';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Organizations', () => {
  describe('Consortia', () => {
    const BANK_ACCOUNT_NUMBER_OPTION = 'Bank account number';
    const ALL_OPTION = 'All';
    const capabilitySets = [CapabilitySets.uiOrdersOrdersView];
    const testData = {};

    const setBankingInformationEnabledViaApi = (isEnabled) => {
      SettingsOrganizations.getBankingInformationStatusViaApi().then((response) => {
        response.settings[0].value = String(isEnabled);
        SettingsOrganizations.enableBankingInformationViaApi(response);
      });
    };

    before('Create test data', () => {
      const postfix = getRandomPostfix();

      testData.collegeOrganization = {
        name: `AT_C423433_Organization_college_${postfix}`,
        code: `AT_C423433_college_${postfix}`,
        status: 'Active',
        isVendor: true,
        erpCode: `AT_C423433_ERP_college_${postfix}`,
      };
      testData.centralOrganization = {
        name: `AT_C423433_Organization_central_${postfix}`,
        code: `AT_C423433_central_${postfix}`,
        status: 'Active',
        isVendor: true,
        erpCode: `AT_C423433_ERP_central_${postfix}`,
      };
      testData.collegeBankingInformation = {
        bankName: `AT_C423433_Bank_college_${postfix}`,
        bankAccountNumber: getRandomPostfix(),
      };
      testData.centralBankingInformation = {
        bankName: `AT_C423433_Bank_central_${postfix}`,
        bankAccountNumber: getRandomPostfix(),
      };

      cy.clearLocalStorage();
      cy.resetTenant();
      cy.getAdminToken();

      // Precondition 4: Org 2 (central) has a record in "Banking information" accordion
      Organizations.createOrganizationViaApi(testData.centralOrganization).then(
        (organizationId) => {
          testData.centralOrganization.id = organizationId;
          testData.centralBankingInformation.organizationId = organizationId;
          Organizations.createBankingInformationViaApi(testData.centralBankingInformation);
        },
      );

      // Precondition 2: "Enable banking information" is checked in the member (college) tenant
      cy.setTenant(Affiliations.College);
      setBankingInformationEnabledViaApi(true);

      // Preconditions 3, 4: Org 1 (college) has a record in "Banking information" accordion
      Organizations.createOrganizationViaApi(testData.collegeOrganization).then(
        (organizationId) => {
          testData.collegeOrganization.id = organizationId;
          testData.collegeBankingInformation.organizationId = organizationId;
          Organizations.createBankingInformationViaApi(testData.collegeBankingInformation);
        },
      );
      cy.resetTenant();

      // Preconditions 6, 7: "Staff" user with affiliations in central and college
      // and only "UI-Orders Orders - view" in both tenants
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], capabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], capabilitySets);
        cy.resetTenant();
      });

      // Preconditions 7, 8: user is logged in the member tenant on "Orders" app, "Orders" search toggle
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password);
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();
        Orders.waitLoading();
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);
      Organizations.deleteOrganizationViaApi(testData.centralOrganization.id);

      cy.setTenant(Affiliations.College);
      setBankingInformationEnabledViaApi(false);
      Organizations.deleteOrganizationViaApi(testData.collegeOrganization.id);
    });

    it(
      'C423433 ECS | Searching in "Organization look-up" by "Bank account number" without banking permissions (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C423433', 'nonParallel'] },
      () => {
        // Step 1: Click on "Vendor" filter accordion on "Search & filter" pane
        // (expands the accordion and clicks the "Organization look-up" hyperlink)
        Orders.clickVendorLookUp();

        // Step 2: "Select Organization" search modal is opened
        SelectOrganizationModal.verifyModalView();

        // Step 3: "Bank account number" option is not present in the search dropdown
        SelectOrganizationModal.verifySearchOptionAbsent(BANK_ACCOUNT_NUMBER_OPTION);

        // Step 4: Select the "All" option from dropdown list
        SelectOrganizationModal.selectSearchOption(ALL_OPTION);

        // Step 5: Enter the first bank account number (Org 1) in search field
        SelectOrganizationModal.fillSearchField(
          testData.collegeBankingInformation.bankAccountNumber,
        );

        // Step 6: Click on "Search" button
        SelectOrganizationModal.clickSearch();
        SelectOrganizationModal.verifyNoResultsFound(
          testData.collegeBankingInformation.bankAccountNumber,
          testData.collegeOrganization.name,
        );

        // Step 7: Click on "Reset all" button
        SelectOrganizationModal.clickResetAll();
        SelectOrganizationModal.verifyModalElements();

        // Step 8: Enter the second bank account number (Org 2) in search field
        SelectOrganizationModal.fillSearchField(
          testData.centralBankingInformation.bankAccountNumber,
        );

        // Step 9: Click on "Search" button
        SelectOrganizationModal.clickSearch();
        SelectOrganizationModal.verifyNoResultsFound(
          testData.centralBankingInformation.bankAccountNumber,
          testData.centralOrganization.name,
        );
      },
    );
  });
});
