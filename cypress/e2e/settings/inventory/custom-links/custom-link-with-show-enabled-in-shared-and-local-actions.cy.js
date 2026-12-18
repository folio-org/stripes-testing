import { APPLICATION_NAMES } from '../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import Permissions from '../../../../support/dictionary/permissions';
import InstanceRecordView from '../../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import ConsortiumManagerSettings from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Custom links', () => {
      let user;
      const postfix = getRandomPostfix();
      const testData = {
        customLinkName: `Shared catalog ${postfix}`,
        customLinkText: `View Shared catalog ${postfix}`,
        customLinkUrl: `https://sharedcatalog.com/${postfix}/{{UUID}}`,
        sharedInstanceTitle: `Shared custom link instance ${postfix}`,
        localInstanceTitle: `Local custom link instance ${postfix}`,
      };

      before('Create custom link, instances and user', () => {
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
        });

        cy.getConsortiaId().then((consortiaId) => {
          testData.consortiaId = consortiaId;
          return CustomLinks.createSharedViaApi(
            {
              name: testData.customLinkName,
              linkText: testData.customLinkText,
              link: testData.customLinkUrl,
              show: true,
            },
            consortiaId,
          );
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
          ConsortiumManagerSettings.switchActiveAffiliation(
            tenantNames.central,
            tenantNames.university,
          );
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
        CustomLinks.getViaApi({ limit: 100 }).then((links) => {
          const memberLink = links.find((link) => link.name === testData.customLinkName);
          if (memberLink) return CustomLinks.deleteViaApi(memberLink.id);
        });

        cy.resetTenant();
        cy.getAdminToken();
        if (testData.sharedInstanceId) {
          InventoryInstance.deleteInstanceViaApi(testData.sharedInstanceId);
        }
        CustomLinks.getViaApi({ limit: 100 }).then((links) => {
          const centralLink = links.find((link) => link.name === testData.customLinkName);
          if (centralLink) return CustomLinks.deleteViaApi(centralLink.id);
        });
        if (user?.userId) Users.deleteViaApi(user.userId);
      });

      it(
        'Custom link with Show enabled appears in External links section on both SHARED and LOCAL instance Actions menus when link is configured for all members',
        { tags: ['criticalPathECS', 'promin', 'C1528155'] },
        () => {
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
          InventorySearchAndFilter.clearDefaultHeldbyFilter();
          InventoryInstances.searchByTitle(testData.sharedInstanceTitle);
          InventoryInstances.selectInstance();
          InstanceRecordView.verifyInstanceRecordViewOpened();
          InstanceRecordView.verifyCustomLinkInExternalLinks(testData.customLinkText, true);
          InventoryInstance.closeInstancePage(testData.sharedInstanceTitle, true);

          InventoryInstances.searchByTitle(testData.localInstanceTitle);
          InventoryInstances.selectInstance();
          InstanceRecordView.verifyInstanceRecordViewOpened();
          InstanceRecordView.verifyCustomLinkInExternalLinks(testData.customLinkText, true);
        },
      );
    });
  });
});
