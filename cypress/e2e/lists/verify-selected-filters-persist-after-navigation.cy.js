import Permissions from '../../support/dictionary/permissions';
import { APPLICATION_NAMES } from '../../support/constants';
import { Lists } from '../../support/fragments/lists/lists';
import TopMenu from '../../support/fragments/topMenu';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import BulkEditSearchPane from '../../support/fragments/bulk-edit/bulk-edit-search-pane';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Lists', () => {
  describe('Lists landing page', () => {
    let userData;
    let userFullName;
    const listName = `AT_C506687_List_${getRandomPostfix()}`;

    before('Create test data', () => {
      cy.createTempUser([
        Permissions.listsAll.gui,
        Permissions.bulkEditView.gui,
        Permissions.uiOrdersCreate.gui,
        Permissions.inventoryAll.gui,
        Permissions.uiOrganizationsViewEditCreate.gui,
        Permissions.uiUsersViewLoans.gui,
      ]).then((userProperties) => {
        userData = userProperties;
        userFullName = `${userData.personal.lastName}, ${userData.personal.firstName}`;

        cy.getUserToken(userData.username, userData.password);
        Lists.createViaApi({
          name: listName,
          description: 'Test list for C506687',
          recordType: 'Users',
          fqlQuery: '',
          isActive: true,
          isPrivate: false,
        });

        cy.login(userData.username, userData.password, {
          path: TopMenu.listsPath,
          waiter: Lists.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getUserToken(userData.username, userData.password);
      Lists.deleteListByNameViaApi(listName);
      cy.getAdminToken(false);
      Users.deleteViaApi(userData.userId);
    });

    it(
      'C506687 Verify that the previously selected filters are still selected when we navigate to the other apps/lists details page and come back to the "Lists" (athena)',
      { tags: ['criticalPath', 'athena', 'C506687'] },
      () => {
        // Step 1: Select filters
        Lists.verifyCheckboxChecked('Active');
        Lists.clickOnCheckbox('Shared');
        Lists.clickOnCheckbox('User generated');
        Lists.selectCreatedByFilter(userData.username);
        Lists.selectUpdatedByFilter(userData.username);
        Lists.selectRecordTypeFilter(Lists.recordTypes.users);

        // Verify the fields are populated with appropriate values
        Lists.verifyCheckboxChecked('Active');
        Lists.verifyCheckboxChecked('Shared');
        Lists.verifyCheckboxChecked('User generated');
        Lists.verifyUserSelectedinFilter('Created by', userFullName);
        Lists.verifyUserSelectedinFilter('Updated by', userFullName);
        Lists.verifyRecordTypeSelectedinFilter([Lists.recordTypes.users]);

        // Verify according lists are displayed in the main pane
        Lists.verifyListsFilteredByStatus(['Active']);
        Lists.verifyListsFilteredByVisibility(['Shared']);
        Lists.verifyListsFilteredBySource(['User generated']);
        Lists.verifyListsFilteredByUser([userData.username]);
        Lists.verifyListsFilteredByRecordType(Lists.recordTypes.users);

        // Step 2: Navigate to Bulk edit app
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.BULK_EDIT);
        BulkEditSearchPane.waitLoading();

        // Step 3: Navigate back to Lists app from app dropdown
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.LISTS);
        Lists.waitLoading();

        // Verify previously selected filters are still selected
        Lists.verifyCheckboxChecked('Active');
        Lists.verifyCheckboxChecked('Shared');
        Lists.verifyCheckboxChecked('User generated');
        Lists.verifyUserSelectedinFilter('Created by', userFullName);
        Lists.verifyUserSelectedinFilter('Updated by', userFullName);
        Lists.verifyRecordTypeSelectedinFilter([Lists.recordTypes.users]);

        // Step 4: Click on the created list
        Lists.openList(listName);

        // Step 5: Click on the X button to close list details
        Lists.closeListDetailsPane();

        // Verify previously selected filters are still selected
        Lists.verifyCheckboxChecked('Active');
        Lists.verifyCheckboxChecked('Shared');
        Lists.verifyCheckboxChecked('User generated');
        Lists.verifyUserSelectedinFilter('Created by', userFullName);
        Lists.verifyUserSelectedinFilter('Updated by', userFullName);
        Lists.verifyRecordTypeSelectedinFilter([Lists.recordTypes.users]);

        // Verify "Created by" and "Updated by" accordions are expanded
        Lists.verifyAccordionExpandedInFilter('Created by');
        Lists.verifyAccordionExpandedInFilter('Updated by');
      },
    );
  });
});
