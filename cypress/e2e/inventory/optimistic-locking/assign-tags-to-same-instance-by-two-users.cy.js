import { Permissions } from '../../../support/dictionary';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import TagsPane from '../../../support/fragments/tagsPane';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Optimistic locking', () => {
    const randomPostfix = getRandomPostfix();
    const testData = {
      instanceTitle: `AT_C399074_FolioInstance_${randomPostfix}`,
      tagByA: `at_c399074_tag_a_${randomPostfix}`,
      tagByB: `at_c399074_tag_b_${randomPostfix}`,
      tagIds: [],
    };
    let user;

    before('Create test data', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C399074_');

      cy.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
        InventoryInstances.createFolioInstanceViaApi({
          instance: {
            instanceTypeId: instanceTypes[0].id,
            title: testData.instanceTitle,
          },
        }).then((instanceIds) => {
          testData.instanceId = instanceIds.instanceId;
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
      InventoryInstance.deleteInstanceViaApi(testData.instanceId);
      testData.tagIds.forEach((tagId) => cy.deleteTagApi(tagId, true));
    });

    it(
      'C399074 Assigning tags to the same Instance record by two users (promin)',
      { tags: ['extendedPath', 'promin', 'C399074'] },
      () => {
        cy.login(user.username, user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
        InventoryInstances.searchByTitle(testData.instanceId);
        InventoryInstances.selectInstanceById(testData.instanceId);
        InventoryInstance.waitLoading();

        // Step 1: User A opens the Tags pane of the Instance record
        // (User A is replaced by an API update performed in Step 3)
        // Step 2: User B opens the Tags pane of the same Instance record
        InventoryInstance.openTagsPane();

        // Step 3: User A assigns a tag to the Instance record (done via API, record _version increases)
        cy.getAdminToken(false);
        cy.getInstanceById(testData.instanceId).then((instance) => {
          cy.updateInstance({ ...instance, tags: { tagList: [testData.tagByA] } });
        });
        cy.getToken(user.username, user.password);

        // Step 4: User B tries to assign another tag; the error toast appears (the stale chip stays in
        // the field until reload, so the tag absence is verified in Step 5)
        TagsPane.selectExistingTag(testData.tagByB);
        InteractorsTools.checkCalloutContainsMessage('not the most recent version', 'error');

        // Step 5: User B reloads the page; the tag of User A is shown, the tag of User B is not
        cy.reload();
        InventoryInstance.waitLoading();
        InventoryInstance.openTagsPane();
        InventoryInstance.checkTagSelectedInDropdown(testData.tagByA);
        InventoryInstance.checkTagSelectedInDropdown(testData.tagByB, false);

        // Step 6: User A's view: the record holds only the tag of User A
        cy.getAdminToken(false);
        cy.getInstanceById(testData.instanceId).then((instance) => {
          expect(instance.tags.tagList).to.deep.equal([testData.tagByA]);
        });
      },
    );
  });
});
