import Permissions from '../../../support/dictionary/permissions';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
import BrowseContributors from '../../../support/fragments/inventory/search/browseContributors';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';
import { INSTANCE_SOURCE_NAMES } from '../../../support/constants';

describe('Inventory', () => {
  describe('Contributors Browse', () => {
    const randomPostfix = getRandomPostfix();
    // The boundary queries land on the first/last page of the contributors of the environment.
    // "!" is the lowest printable character; the highest code point sorts after any contributor
    // name, including Greek, Cyrillic, Hebrew, Arabic and CJK ones (unlike a run of "z")
    const firstPageQuery = '!';
    const lastPageQuery = '\u{10FFFF}';
    const instanceTitle = `AT_C353643_Instance_${randomPostfix}`;
    // Our own contributor, so the list is never empty
    const contributorName = `AT_C353643_Contributor_${randomPostfix}`;
    const testData = {};

    before('Create user and test data', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C353643_');

      cy.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
        testData.instanceTypeId = instanceTypes[0].id;
      });
      BrowseContributors.getContributorNameTypes()
        .then((contributorNameTypes) => {
          testData.contributorNameType = contributorNameTypes[0];
        })
        .then(() => {
          BrowseContributors.createInstanceWithContributorViaApi({
            source: INSTANCE_SOURCE_NAMES.FOLIO,
            title: instanceTitle,
            instanceTypeId: testData.instanceTypeId,
            contributors: [
              {
                name: contributorName,
                contributorNameTypeId: testData.contributorNameType.id,
                contributorNameType: testData.contributorNameType.name,
                contributorTypeText: testData.contributorNameType.name,
                primary: false,
              },
            ],
          });
          BrowseContributors.waitForContributorToAppear(contributorName);
        });

      cy.createTempUser([Permissions.uiInventoryViewInstances.gui]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
      });
    });

    after('Delete user and test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(testData.user.userId);
      InventoryInstances.deleteFullInstancesByTitleViaApi(instanceTitle);
    });

    it(
      'C353643 Verify that "Previous"/"Next" buttons disabled at the first/last page of contributors list (promin)',
      { tags: ['extendedPath', 'promin', 'C353643'] },
      () => {
        // Step 1: "Browse" toggle - the "Browse inventory" pane is displayed
        InventorySearchAndFilter.switchToBrowseTab();
        InventorySearchAndFilter.validateBrowseToggleIsSelected();

        // Step 2: select the "Contributors" browse option - the "Name type" accordion is shown
        BrowseContributors.selectContributorsOption();

        // Steps 3-4: a query from the first page of the list - the first page is displayed with
        // "Previous" and "Next" buttons
        InventorySearchAndFilter.browseSearch(firstPageQuery);
        BrowseContributors.checkSearchResultsTable();

        // Step 5: "Previous" is disabled ("Next" depends on how many pages the environment has)
        BrowseContributors.verifyPreviousButtonDisabled(true);

        // Steps 6-7: a query from the last page of the list - the last page is displayed
        InventorySearchAndFilter.browseSearch(lastPageQuery);
        BrowseContributors.checkSearchResultsTable();

        // Step 8: "Next" is disabled ("Previous" depends on how many pages the environment has)
        BrowseContributors.verifyNextButtonDisabled(true);
      },
    );
  });
});
