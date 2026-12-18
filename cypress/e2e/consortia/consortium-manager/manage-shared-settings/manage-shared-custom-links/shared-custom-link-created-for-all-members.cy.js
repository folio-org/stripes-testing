import { APPLICATION_NAMES } from '../../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../../support/dictionary/affiliations';
import Permissions from '../../../../../support/dictionary/permissions';
import ConsortiumManagerApp, {
  settingsItems,
} from '../../../../../support/fragments/consortium-manager/consortiumManagerApp';
import CustomLinksConsortiumManager from '../../../../../support/fragments/consortium-manager/inventory/instances/customLinksConsortiumManager';
import SelectMembersModal from '../../../../../support/fragments/consortium-manager/modal/select-members';
import ConsortiumManagerSettings from '../../../../../support/fragments/settings/consortium-manager/consortium-manager';
import CustomLinks from '../../../../../support/fragments/settings/inventory/instances/customLinks';
import SettingsInventory, {
  INVENTORY_SETTINGS_TABS,
} from '../../../../../support/fragments/settings/inventory/settingsInventory';
import TopMenuNavigation from '../../../../../support/fragments/topMenuNavigation';
import Users from '../../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../../support/utils/stringTools';

describe('Consortia', () => {
  describe('Consortium manager', () => {
    describe('Manage shared settings', () => {
      describe('Manage shared custom links', () => {
        let user;
        const postfix = getRandomPostfix();
        const testData = {
          name: `Shared catalog ${postfix}`,
          linkText: `Shared link ${postfix}`,
          link: `https://sharedcatalog.com/${postfix}/{{UUID}}`,
        };

        before('Create central user and member affiliations', () => {
          cy.clearCookies({ domain: null });
          cy.getAdminToken();
          cy.createTempUser([
            Permissions.consortiaSettingsConsortiumManagerShare.gui,
            Permissions.consortiaSettingsConsortiumManagerEdit.gui,
            Permissions.uiSettingsInventoryManageInstanceCustomLinks.gui,
          ]).then((userProperties) => {
            user = userProperties;

            cy.assignAffiliationToUser(Affiliations.University, user.userId);
            cy.setTenant(Affiliations.University);
            cy.assignPermissionsToExistingUser(user.userId, [
              Permissions.uiSettingsInventoryManageInstanceCustomLinks.gui,
            ]);
            cy.resetTenant();

            cy.login(user.username, user.password);
            ConsortiumManagerSettings.checkCurrentTenantInTopMenu(tenantNames.central);
          });
        });

        after('Delete test data', () => {
          cy.resetTenant();
          cy.getAdminToken();

          CustomLinks.getViaApi({ limit: 100 }).then((links) => {
            const testLink = links.find((link) => link.name === testData.name);
            if (testLink) CustomLinks.deleteViaApi(testLink.id);
          });

          Users.deleteViaApi(user.userId);
        });

        it(
          'Shared custom link is created for all members via Consortium manager when central tenant user completes Share to all flow',
          { tags: ['criticalPathECS', 'promin', 'C1528153'] },
          () => {
            console.log('User created for test:', user.username, user.userId);
            TopMenuNavigation.navigateToApp(APPLICATION_NAMES.CONSORTIUM_MANAGER);
            ConsortiumManagerApp.waitLoading();
            SelectMembersModal.selectAllMembers();
            ConsortiumManagerApp.verifyStatusOfConsortiumManager(2);
            ConsortiumManagerApp.chooseSettingsItem(settingsItems.inventory);
            ConsortiumManagerApp.chooseSecondMenuItem('Custom links');

            CustomLinksConsortiumManager.verifyNewButtonEnabled();
            CustomLinksConsortiumManager.createSharedWithAllMembers(testData);
            CustomLinksConsortiumManager.keepEditing(testData.name);
            CustomLinksConsortiumManager.saveAndConfirmShare(testData.name);
            CustomLinksConsortiumManager.verifySharedLink(
              testData.name,
              testData.linkText,
              testData.link,
            );

            TopMenuNavigation.navigateToApp(
              APPLICATION_NAMES.SETTINGS,
              APPLICATION_NAMES.INVENTORY,
            );
            SettingsInventory.selectSettingsTab(INVENTORY_SETTINGS_TABS.CUSTOM_LINKS);
            CustomLinks.verifyCreated(testData.name);
            CustomLinks.verifyTableColumns();

            cy.resetTenant();
            ConsortiumManagerSettings.switchActiveAffiliation(
              tenantNames.central,
              tenantNames.university,
            );
            ConsortiumManagerSettings.checkCurrentTenantInTopMenu(tenantNames.university);
            TopMenuNavigation.navigateToApp(
              APPLICATION_NAMES.SETTINGS,
              APPLICATION_NAMES.INVENTORY,
            );
            SettingsInventory.selectSettingsTab(INVENTORY_SETTINGS_TABS.CUSTOM_LINKS);
            CustomLinks.verifyCreated(testData.name);
            CustomLinks.verifyTableColumns();
          },
        );
      });
    });
  });
});
