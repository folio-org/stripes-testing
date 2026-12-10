import Permissions from '../../support/dictionary/permissions';
import { Lists } from '../../support/fragments/lists/lists';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import { getTestEntityValue } from '../../support/utils/stringTools';

describe('Lists', () => {
  describe('Filter lists', () => {
    let userData;

    const testList = {
      name: `C411807-${getTestEntityValue('list')}`,
      description: `C411807-${getTestEntityValue('desc')}`,
      recordType: 'Users',
      fqlQuery: '',
      isActive: true,
      isPrivate: false,
    };

    const inactiveTestList = {
      name: `C411807-${getTestEntityValue('inactive-list')}`,
      description: `C411807-${getTestEntityValue('inactive-desc')}`,
      recordType: 'Users',
      fqlQuery: '',
      isActive: false,
      isPrivate: false,
    };

    before('Create test data', () => {
      cy.getAdminToken();
      cy.createTempUser([
        Permissions.listsAll.gui,
        Permissions.uiOrdersCreate.gui,
        Permissions.uiOrganizationsViewEditCreate.gui,
        Permissions.inventoryAll.gui,
      ]).then((userProperties) => {
        userData = userProperties;

        cy.getUserToken(userData.username, userData.password).then(() => {
          Lists.createViaApi(testList);
          Lists.createViaApi(inactiveTestList);
        });
      });
    });

    beforeEach(() => {
      cy.login(userData.username, userData.password, {
        path: TopMenu.listsPath,
        waiter: Lists.waitLoading,
      });
    });

    after('Delete test data', () => {
      cy.getUserToken(userData.username, userData.password);
      Lists.deleteListByNameViaApi(testList.name);
      Lists.deleteListByNameViaApi(inactiveTestList.name);
      cy.getAdminToken();
      Users.deleteViaApi(userData.userId);
    });

    it(
      'C411807 Verify that after clicking on "Reset all" button, all filters reset (athena)',
      { tags: ['extendedPath', 'athena', 'C411807'] },
      () => {
        // Step 1: Check the left pane
        // Verify search field is present, "Search" and "Reset all" buttons are disabled
        Lists.verifySearchFieldDisplayed();
        Lists.verifySearchButtonDisabled();
        Lists.verifyResetAllButtonDisabled();

        // Verify "Status" accordion is expanded. By default "Active" checkbox is selected
        Lists.verifyAccordionExpandedInFilter('Status');
        Lists.verifyCheckboxChecked('Active');
        Lists.verifyCheckboxUnchecked('Inactive');

        // Verify "Visibility" accordion is expanded
        Lists.verifyAccordionExpandedInFilter('Visibility');
        Lists.verifyCheckboxUnchecked('Shared');
        Lists.verifyCheckboxUnchecked('Private');

        // Verify "Source" accordion is expanded
        Lists.verifyAccordionExpandedInFilter('Source');
        Lists.verifyCheckboxUnchecked('System');
        Lists.verifyCheckboxUnchecked('User generated');

        // Verify "Created by" and "Updated by" accordions are collapsed
        Lists.verifyAccordionCollapsedInFilter('Created by');
        Lists.verifyAccordionCollapsedInFilter('Updated by');

        // Verify "Record types" accordion is expanded
        Lists.verifyAccordionExpandedInFilter('Record types');

        // Step 2: Uncheck the "Active" status, verify "Reset all" button becomes active
        Lists.verifyClearFilterButton('Status');
        Lists.clickOnCheckbox('Active');
        Lists.verifyCheckboxUnchecked('Active');
        Lists.verifyResetAllButtonEnabled();
        Lists.verifyClearFilterButtonAbsent('Status');

        // Step 3: Click on "Reset all" button, verify "Active" status is checked, "x" is displayed next to the "Status"
        Lists.resetAllFilters();
        Lists.verifyResetAllButtonDisabled();
        Lists.verifyStatusAccordionDefaultContent();

        // Step 4: Select option on each filter, verify "x" button appears next to each filter, "Reset all" button becomes active
        // Check the "Inactive" status
        Lists.clickOnCheckbox('Inactive');
        Lists.verifyCheckboxChecked('Inactive');
        Lists.verifyClearFilterButton('Status');
        Lists.verifyResetAllButtonEnabled();
        Lists.verifyListsFilteredByStatus(['Active', 'Inactive']);

        // Check "Shared" visibility
        Lists.verifyClearFilterButtonAbsent('Visibility');
        Lists.clickOnCheckbox('Shared');
        Lists.verifyCheckboxChecked('Shared');
        Lists.verifyClearFilterButton('Visibility');
        Lists.verifyResetAllButtonEnabled();
        Lists.verifyListsFilteredByVisibility(['Shared']);

        // Check "User generated" source
        Lists.verifyClearFilterButtonAbsent('Source');
        Lists.clickOnCheckbox('User generated');
        Lists.verifyCheckboxChecked('User generated');
        Lists.verifyClearFilterButton('Source');
        Lists.verifyResetAllButtonEnabled();
        Lists.verifyListsFilteredBySource(['User generated']);

        // Select any user under "Created by"
        Lists.verifyClearFilterButtonAbsent('Created by');
        Lists.selectCreatedByFilter(userData.username);
        Lists.verifyClearFilterButton('Created by');
        Lists.verifyResetAllButtonEnabled();
        Lists.verifyListsFilteredByUser(userData.username);

        // Select any user under "Updated by"
        Lists.verifyClearFilterButtonAbsent('Updated by');
        Lists.selectUpdatedByFilter(userData.username);
        Lists.verifyClearFilterButton('Updated by');
        Lists.verifyResetAllButtonEnabled();

        // Select "Users" record type
        Lists.verifyClearFilterButtonAbsent('Record types');
        Lists.selectRecordTypeFilter([Lists.recordTypes.users]);
        Lists.verifyRecordTypeSelectedinFilter([Lists.recordTypes.users]);
        Lists.verifyClearFilterButton('Record types');
        Lists.verifyResetAllButtonEnabled();
        Lists.verifyListsFilteredByRecordType(Lists.recordTypes.users);

        // Step 5: Click on "Reset all" button
        // Verify "Reset all" becomes inactive
        Lists.resetAllFilters();
        Lists.verifyResetAllButtonDisabled();

        // Verify all filters are reset to default
        Lists.verifyStatusAccordionDefaultContent();
        Lists.verifyVisibilityAccordionDefaultContent();
        Lists.verifySourceAccordionDefaultContent();
        Lists.verifyUserFilterAccordionDefaultContent('Created by');
        Lists.verifyUserFilterAccordionDefaultContent('Updated by');
        Lists.verifyRecordTypesAccordionDefaultContent();

        // "Created by" and "Updated by" accordions are collapsed
        Lists.verifyAccordionCollapsedInFilter('Created by');
        Lists.verifyAccordionCollapsedInFilter('Updated by');
      },
    );
  });
});
