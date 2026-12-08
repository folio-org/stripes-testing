import Permissions from '../../support/dictionary/permissions';
import { Lists } from '../../support/fragments/lists/lists';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';

describe('Lists', () => {
  describe('Filter lists', () => {
    let userData;

    before('Create test data', () => {
      cy.createTempUser([
        Permissions.listsAll.gui,
        Permissions.uiOrdersCreate.gui,
        Permissions.uiOrganizationsViewEditCreate.gui,
        Permissions.inventoryAll.gui,
      ]).then((userProperties) => {
        userData = userProperties;
      });
    });

    beforeEach(() => {
      cy.login(userData.username, userData.password, {
        path: TopMenu.listsPath,
        waiter: Lists.waitLoading,
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(userData.userId);
    });

    it(
      'C411808 Verify the Search & filter pane structure (athena)',
      { tags: ['criticalPath', 'athena', 'C411808'] },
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

        // Step 2: Hover on the left hand arrow displays text "Collapse Search & filter pane"
        Lists.verifyCollapseFilterPaneTooltip();

        // Step 3: Click on the left hand arrow - collapse the pane
        Lists.collapseFilterPane();

        // Step 4: Hover on the right hand arrow displays text "Expand Search & filter pane"
        Lists.verifyExpandFilterPaneTooltip();

        // Step 5: Click on the right hand arrow - expand the pane
        Lists.expandFilterPane();
      },
    );
  });
});
