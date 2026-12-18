import { ITEM_STATUS_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import ItemRecordView from '../../../support/fragments/inventory/item/itemRecordView';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Optimistic locking', () => {
    const randomPostfix = getRandomPostfix();
    const testData = {
      instanceTitle: `AT_C490924_FolioInstance_${randomPostfix}`,
      barcode: `AT_C490924_ItemBarcode_${randomPostfix}`,
      tagByA: `at_c490924_tag_a_${randomPostfix}`,
      tagByB: `at_c490924_tag_b_${randomPostfix}`,
      tagIds: [],
    };
    let user;

    before('Create test data', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C490924_');

      cy.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
        cy.getLocations({
          limit: 1,
          query: '(isActive=true and name<>"AT_*" and name<>"*auto*")',
        }).then((location) => {
          cy.getLoanTypes({ limit: 1, query: 'name<>"AT_*"' }).then((loanTypes) => {
            cy.getMaterialTypes({ limit: 1, query: 'source=folio' }).then((materialType) => {
              InventoryInstances.createFolioInstanceViaApi({
                instance: {
                  instanceTypeId: instanceTypes[0].id,
                  title: testData.instanceTitle,
                },
                holdings: [{ permanentLocationId: location.id }],
                items: [
                  {
                    barcode: testData.barcode,
                    status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                    permanentLoanType: { id: loanTypes[0].id },
                    materialType: { id: materialType.id },
                  },
                ],
              }).then((instanceIds) => {
                testData.instanceId = instanceIds.instanceId;
                testData.itemId = instanceIds.holdingIds[0].itemIds[0];
                testData.locationName = location.name;
              });
            });
          });
        });
      });

      [testData.tagByA, testData.tagByB].forEach((label) => {
        cy.createTagApi({ label, description: label }).then((tagId) => {
          testData.tagIds.push(tagId);
        });
      });

      cy.createTempUser([Permissions.inventoryAll.gui, Permissions.uiTagsPermissionAll.gui]).then(
        (userProperties) => {
          user = userProperties;
        },
      );
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(user.userId);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
      testData.tagIds.forEach((tagId) => cy.deleteTagApi(tagId, true));
    });

    it(
      'C490924 Assigning tags to the same Item record by two users (promin)',
      { tags: ['extendedPath', 'promin', 'C490924'] },
      () => {
        cy.login(user.username, user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
        InventoryInstances.searchByTitle(testData.instanceId);
        InventoryInstances.selectInstanceById(testData.instanceId);
        InventoryInstance.waitLoading();
        InventoryInstance.openHoldings(testData.locationName);
        InventoryInstance.openItemByBarcode(testData.barcode);
        ItemRecordView.waitLoading();

        // Step 1: User A opens the Tags accordion of the Item record
        // (User A is replaced by an API update performed in Step 3)
        // Step 2: User B expands the Tags accordion of the same Item record
        ItemRecordView.toggleTagsAccordion();

        // Step 3: User A assigns a tag to the Item record (done via API, record _version increases)
        cy.getAdminToken(false);
        cy.getItems({ query: `id=="${testData.itemId}"` }).then((item) => {
          cy.updateItemViaApi({ ...item, tags: { tagList: [testData.tagByA] } });
        });
        cy.getToken(user.username, user.password);

        // Step 4: User B tries to assign another tag; the save is rejected (409). The stale chip stays
        // in the field until reload, so the tag absence is verified in Step 5
        ItemRecordView.addTag(testData.tagByB);
        // TODO: UIIN-3740 - no error toast is shown for Item; restore the check when it is fixed:
        // InteractorsTools.checkCalloutContainsMessage('not the most recent version', 'error');

        // Step 5: User B reloads the page; the tag of User A is shown, the tag of User B is not
        cy.reload();
        ItemRecordView.waitLoading();
        ItemRecordView.expandTagsAccordionIfCollapsed();
        ItemRecordView.checkTagSelectedInDropdown(testData.tagByA);
        ItemRecordView.checkTagSelectedInDropdown(testData.tagByB, false);

        // Step 6: User A's view: the record holds only the tag of User A
        cy.getAdminToken(false);
        cy.getItems({ query: `id=="${testData.itemId}"` }).then((item) => {
          expect(item.tags.tagList).to.deep.equal([testData.tagByA]);
        });
      },
    );
  });
});
