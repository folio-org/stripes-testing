import { APPLICATION_NAMES } from '../../../../support/constants';
import { Permissions } from '../../../../support/dictionary';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import SettingsInventory, {
  INVENTORY_SETTINGS_TABS,
} from '../../../../support/fragments/settings/inventory/settingsInventory';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Custom links', () => {
      const testData = {
        user: {},
        name: `Cypress custom link ${getRandomPostfix()}`,
        editedName: `Cypress edited custom link ${getRandomPostfix()}`,
        linkText: `Link text ${getRandomPostfix()}`,
        link: 'https://example.com/{{UUID}}',
      };

      before('Create test data and login', () => {
        cy.getAdminToken();
        cy.createTempUser([Permissions.uiSettingsInventoryManageInstanceCustomLinks.gui]).then(
          (userProperties) => {
            testData.user = userProperties;
            cy.login(testData.user.username, testData.user.password);
            TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS);
            SettingsInventory.goToSettingsInventory();
            SettingsInventory.selectSettingsTab(INVENTORY_SETTINGS_TABS.CUSTOM_LINKS);
            CustomLinks.waitLoading();
          },
        );
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(testData.user.userId);
        CustomLinks.getViaApi({ limit: 100 }).then((links) => {
          links
            .filter((link) => [testData.name, testData.editedName].includes(link.name))
            .forEach((link) => CustomLinks.deleteViaApi(link.id));
        });
      });

      it(
        'Full CRUD is available in Custom links settings when user has Manage capability',
        { tags: ['criticalPath', 'promin', 'C1464344'] },
        () => {
          CustomLinks.verifyNewButtonEnabled();

          CustomLinks.create({
            name: testData.name,
            linkText: testData.linkText,
            link: testData.link,
          });
          CustomLinks.verifyCreated(testData.name);
          CustomLinks.verifySuccessToast(testData.name);

          CustomLinks.editName(testData.name, testData.editedName);
          CustomLinks.verifyUpdated(testData.editedName);
          CustomLinks.verifySuccessToast(testData.editedName);

          CustomLinks.delete(testData.editedName);
          CustomLinks.verifyDeleted(testData.editedName);
          CustomLinks.verifySuccessToast(testData.editedName);

          CustomLinks.verifyNewButtonEnabled();
        },
      );
    });
  });
});
