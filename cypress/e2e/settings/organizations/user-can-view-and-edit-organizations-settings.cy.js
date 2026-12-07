import CapabilitySets from '../../../support/dictionary/capabilitySets';
import SettingsOrganizations from '../../../support/fragments/settings/organizations/settingsOrganizations';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Organizations', () => {
  describe('Settings (Organizations)', () => {
    const testData = {
      category: {
        ...SettingsOrganizations.defaultCategories,
        value: `AT_C3634_Category_${getRandomPostfix()}`,
      },
      editedCategoryName: `AT_C3634_Category_edited_${getRandomPostfix()}`,
      type: {
        ...SettingsOrganizations.defaultTypes,
        name: `AT_C3634_Type_${getRandomPostfix()}`,
      },
      editedTypeName: `AT_C3634_Type_edited_${getRandomPostfix()}`,
      accountType: {
        ...SettingsOrganizations.defaultAccountTypes,
        name: `AT_C3634_AccountType_${getRandomPostfix()}`,
      },
      editedAccountTypeName: `AT_C3634_AccountType_edited_${getRandomPostfix()}`,
    };

    before('Create test data', () => {
      cy.getAdminToken();
      SettingsOrganizations.createCategoriesViaApi(testData.category);
      SettingsOrganizations.createTypesViaApi(testData.type);
      SettingsOrganizations.createAccountTypesViaApi(testData.accountType);

      // Banking information must be disabled, so the user can enable it
      SettingsOrganizations.getBankingInformationStatusViaApi().then((response) => {
        testData.initialBankingInformationValue = response.settings[0].value;
        if (response.settings[0].value === 'true') {
          response.settings[0].value = 'false';
          SettingsOrganizations.enableBankingInformationViaApi(response);
        }
      });

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;

        cy.assignCapabilitiesToExistingUser(
          testData.user.userId,
          [],
          [CapabilitySets.organizationsSettingsManage],
        );

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.settingsOrganizationsPath,
          waiter: SettingsOrganizations.waitLoadingOrganizationSettings,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      // Restore the initial state of the "Banking information" setting
      SettingsOrganizations.getBankingInformationStatusViaApi().then((response) => {
        response.settings[0].value = testData.initialBankingInformationValue;
        SettingsOrganizations.enableBankingInformationViaApi(response);
      });
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      'C3634 Settings (Organizations): Can view and edit settings (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C3634', 'nonParallel'] },
      () => {
        // Step 5: The user can view, edit and delete a category
        SettingsOrganizations.selectCategories();
        SettingsOrganizations.checkCategoriesTableContent(testData.category.value);
        SettingsOrganizations.clickEditCategory(testData.category.value);
        SettingsOrganizations.fillCategoryName(testData.editedCategoryName);
        SettingsOrganizations.saveCategoryChanges();
        SettingsOrganizations.checkCategoriesTableContent(testData.editedCategoryName);
        SettingsOrganizations.deleteCategory({ value: testData.editedCategoryName });
        cy.wait(1000); // Wait for the category to be deleted before proceeding to the next step

        // Step 6: The user can view, edit and delete a type
        SettingsOrganizations.selectTypes();
        SettingsOrganizations.checkTypesTableContent(testData.type.name);
        SettingsOrganizations.clickEditType(testData.type.name);
        SettingsOrganizations.fillTypeName(testData.editedTypeName);
        SettingsOrganizations.saveTypeChanges();
        SettingsOrganizations.checkTypesTableContent(testData.editedTypeName);
        SettingsOrganizations.deleteType({ name: testData.editedTypeName });
        cy.wait(1000); // Wait for the type to be deleted before proceeding to the next step

        // Step 7: The user can enable banking information
        SettingsOrganizations.selectBankingInformation();
        SettingsOrganizations.verifyBankingInformationEnabled(false);
        SettingsOrganizations.enableBankingInformation();
        SettingsOrganizations.verifyBankingInformationEnabled();

        // Step 8: The user can view, edit and delete an account type
        // (the "Account types" heading is available only when banking information is enabled)
        SettingsOrganizations.selectAccountTypes();
        SettingsOrganizations.checkBankingAccountTypesTableContent(testData.accountType.name);
        SettingsOrganizations.clickEditAccountType(testData.accountType.name);
        SettingsOrganizations.fillAccountTypeName(testData.editedAccountTypeName);
        SettingsOrganizations.saveAccountTypeChanges();
        SettingsOrganizations.checkBankingAccountTypesTableContent(testData.editedAccountTypeName);
        SettingsOrganizations.deleteAccountType({ name: testData.editedAccountTypeName });
      },
    );
  });
});
