import { Permissions } from '../../../support/dictionary';
import HoldingsRecordView from '../../../support/fragments/inventory/holdingsRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Optimistic locking', () => {
    const randomPostfix = getRandomPostfix();
    const testData = {
      instanceTitle: `AT_C490920_FolioInstance_${randomPostfix}`,
      tagByA: `at_c490920_tag_a_${randomPostfix}`,
      tagByB: `at_c490920_tag_b_${randomPostfix}`,
      tagIds: [],
    };
    let user;

    before('Create test data', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C490920_');

      cy.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
        cy.getLocations({
          limit: 1,
          query: '(isActive=true and name<>"AT_*" and name<>"*auto*")',
        }).then((location) => {
          InventoryInstances.createFolioInstanceViaApi({
            instance: {
              instanceTypeId: instanceTypes[0].id,
              title: testData.instanceTitle,
            },
            holdings: [{ permanentLocationId: location.id }],
          }).then((instanceIds) => {
            testData.instanceId = instanceIds.instanceId;
            testData.holdingId = instanceIds.holdingIds[0].id;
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
      InventoryInstances.deleteInstanceAndHoldingRecordAndAllItemsViaApi(testData.instanceId);
      testData.tagIds.forEach((tagId) => cy.deleteTagApi(tagId, true));
    });

    it(
      'C490920 Assigning tags to the same Holdings record by two users (promin)',
      { tags: ['extendedPath', 'promin', 'C490920'] },
      () => {
        cy.login(user.username, user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
        InventoryInstances.searchByTitle(testData.instanceId);
        InventoryInstances.selectInstanceById(testData.instanceId);
        InventoryInstance.waitLoading();
        InventoryInstance.openHoldingView();
        HoldingsRecordView.waitLoading();

        // Step 1: User A opens the Tags accordion of the Holdings record
        // (User A is replaced by an API update performed in Step 3)
        // Step 2: User B expands the Tags accordion of the same Holdings record
        HoldingsRecordView.toggleTagsAccordion();

        // Step 3: User A assigns a tag to the Holdings record (done via API, record _version increases)
        cy.getAdminToken(false);
        cy.getHoldings({ query: `id=="${testData.holdingId}"` }).then((holdings) => {
          cy.updateHoldingRecord(testData.holdingId, {
            ...holdings[0],
            tags: { tagList: [testData.tagByA] },
          });
        });
        cy.getToken(user.username, user.password);

        // Step 4: User B tries to assign another tag; the error toast appears (the stale chip stays in
        // the field until reload, so the tag absence is verified in Step 5)
        HoldingsRecordView.addTag(testData.tagByB);
        InteractorsTools.checkCalloutContainsMessage('not the most recent version', 'error');

        // Step 5: User B reloads the page; the tag of User A is shown, the tag of User B is not
        cy.reload();
        HoldingsRecordView.waitLoading();
        HoldingsRecordView.toggleTagsAccordion();
        HoldingsRecordView.checkTagSelectedInDropdown(testData.tagByA);
        HoldingsRecordView.checkTagSelectedInDropdown(testData.tagByB, false);

        // Step 6: User A's view: the record holds only the tag of User A
        cy.getAdminToken(false);
        cy.getHoldings({ query: `id=="${testData.holdingId}"` }).then((holdings) => {
          expect(holdings[0].tags.tagList).to.deep.equal([testData.tagByA]);
        });
      },
    );
  });
});
