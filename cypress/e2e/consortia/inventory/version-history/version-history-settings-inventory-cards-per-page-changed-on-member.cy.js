import Affiliations from '../../../../support/dictionary/affiliations';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import VersionHistoryCardsPerPage from '../../../../support/fragments/inventory/versionHistoryCardsPerPage';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Version history', () => {
      describe('Consortia', () => {
        const prefix = 'AT_C655283';
        const { cardsPerPage } = VersionHistoryCardsPerPage;
        const randomPostfix = getRandomPostfix();
        // The case needs "more than 10" versions of each record: 12 updates (13 versions) are
        // enough - all of them fit in one page when the value "25" is set
        const updatesCount = 12;
        const versionsCount = updatesCount + 1;
        // Shared Instances are created in Central, local ones - in Member; the Holdings and the
        // Item of an Instance (shared or local) are always created in Member
        const sharedFolio = {
          instanceTitle: `${prefix}_SharedFolioInstance_${randomPostfix}`,
          itemBarcode: `${prefix}_SharedItem_${randomPostfix}`,
        };
        const sharedMarc = { instanceTitle: `${prefix}_SharedMarcInstance_${randomPostfix}` };
        const localFolio = {
          instanceTitle: `${prefix}_LocalFolioInstance_${randomPostfix}`,
          itemBarcode: `${prefix}_LocalItem_${randomPostfix}`,
        };
        const localMarc = { instanceTitle: `${prefix}_LocalMarcInstance_${randomPostfix}` };
        const testData = {};

        // Called when the work with a record is done (not before the next search: a search which
        // is fired again after "Reset all" would override the cleared results). The pane of the
        // record is closed and the results are cleared, so the next record starts from the empty
        // state: a single search result is opened automatically and the pane of the previous
        // record can't be mistaken for the new one
        // On Member "Reset all" brings the default "Held by" filter back, it has to be cleared again
        const finishWithRecord = (isMember = false) => {
          InventorySearchAndFilter.closeInstanceDetailPane();
          InventorySearchAndFilter.resetAllAndVerifyNoResultsAppear();
          if (isMember) InventorySearchAndFilter.clearDefaultHeldbyFilter();
        };

        before('Create test data', () => {
          VersionHistoryCardsPerPage.prepareEnvironment(`${prefix}_`);
          VersionHistoryCardsPerPage.getMemberReferenceData(sharedFolio);
          VersionHistoryCardsPerPage.getMemberReferenceData(localFolio);

          // Shared Instances (created in Central)
          InventoryInstance.createInstanceViaApi({ instanceTitle: sharedFolio.instanceTitle }).then(
            ({ instanceData }) => {
              sharedFolio.instanceId = instanceData.instanceId;
            },
          );
          cy.createSimpleMarcBibViaAPI(sharedMarc.instanceTitle).then((instanceId) => {
            sharedMarc.instanceId = instanceId;
          });
          // Local Instances (created in Member)
          cy.setTenant(Affiliations.College);
          InventoryInstance.createInstanceViaApi({ instanceTitle: localFolio.instanceTitle }).then(
            ({ instanceData }) => {
              localFolio.instanceId = instanceData.instanceId;
            },
          );
          cy.createSimpleMarcBibViaAPI(localMarc.instanceTitle).then((instanceId) => {
            localMarc.instanceId = instanceId;
          });
          cy.resetTenant();

          // Holdings and Item (Member) of the shared and local Instances,
          // then more than 10 versions of every record
          cy.then(() => {
            VersionHistoryCardsPerPage.createMemberHoldingWithItem(
              sharedFolio.instanceId,
              sharedFolio,
              sharedFolio.itemBarcode,
            );
          })
            .then(() => {
              VersionHistoryCardsPerPage.createMemberHoldingWithItem(
                localFolio.instanceId,
                localFolio,
                localFolio.itemBarcode,
              );
            })
            .then(() => {
              VersionHistoryCardsPerPage.updateFolioInstanceNTimes(
                sharedFolio.instanceId,
                prefix,
                updatesCount,
              );
            })
            .then(() => {
              VersionHistoryCardsPerPage.updateMarcInstanceNTimes(
                sharedMarc.instanceId,
                sharedMarc.instanceTitle,
                updatesCount,
              );
            })
            .then(() => {
              cy.setTenant(Affiliations.College);
              VersionHistoryCardsPerPage.updateFolioInstanceNTimes(
                localFolio.instanceId,
                prefix,
                updatesCount,
              );
            })
            .then(() => {
              VersionHistoryCardsPerPage.updateMarcInstanceNTimes(
                localMarc.instanceId,
                localMarc.instanceTitle,
                updatesCount,
              );
            })
            .then(() => {
              VersionHistoryCardsPerPage.updateHoldingsNTimes(
                sharedFolio.holdingId,
                `${prefix}_shared`,
                updatesCount,
              );
            })
            .then(() => {
              VersionHistoryCardsPerPage.updateHoldingsNTimes(
                localFolio.holdingId,
                `${prefix}_local`,
                updatesCount,
              );
            })
            .then(() => {
              VersionHistoryCardsPerPage.updateItemNTimes(
                sharedFolio.itemBarcode,
                `${prefix}_shared`,
                updatesCount,
              );
            })
            .then(() => {
              VersionHistoryCardsPerPage.updateItemNTimes(
                localFolio.itemBarcode,
                `${prefix}_local`,
                updatesCount,
              );
              cy.resetTenant();
            });

          VersionHistoryCardsPerPage.createUserAndLogin(testData);
        });

        after('Delete test data', () => {
          VersionHistoryCardsPerPage.resetCardsPerPageInBothTenants();
          VersionHistoryCardsPerPage.deleteMemberHoldingWithItem(sharedFolio);
          VersionHistoryCardsPerPage.deleteMemberHoldingWithItem(localFolio);
          if (sharedFolio.instanceId)
            InventoryInstance.deleteInstanceViaApi(sharedFolio.instanceId);
          if (sharedMarc.instanceId) InventoryInstance.deleteInstanceViaApi(sharedMarc.instanceId);
          cy.setTenant(Affiliations.College);
          if (localFolio.instanceId) InventoryInstance.deleteInstanceViaApi(localFolio.instanceId);
          if (localMarc.instanceId) InventoryInstance.deleteInstanceViaApi(localMarc.instanceId);
          cy.resetTenant();
          if (testData.user) Users.deleteViaApi(testData.user.userId);
        });

        it(
          'C655283 Edit "Cards to display per page on Version history" on "Settings >> Inventory >> Version history" page from Member tenant (consortia) (promin)',
          { tags: ['criticalPathECS', 'promin', 'nonParallel', 'C655283'] },
          () => {
            // Steps 1-2: on Member - change the value from "10" to "25" and save
            VersionHistoryCardsPerPage.switchToMember();
            VersionHistoryCardsPerPage.changeMemberCardsPerPage(cardsPerPage.updated);
            VersionHistoryCardsPerPage.openInventoryInMember();

            // Step 3: Member - shared Instance with source FOLIO: the Central setting applies
            VersionHistoryCardsPerPage.checkFolioInstanceVersionHistory(
              sharedFolio.instanceId,
              cardsPerPage.default,
              versionsCount,
            );
            finishWithRecord(true);

            // Step 4: Member - shared Instance with source MARC (view source): the Central
            // setting applies
            VersionHistoryCardsPerPage.checkMarcInstanceVersionHistory(
              sharedMarc.instanceId,
              cardsPerPage.default,
              versionsCount,
            );
            finishWithRecord(true);

            // Step 5: Member - local Instance with source FOLIO: the Member setting applies
            VersionHistoryCardsPerPage.checkFolioInstanceVersionHistory(
              localFolio.instanceId,
              versionsCount,
              versionsCount,
            );
            finishWithRecord(true);

            // Step 6: Member - local Instance with source MARC (view source)
            VersionHistoryCardsPerPage.checkMarcInstanceVersionHistory(
              localMarc.instanceId,
              versionsCount,
              versionsCount,
            );
            finishWithRecord(true);

            // Step 7: Member - Holdings which belongs to the shared Instance
            VersionHistoryCardsPerPage.checkHoldingsVersionHistoryInMember(
              sharedFolio.instanceId,
              versionsCount,
              versionsCount,
            );
            finishWithRecord(true);

            // Step 8: Member - Holdings which belongs to the local Instance
            VersionHistoryCardsPerPage.checkHoldingsVersionHistoryInMember(
              localFolio.instanceId,
              versionsCount,
              versionsCount,
            );
            finishWithRecord(true);

            // Step 9: Member - Item which belongs to the shared Instance
            VersionHistoryCardsPerPage.checkItemVersionHistoryInMember({
              instanceId: sharedFolio.instanceId,
              locationName: sharedFolio.location.name,
              barcode: sharedFolio.itemBarcode,
              cardsCount: versionsCount,
              totalVersions: versionsCount,
            });
            finishWithRecord(true);

            // Step 10: Member - Item which belongs to the local Instance
            VersionHistoryCardsPerPage.checkItemVersionHistoryInMember({
              instanceId: localFolio.instanceId,
              locationName: localFolio.location.name,
              barcode: localFolio.itemBarcode,
              cardsCount: versionsCount,
              totalVersions: versionsCount,
            });
            finishWithRecord(true);

            // Step 11: switch the active affiliation to Central
            VersionHistoryCardsPerPage.switchToCentralInventory();

            // Step 12: Central - shared Instance with source FOLIO: the Central setting applies
            VersionHistoryCardsPerPage.checkFolioInstanceVersionHistory(
              sharedFolio.instanceId,
              cardsPerPage.default,
              versionsCount,
            );
            finishWithRecord();

            // Step 13: Central - shared Instance with source MARC (view source)
            VersionHistoryCardsPerPage.checkMarcInstanceVersionHistory(
              sharedMarc.instanceId,
              cardsPerPage.default,
              versionsCount,
            );
            finishWithRecord();

            // Step 14: Central - Holdings which belongs to the shared Instance: it is opened in
            // Member, so the Member setting applies
            VersionHistoryCardsPerPage.checkHoldingsVersionHistoryFromCentral(
              sharedFolio.instanceId,
              sharedFolio.holdingId,
              versionsCount,
              versionsCount,
            );
            finishWithRecord();

            // Step 15: Central - Item which belongs to the shared Instance (the Instance is
            // opened again)
            VersionHistoryCardsPerPage.checkItemVersionHistoryFromCentral({
              instanceId: sharedFolio.instanceId,
              holdingId: sharedFolio.holdingId,
              locationName: sharedFolio.location.name,
              barcode: sharedFolio.itemBarcode,
              cardsCount: versionsCount,
              totalVersions: versionsCount,
            });
            finishWithRecord();
          },
        );
      });
    });
  });
});
