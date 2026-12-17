import Affiliations from '../../../../support/dictionary/affiliations';
import Permissions from '../../../../support/dictionary/permissions';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import VersionHistorySection from '../../../../support/fragments/inventory/versionHistorySection';
import QuickMarcEditor from '../../../../support/fragments/quickMarcEditor';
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
        const instanceTitle = `AT_C1434628_LocalMarcInstance_${randomPostfix}`;
        const updatedTitle = `${instanceTitle}_updated`;
        // The users have the capabilities of the case only (no Central capabilities, no
        // permission to view users)
        const permissions = [
          Permissions.uiInventoryViewCreateEditInstances.gui,
          Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
        ];
        const testData = {
          date: DateTools.getFormattedDateWithSlashes({ date: new Date() }),
        };

        before('Create test data and users', () => {
          cy.resetTenant();
          cy.getAdminToken();

          // The audit (the version history) is enabled in the Member tenant: the record is local
          cy.setTenant(Affiliations.College);
          InventoryInstances.deleteInstanceByTitleViaApi('C1434628_');
          cy.enableVersionHistoryFeature(true);

          // The local "MARC bibliographic" record (created in Member 1)
          // (with the valid 008: the record is saved in quickMARC, which validates the field)
          cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, [
            { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
            { tag: tag245, content: `$a ${instanceTitle}`, indicators: ['1', '1'] },
          ]).then((instanceId) => {
            testData.instanceId = instanceId;
          });

          // Both users (A, B) are created in Member 1: the affiliation in the Member tenant only
          cy.createTempUser(permissions).then((userProperties) => {
            testData.userA = userProperties;
          });
          cy.createTempUser(permissions).then((userProperties) => {
            testData.userB = userProperties;
          });

          cy.then(() => {
            // The record is updated (via the quickMARC API) by user B from Member 1
            cy.setTenant(Affiliations.College);
            cy.getToken(testData.userB.username, testData.userB.password);
            cy.getMarcRecordDataViaAPI(testData.instanceId).then((marcData) => {
              const field245 = marcData.fields.find((field) => field.tag === tag245);
              field245.content = `$a ${updatedTitle}`;
              cy.updateMarcRecordDataViaAPI(marcData.parsedRecordId, marcData).then(
                ({ status }) => {
                  expect(status).to.be.within(200, 299);
                },
              );
            });

            // Restore the admin token (Central tenant context), then back to Member 1
            cy.resetTenant();
            cy.getAdminToken(false);
            cy.setTenant(Affiliations.College);
            // Wait (best effort) until the audit has recorded the update (creation + update)
            cy.recurse(
              () => cy.getInstanceAuditDataViaAPI(testData.instanceId),
              (auditData) => auditData.totalRecords >= 2,
              { limit: 20, delay: 3000, timeout: 90_000, doNotFail: true },
            );

            // User A is on the detail view pane of the updated Instance (Member 1)
            cy.login(testData.userA.username, testData.userA.password, {
              path: TopMenu.inventoryPath,
              waiter: InventoryInstances.waitContentLoading,
            });
            InventorySearchAndFilter.clearDefaultHeldbyFilter();
            InventoryInstances.searchByTitle(testData.instanceId);
            InventoryInstances.selectInstanceById(testData.instanceId);
            InventoryInstance.waitLoading();
            InventoryInstance.waitInstanceRecordViewOpened();
          });
        });

        after('Delete test data', () => {
          cy.resetTenant();
          cy.getAdminToken(false);
          cy.setTenant(Affiliations.College);
          InventoryInstance.deleteInstanceViaApi(testData.instanceId);
          Users.deleteViaApi(testData.userA.userId);
          Users.deleteViaApi(testData.userB.userId);
        });

        it(
          'C1434628 Verify "Source" field in "Version history" for Local MARC bib as user without Central tenant capabilities (consortia) (promin)',
          { tags: ['criticalPathECS', 'promin', 'C1434628'] },
          () => {
            // Step 1: "Actions" - "View source", the "Version history" icon
            VersionHistorySection.openFromInstanceDetailView();

            // The first card: the updated date/time stamp, "Source" - the user who updated the
            // record, "Current version" label and the bold "Changed" link with the changed field
            VersionHistorySection.verifySourceInFirstCard({
              date: testData.date,
              firstName: testData.userB.firstName,
              lastName: testData.userB.lastName,
              tag: tag245,
            });
          },
        );
      });
    });
  });
});
