import uuid from 'uuid';
import { ITEM_STATUS_NAMES } from '../../../support/constants';
import Permissions from '../../../support/dictionary/permissions';
import InventoryHoldings from '../../../support/fragments/inventory/holdings/inventoryHoldings';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventoryItems from '../../../support/fragments/inventory/item/inventoryItems';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Item', () => {
    const randomPostfix = getRandomPostfix();
    const instanceTitle = `AT_C409424_FolioInstance_${randomPostfix}`;
    // The case asks for 300+ items; the pagination needs only the second page: 2 pages (200 + 1)
    const pageSize = 200;
    const itemsCount = pageSize + 1;
    const testData = {};

    before('Create user and test data', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C409424_');

      cy.getInstanceTypes({ limit: 1, query: 'source<>local' }).then((instanceTypes) => {
        cy.getLocations({ limit: 1, query: 'isActive=true' }).then((location) => {
          testData.locationName = location.name;

          // The instance with 1 holdings; the items are created in one request below
          InventoryInstances.createFolioInstanceViaApi({
            instance: { instanceTypeId: instanceTypes[0].id, title: instanceTitle },
            holdings: [{ permanentLocationId: location.id }],
          }).then((createdInstance) => {
            testData.instanceId = createdInstance.instanceId;
            testData.holdingsId = createdInstance.holdingIds[0].id;
          });
        });
      });

      cy.getLoanTypes({ limit: 1, query: 'name<>"AT_*"' }).then((loanTypes) => {
        cy.getMaterialTypes({ limit: 1, query: 'source<>local' }).then((materialType) => {
          cy.then(() => {
            const items = Array.from({ length: itemsCount }, () => ({
              id: uuid(),
              holdingsRecordId: testData.holdingsId,
              status: { name: ITEM_STATUS_NAMES.AVAILABLE },
              materialTypeId: materialType.id,
              permanentLoanTypeId: loanTypes[0].id,
            }));

            // The request is synchronous: all the items are saved or none is
            cy.batchCreateItemsViaApi(items).then(({ status }) => {
              expect(status, 'status of the items creation').to.equal(201);
            });
          });
        });
      });

      // The instance is found by the search index and the items are counted by the same request
      // as in the accordion: wait until both are ready, otherwise the UI shows a partial state
      cy.then(() => {
        cy.recurse(
          () => cy.getInstances({ query: `id=="${testData.instanceId}"` }),
          (instances) => instances.length === 1,
          { limit: 18, delay: 5000, timeout: 90_000 },
        );
        cy.recurse(
          () => InventoryItems.getItemsInHoldingsViaApi(testData.holdingsId, { limit: itemsCount }),
          (items) => items.length === itemsCount,
          { limit: 18, delay: 5000, timeout: 90_000 },
        );
      });

      cy.createTempUser([Permissions.inventoryAll.gui]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
      });
    });

    after('Delete user and test data', () => {
      cy.getAdminToken(false);
      // One request for all the items, then the holdings and the instance
      cy.deleteItemsByHoldingsIdViaApi(testData.holdingsId);
      if (testData.holdingsId) InventoryHoldings.deleteHoldingRecordViaApi(testData.holdingsId);
      if (testData.instanceId) InventoryInstance.deleteInstanceViaApi(testData.instanceId);
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      // The title of the case; the data is the minimum for two pages (see itemsCount)
      'C409424 Verify the pagination section in Holdings accordion with 300+ items (promin)',
      { tags: ['extendedPath', 'promin', 'C409424'] },
      () => {
        // Precondition: the details of the instance are opened
        InventoryInstances.searchByTitle(instanceTitle);
        InventoryInstances.selectInstanceById(testData.instanceId);
        InventoryInstance.waitLoading();

        // Step 1: the number of items in the header of the closed "Holdings" accordion, then the
        // accordion is expanded - the items are listed
        InventoryInstance.verifyNumberOfItemsInHoldingByName(testData.locationName, itemsCount);
        InventoryInstance.openHoldingsAccordion(testData.locationName);
        InventoryInstance.verifyItemsListInHoldingsShown(testData.holdingsId);

        // Step 2: the bottom of the list - "Previous" is inactive, "Next" is active, the range
        // is 1 - 200
        InventoryInstance.verifyItemsListPagination(testData.holdingsId, {
          range: `1 - ${pageSize}`,
          isPreviousEnabled: false,
          isNextEnabled: true,
        });

        // Step 3: "Next" - "Previous" is active, "Next" is inactive, the range is 201 - 201
        InventoryInstance.clickNextInItemsList(testData.holdingsId);
        InventoryInstance.verifyItemsListPagination(testData.holdingsId, {
          range: `${pageSize + 1} - ${itemsCount}`,
          isPreviousEnabled: true,
          isNextEnabled: false,
        });

        // Step 4: the accordion is closed - the number of items in its header is the same
        InventoryInstance.openHoldingsAccordion(testData.locationName);
        InventoryInstance.verifyNumberOfItemsInHoldingByName(testData.locationName, itemsCount);
      },
    );
  });
});
