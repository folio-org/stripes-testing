import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import Permissions from '../../../../support/dictionary/permissions';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import InventoryViewSource from '../../../../support/fragments/inventory/inventoryViewSource';
import VersionHistorySection from '../../../../support/fragments/inventory/versionHistorySection';
import QuickMarcEditor from '../../../../support/fragments/quickMarcEditor';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import SettingsInventory from '../../../../support/fragments/settings/inventory/settingsInventory';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Version history', () => {
      describe('Consortia', () => {
        const randomPostfix = getRandomPostfix();
        const tag245 = '245';
        const versionHistoryTab = 'Version history';
        // Both records are created with the creation + one update via API (see createBibWithVersions)
        const initialVersionsCount = 2;
        const sharedTitle = `AT_C656253_SharedMarcBib_${randomPostfix}`;
        const localTitle = `AT_C656253_LocalMarcBib_${randomPostfix}`;
        const permissions = [
          Permissions.uiInventoryViewInstances.gui,
          Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
          Permissions.inventoryViewEditGeneralSettings.gui,
          Permissions.auditConfigGroupsCollectionGet.gui,
          Permissions.auditConfigGroupsSettingsCollectionGet.gui,
          Permissions.auditConfigGroupsSettingsAuditInventoryCollectionGet.gui,
          Permissions.auditConfigGroupsSettingsItemPut.gui,
          Permissions.auditConfigGroupsSettingsAuditInventoryEnabledItemPut.gui,
        ];
        const centralTenant = { affiliation: Affiliations.Consortia, name: tenantNames.central };
        const memberTenant = { affiliation: Affiliations.College, name: tenantNames.college };
        const testData = {};

        // Creates the MARC bib in the active tenant and updates it once via API: the record has
        // 2 versions ("Original version" + the update); waits until the audit has recorded both
        const createBibWithVersions = (title, idKey) => {
          cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, [
            { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
            { tag: tag245, content: `$a ${title}`, indicators: ['1', '1'] },
          ]).then((instanceId) => {
            testData[idKey] = instanceId;
            cy.getMarcRecordDataViaAPI(instanceId).then((marcData) => {
              const field245 = marcData.fields.find((field) => field.tag === tag245);
              field245.content = `$a ${title}_v2`;
              cy.updateMarcRecordDataViaAPI(marcData.parsedRecordId, marcData).then(
                ({ status }) => {
                  expect(status).to.be.within(200, 299);
                },
              );
            });
            cy.recurse(
              () => cy.getInstanceAuditDataViaAPI(instanceId),
              (auditData) => auditData.totalRecords >= 2,
              { limit: 20, delay: 3000, timeout: 90_000 },
            );
          });
        };

        // Opens the record found by its id and its "View source" pane. In the Member tenant the
        // default "Held by" filter is cleared first (the Shared record has no holdings there)
        const openViewSource = (instanceId, { isMember = false } = {}) => {
          if (isMember) InventorySearchAndFilter.clearDefaultHeldbyFilter();
          InventoryInstances.searchByTitle(instanceId);
          InventoryInstances.selectInstanceById(instanceId);
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened();
          InventoryInstance.viewSource();
        };

        // Leaves the record: closes the "View source" pane, the detail view and resets the search
        // (in Member "Reset all" applies the default "Held by" filter again: openViewSource clears it)
        const leaveRecord = () => {
          InventoryViewSource.close();
          InventoryInstance.waitLoading();
          InventorySearchAndFilter.closeInstanceDetailPane();
          InventorySearchAndFilter.resetAllAndVerifyNoResultsAppear();
        };

        // Edit the opened (in "View source") record: update $a of 245 and "Save & close"
        const editBibFromViewSource = (updatedTitle) => {
          InventoryViewSource.editMarcBibRecord();
          QuickMarcEditor.waitLoading();
          QuickMarcEditor.updateExistingField(tag245, `$a ${updatedTitle}`);
          QuickMarcEditor.pressSaveAndClose();
          QuickMarcEditor.checkAfterSaveAndClose();
          InventoryInstance.waitInstanceRecordViewOpened();
        };

        before('Create test data', () => {
          cy.resetTenant();
          cy.getAdminToken();
          // The audit (version history) is enabled in both tenants: the known (default) value
          cy.enableVersionHistoryFeature(true);
          cy.setTenant(memberTenant.affiliation);
          cy.enableVersionHistoryFeature(true);

          // The records of the previous (aborted) runs
          [centralTenant, memberTenant].forEach(({ affiliation }) => {
            cy.withinTenant(affiliation, () => {
              InventoryInstances.deleteInstanceByTitleViaApi('C656253_');
            });
          });

          // The Local "MARC bibliographic" record (Member), the Shared one (Central)
          cy.setTenant(memberTenant.affiliation);
          createBibWithVersions(localTitle, 'localInstanceId');
          cy.resetTenant();
          createBibWithVersions(sharedTitle, 'sharedInstanceId');

          cy.createTempUser(permissions).then((userProperties) => {
            testData.user = userProperties;
            cy.affiliateUserToTenant({
              tenantId: memberTenant.affiliation,
              userId: testData.user.userId,
              permissions,
            });

            cy.login(testData.user.username, testData.user.password, {
              path: TopMenu.inventoryPath,
              waiter: InventoryInstances.waitContentLoading,
            });
            ConsortiumManager.checkCurrentTenantInTopMenu(centralTenant.name);
          });
        });

        after('Delete test data', () => {
          cy.resetTenant();
          cy.getAdminToken(false);
          // The known (default) value of the tenant-wide setting
          cy.enableVersionHistoryFeature(true);
          cy.withinTenant(memberTenant.affiliation, () => {
            InventoryInstance.deleteInstanceViaApi(testData.localInstanceId);
          });
          InventoryInstance.deleteInstanceViaApi(testData.sharedInstanceId);
          Users.deleteViaApi(testData.user.userId);
        });

        it(
          'C656253 Disable "Audit log" feature from Central tenant and check "View source" panes of Shared and Local "MARC bibliographic" record (consortia) (promin)',
          { tags: ['criticalPathECS', 'promin', 'nonParallel', 'C656253'] },
          () => {
            // Step 1: Open "View source" pane of the Shared MARC bib (Central)
            openViewSource(testData.sharedInstanceId);
            InventoryViewSource.verifyVersionHistoryIcon({ isPresent: true });

            // Step 2: Click on the "Version history" icon and check the versions
            InventoryViewSource.clickVersionHistoryButton();
            VersionHistorySection.verifyVersionsCount(initialVersionsCount);
            leaveRecord();

            // Step 3: Switch active affiliation to Member tenant
            ConsortiumManager.switchActiveAffiliation(centralTenant.name, memberTenant.name);
            ConsortiumManager.checkCurrentTenantInTopMenu(memberTenant.name);

            // Step 4: Open "View source" pane of the Local MARC bib (Member)
            InventoryInstances.waitContentLoading();
            openViewSource(testData.localInstanceId, { isMember: true });
            InventoryViewSource.verifyVersionHistoryIcon({ isPresent: true });

            // Step 5: Click on the "Version history" icon and check the versions
            InventoryViewSource.clickVersionHistoryButton();
            VersionHistorySection.verifyVersionsCount(initialVersionsCount);
            leaveRecord();

            // Step 6: Disable "Version history" for Inventory in Central tenant (PUT, 204)
            cy.withinTenant(centralTenant.affiliation, () => {
              cy.enableVersionHistoryFeature(false);
            });
            cy.wait(1000); // wait for the setting to be fully applied

            // Step 7: "Version history" tab under "General" is displayed in Member tenant
            cy.visit(TopMenu.settingsPath);
            SettingsInventory.goToSettingsInventory();
            SettingsInventory.validateSettingsTab({ name: versionHistoryTab, isPresent: true });

            // Step 8: Switch active affiliation to Central tenant
            ConsortiumManager.switchActiveAffiliation(memberTenant.name, centralTenant.name);
            ConsortiumManager.checkCurrentTenantInTopMenu(centralTenant.name);

            // Step 9: "Version history" tab is not displayed in Central tenant
            cy.visit(TopMenu.settingsPath);
            SettingsInventory.goToSettingsInventory();
            SettingsInventory.validateSettingsTab({
              name: versionHistoryTab,
              isPresent: false,
            });

            // Step 10: Switch active affiliation to Member tenant
            ConsortiumManager.switchActiveAffiliation(centralTenant.name, memberTenant.name);
            ConsortiumManager.checkCurrentTenantInTopMenu(memberTenant.name);

            // Step 11: "View source" of the Shared record: no "Version history" icon
            cy.visit(TopMenu.inventoryPath);
            InventoryInstances.waitContentLoading();
            openViewSource(testData.sharedInstanceId, { isMember: true });
            InventoryViewSource.verifyVersionHistoryIcon({ isPresent: false });

            // Steps 12-14: Edit the Shared MARC bib (245 $a) and save
            editBibFromViewSource(`${sharedTitle}_v3`);
            InventorySearchAndFilter.closeInstanceDetailPane();
            InventorySearchAndFilter.resetAllAndVerifyNoResultsAppear();

            // Step 15: "View source" of the Local record: the "Version history" icon is shown
            openViewSource(testData.localInstanceId, { isMember: true });
            InventoryViewSource.verifyVersionHistoryIcon({ isPresent: true });

            // Steps 16-18: Edit the Local MARC bib (245 $a) and save
            editBibFromViewSource(`${localTitle}_v3`);
            InventorySearchAndFilter.closeInstanceDetailPane();
            InventorySearchAndFilter.resetAllAndVerifyNoResultsAppear();

            // Step 19: Enable "Version history" for Inventory in Central tenant (PUT, 204)
            cy.withinTenant(centralTenant.affiliation, () => {
              cy.enableVersionHistoryFeature(true);
            });
            cy.wait(1000); // wait for the setting to be fully applied

            // Steps 20-21: the Shared record: the icon is shown; no new version (the update
            // was made while the audit was disabled in Central)
            openViewSource(testData.sharedInstanceId, { isMember: true });
            InventoryViewSource.verifyVersionHistoryIcon({ isPresent: true });
            InventoryViewSource.clickVersionHistoryButton();
            VersionHistorySection.verifyVersionsCount(initialVersionsCount);
            leaveRecord();

            // Steps 22-23: the Local record: the icon is shown; the new version is displayed
            // (the audit is enabled in Member tenant)
            openViewSource(testData.localInstanceId, { isMember: true });
            InventoryViewSource.verifyVersionHistoryIcon({ isPresent: true });
            InventoryViewSource.clickVersionHistoryButton();
            VersionHistorySection.verifyVersionsCount(initialVersionsCount + 1);
            leaveRecord();

            // Step 24: Switch active affiliation to Central tenant
            ConsortiumManager.switchActiveAffiliation(memberTenant.name, centralTenant.name);
            ConsortiumManager.checkCurrentTenantInTopMenu(centralTenant.name);

            // Steps 25-26: the Shared record: the icon is shown; still no new version
            InventoryInstances.waitContentLoading();
            openViewSource(testData.sharedInstanceId);
            InventoryViewSource.verifyVersionHistoryIcon({ isPresent: true });
            InventoryViewSource.clickVersionHistoryButton();
            VersionHistorySection.verifyVersionsCount(initialVersionsCount);
          },
        );
      });
    });
  });
});
