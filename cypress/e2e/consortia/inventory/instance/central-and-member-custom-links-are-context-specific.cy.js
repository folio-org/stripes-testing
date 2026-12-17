import { APPLICATION_NAMES } from '../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import Permissions from '../../../../support/dictionary/permissions';
import ConsortiumManagerApp, {
  settingsItems,
} from '../../../../support/fragments/consortium-manager/consortiumManagerApp';
import CustomLinksConsortiumManager from '../../../../support/fragments/consortium-manager/inventory/instances/customLinksConsortiumManager';
import SelectMembersModal from '../../../../support/fragments/consortium-manager/modal/select-members';
import InstanceRecordView from '../../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import ConsortiumManagerSettings from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Consortia', () => {
  describe('Inventory', () => {
    describe('Custom links', () => {
      let user;
      const postfix = getRandomPostfix();
      const testData = {
        consortiumLinkName: `CM link ${postfix}`,
        consortiumLinkText: `View CM Link ${postfix}`,
        centralLinkName: `Central link ${postfix}`,
        centralLinkText: `View Central link ${postfix}`,
        memberLinkName: `Member link ${postfix}`,
        memberLinkText: `View Member link ${postfix}`,
        sharedInstanceTitle: `Shared custom links instance ${postfix}`,
        localInstanceTitle: `Local custom links instance ${postfix}`,
      };

      const openInstance = (title, shouldClearFilters = false) => {
        if (shouldClearFilters) {
          InventorySearchAndFilter.clearDefaultHeldbyFilter();
        }
        InventoryInstances.searchByTitle(title);
        InventoryInstances.selectInstance();
        InstanceRecordView.verifyInstanceRecordViewOpened();
      };

      before('Create links, instances and user', () => {
        cy.clearCookies({ domain: null });
        cy.resetTenant();
        cy.getAdminToken();

        cy.createTempUser([
          Permissions.consortiaSettingsConsortiumManagerShare.gui,
          Permissions.consortiaSettingsConsortiumManagerEdit.gui,
          Permissions.uiSettingsInventoryManageInstanceCustomLinks.gui,
          Permissions.uiInventoryViewInstances.gui,
          Permissions.inventoryStorageInstancesItemGet.gui,
          Permissions.uiInventoryViewCreateEditInstances.gui,
        ]).then((userProperties) => {
          user = userProperties;
          cy.assignAffiliationToUser(Affiliations.University, user.userId);
          cy.setTenant(Affiliations.University);
          cy.assignPermissionsToExistingUser(user.userId, [
            Permissions.uiSettingsInventoryManageInstanceCustomLinks.gui,
            Permissions.uiInventoryViewInstances.gui,
            Permissions.inventoryStorageInstancesItemGet.gui,
            Permissions.uiInventoryViewCreateEditInstances.gui,
          ]);
          cy.resetTenant();
          cy.getAdminToken();

          CustomLinks.createViaApi({
            name: testData.centralLinkName,
            linkText: testData.centralLinkText,
            link: `https://example.com/central-${postfix}/{{UUID}}`,
            source: 'local',
          }).then(({ id }) => {
            testData.centralLinkId = id;
          });

          cy.setTenant(Affiliations.University);
          cy.getUniversityAdminToken();
          CustomLinks.createViaApi({
            name: testData.memberLinkName,
            linkText: testData.memberLinkText,
            link: `https://example.com/member-${postfix}/{{UUID}}`,
            source: 'local',
          }).then(({ id }) => {
            testData.memberLinkId = id;
          });
          cy.resetTenant();
        });

        cy.resetTenant();
        cy.getAdminToken();
        cy.getConsortiaId().then((consortiaId) => {
          testData.consortiaId = consortiaId;
        });
        cy.resetTenant();
        cy.getAdminToken();
        InventoryInstance.createInstanceViaApi({
          instanceTitle: testData.sharedInstanceTitle,
        }).then(({ instanceData }) => {
          testData.sharedInstanceId = instanceData.instanceId;
          InventoryInstance.shareInstanceViaApi(
            instanceData.instanceId,
            testData.consortiaId,
            Affiliations.Consortia,
            Affiliations.University,
          );
        });

        cy.setTenant(Affiliations.University);
        cy.getUniversityAdminToken();
        InventoryInstance.createInstanceViaApi({
          instanceTitle: testData.localInstanceTitle,
        }).then(({ instanceData }) => {
          testData.localInstanceId = instanceData.instanceId;
        });
        cy.resetTenant();

        cy.then(() => {
          cy.login(user.username, user.password);
          ConsortiumManagerSettings.checkCurrentTenantInTopMenu(tenantNames.central);
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.CONSORTIUM_MANAGER);
          ConsortiumManagerApp.waitLoading();
          SelectMembersModal.selectAllMembers();
          ConsortiumManagerApp.chooseSettingsItem(settingsItems.inventory);
          ConsortiumManagerApp.chooseSecondMenuItem('Custom links');
          CustomLinksConsortiumManager.createSharedWithAllMembers({
            name: testData.consortiumLinkName,
            linkText: testData.consortiumLinkText,
            link: `https://example.com/consortium-${postfix}/{{UUID}}`,
          });
          CustomLinksConsortiumManager.keepEditing(testData.consortiumLinkName);
          CustomLinksConsortiumManager.saveAndConfirmShare(testData.consortiumLinkName);
        });
      });

      after('Delete test data', () => {
        cy.resetTenant();
        cy.getAdminToken();
        cy.setTenant(Affiliations.University);
        cy.getUniversityAdminToken();
        if (testData.localInstanceId) {
          InventoryInstance.deleteInstanceViaApi(testData.localInstanceId);
        }
        if (testData.memberLinkId) CustomLinks.deleteViaApi(testData.memberLinkId);
        cy.resetTenant();

        cy.getAdminToken();
        if (testData.sharedInstanceId) {
          InventoryInstance.deleteInstanceViaApi(testData.sharedInstanceId);
        }
        if (testData.centralLinkId) CustomLinks.deleteViaApi(testData.centralLinkId);
        CustomLinks.getViaApi({ limit: 100 }).then((links) => {
          const consortiumLink = links.find((link) => link.name === testData.consortiumLinkName);
          if (consortiumLink) return CustomLinks.deleteViaApi(consortiumLink.id);
        });
        if (user?.userId) Users.deleteViaApi(user.userId);
      });

      it(
        'Central and member tenant Settings links appear only in their respective inventory contexts',
        { tags: ['extendedPathECS', 'promin', 'C1528158'] },
        () => {
          ConsortiumManagerSettings.checkCurrentTenantInTopMenu(tenantNames.central);
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
          openInstance(testData.sharedInstanceTitle);
          InstanceRecordView.verifyCustomLinksInExternalLinks({
            visible: [testData.consortiumLinkText, testData.centralLinkText],
            absent: [testData.memberLinkText],
          });
          InventoryInstance.closeInstancePage(testData.sharedInstanceTitle, true);

          ConsortiumManagerSettings.switchActiveAffiliation(
            tenantNames.central,
            tenantNames.university,
          );
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
          openInstance(testData.sharedInstanceTitle, true);
          InstanceRecordView.verifyCustomLinksInExternalLinks({
            visible: [testData.consortiumLinkText, testData.memberLinkText],
            absent: [testData.centralLinkText],
          });
          InventoryInstance.closeInstancePage(testData.sharedInstanceTitle, true);

          openInstance(testData.localInstanceTitle);
          InstanceRecordView.verifyCustomLinksInExternalLinks({
            visible: [testData.consortiumLinkText, testData.memberLinkText],
            absent: [testData.centralLinkText],
          });
        },
      );
    });
  });
});
