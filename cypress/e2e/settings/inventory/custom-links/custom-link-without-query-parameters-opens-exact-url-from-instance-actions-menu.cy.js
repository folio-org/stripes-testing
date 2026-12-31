import { APPLICATION_NAMES } from '../../../../support/constants';
import { Permissions } from '../../../../support/dictionary';
import InstanceRecordView from '../../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import SettingsInventory, {
  INVENTORY_SETTINGS_TABS,
} from '../../../../support/fragments/settings/inventory/settingsInventory';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix, { getRandomLetters } from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Custom links', () => {
      const linkNamePrefix = 'AT_C1464341_';
      // custom link name and text are limited to 40 characters, so a short suffix is used for them
      const linkSuffix = getRandomLetters(6);
      const testData = {
        user: {},
        instanceTitle: `AT_C1464341_Instance_${getRandomPostfix()}`,
        customLink: {
          name: `${linkNamePrefix}LOC_${linkSuffix}`,
          linkText: `View in LOC catalog ${linkSuffix}`,
          link: 'https://search.catalog.loc.gov',
        },
      };

      before('Create test data', () => {
        cy.getAdminToken();
        InventoryInstance.createInstanceViaApi({ instanceTitle: testData.instanceTitle }).then(
          ({ instanceData }) => {
            testData.instanceId = instanceData.instanceId;
          },
        );
        cy.createTempUser([
          Permissions.uiSettingsInventoryManageInstanceCustomLinks.gui,
          Permissions.uiInventoryViewCreateEditInstances.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;
          cy.login(testData.user.username, testData.user.password);
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS);
          SettingsInventory.goToSettingsInventory();
          SettingsInventory.selectSettingsTab(INVENTORY_SETTINGS_TABS.CUSTOM_LINKS);
          CustomLinks.waitLoading();
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(testData.user.userId);
        InventoryInstance.deleteInstanceViaApi(testData.instanceId);
        CustomLinks.getViaApi({ limit: 1000 }).then((links) => {
          links
            .filter((link) => link.name.startsWith(linkNamePrefix))
            .forEach((testLink) => CustomLinks.deleteViaApi(testLink.id));
        });
      });

      it(
        'C1464341 Custom link is created without a Query parameters in Link field at Custom links settings (promin)',
        { tags: ['extendedPath', 'promin', 'C1464341'] },
        () => {
          // Step 1: Click "New", fill Name, Link text, Link (without query parameters),
          // check Show, click "Save"
          CustomLinks.clickNew();
          CustomLinks.fillNewRow({ ...testData.customLink, show: true });
          CustomLinks.saveNewRow();
          CustomLinks.verifyRowValues({ ...testData.customLink, show: true });
          CustomLinks.verifySuccessToast(testData.customLink.name, 'created');

          // Step 2: Navigate to "Inventory", open any Instance record, click "Actions"
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
          InventoryInstances.searchByTitle(testData.instanceTitle);
          InventoryInstances.selectInstance();
          InstanceRecordView.verifyInstanceRecordViewOpened();
          InstanceRecordView.verifyCustomLinkInExternalLinks(testData.customLink.linkText);

          // Step 3: Click the custom link under "External links" (the Actions menu is still open)
          // (a new tab is replaced with a check of the opened URL)
          InstanceRecordView.verifyCustomLinkOpensUrl(
            testData.customLink.linkText,
            testData.customLink.link,
            { isActionsMenuOpened: true },
          );
          InstanceRecordView.verifyInstanceRecordViewOpened();
        },
      );
    });
  });
});
