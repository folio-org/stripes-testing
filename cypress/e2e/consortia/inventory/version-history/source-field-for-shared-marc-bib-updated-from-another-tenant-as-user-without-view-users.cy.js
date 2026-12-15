import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import Permissions from '../../../../support/dictionary/permissions';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import InventoryViewSource from '../../../../support/fragments/inventory/inventoryViewSource';
import VersionHistorySection from '../../../../support/fragments/inventory/versionHistorySection';
import QuickMarcEditor from '../../../../support/fragments/quickMarcEditor';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import DateTools from '../../../../support/utils/dateTools';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Bibliographic', () => {
    describe('Version history', () => {
      describe('Consortia', () => {
        const randomPostfix = getRandomPostfix();
        const tag245 = '245';
        const instanceTitle = `AT_C692230_SharedMarcInstance_${randomPostfix}`;
        const updatedTitle = `${instanceTitle}_updated`;
        // The users don't have the permission to view users (the capabilities of the case only)
        const permissions = [
          Permissions.uiInventoryViewCreateEditInstances.gui,
          Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
        ];
        const testData = {
          date: DateTools.getFormattedDateWithSlashes({ date: new Date() }),
        };

        const verifySourceInFirstCard = () => {
          // The updated date/time stamp, "Source" - the user who updated the record, "Current
          // version" label and the bold "Changed" link with the changed field under it
          VersionHistorySection.verifyVersionHistoryCard(
            0,
            testData.date,
            testData.userB.firstName,
            testData.userB.lastName,
            false,
            true,
          );
          VersionHistorySection.verifyChangedLinkIsBold(0);
          VersionHistorySection.checkChangeByTag(tag245, VersionHistorySection.fieldActions.EDITED);
        };

        const openSourceVersionHistory = () => {
          InventoryInstances.searchByTitle(testData.instanceId);
          InventoryInstances.selectInstanceById(testData.instanceId);
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened();
          InventoryInstance.viewSource();
          InventoryViewSource.clickVersionHistoryButton();
          VersionHistorySection.waitLoading();
        };

        before('Create test data and users', () => {
          cy.resetTenant();
          cy.getAdminToken();
          InventoryInstances.deleteInstanceByTitleViaApi('C692230_');
          // the version history is recorded only when the audit is enabled
          cy.enableVersionHistoryFeature(true);

          // The shared "MARC bibliographic" record (created in Central)
          // (with the valid 008: the record is saved in quickMARC, which validates the field)
          cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, [
            { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
            { tag: tag245, content: `$a ${instanceTitle}`, indicators: ['1', '1'] },
          ]).then((instanceId) => {
            testData.instanceId = instanceId;
          });

          // User A - affiliations only in Central and Member 1 (College), user B - only in Central
          // and Member 2 (University): both are created in Central (the Central affiliation is
          // automatic), the member affiliation is added with the permissions of the case
          cy.createTempUser(permissions).then((userProperties) => {
            testData.userA = userProperties;
            cy.affiliateUserToTenant({
              tenantId: Affiliations.College,
              userId: userProperties.userId,
              permissions,
            });
          });
          cy.createTempUser(permissions).then((userProperties) => {
            testData.userB = userProperties;
            cy.affiliateUserToTenant({
              tenantId: Affiliations.University,
              userId: userProperties.userId,
              permissions,
            });
          });

          cy.then(() => {
            // The record is updated (via quickMARC) by user B from Member 2
            cy.resetTenant();
            cy.login(testData.userB.username, testData.userB.password, {
              path: TopMenu.inventoryPath,
              waiter: InventoryInstances.waitContentLoading,
            });
            ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
            ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.university);
            InventoryInstances.waitContentLoading();
            InventorySearchAndFilter.clearDefaultHeldbyFilter();
            InventoryInstances.searchByTitle(testData.instanceId);
            InventoryInstances.selectInstanceById(testData.instanceId);
            InventoryInstance.waitLoading();
            InventoryInstance.editMarcBibliographicRecord();
            QuickMarcEditor.updateExistingField(tag245, `$a ${updatedTitle}`);
            QuickMarcEditor.pressSaveAndClose();
            InventoryInstance.waitInstanceRecordViewOpened();
            cy.logout();

            // User A is on Central
            cy.login(testData.userA.username, testData.userA.password, {
              path: TopMenu.inventoryPath,
              waiter: InventoryInstances.waitContentLoading,
            });
          });
        });

        after('Delete test data', () => {
          cy.resetTenant();
          cy.getAdminToken(false);
          InventoryInstance.deleteInstanceViaApi(testData.instanceId);
          Users.deleteViaApi(testData.userA.userId);
          Users.deleteViaApi(testData.userB.userId);
        });

        it(
          'C692230 Check "Source" field in "Version history" pane when "MARC bibliographic" record was updated by user from different tenant and user doesn\'t have permission to view users (consortia) (promin)',
          { tags: ['extendedPathECS', 'promin', 'C692230'] },
          () => {
            // Step 1: Central - the view source pane of the record, "Version history" icon
            ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
            openSourceVersionHistory();
            verifySourceInFirstCard();

            // Step 2: switch the active affiliation to Member 1
            ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
            ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college);
            InventoryInstances.waitContentLoading();
            InventorySearchAndFilter.clearDefaultHeldbyFilter();

            // Steps 3-4: Member 1 - the detail view of the record, "View source", "Version history"
            openSourceVersionHistory();
            verifySourceInFirstCard();
          },
        );
      });
    });
  });
});
