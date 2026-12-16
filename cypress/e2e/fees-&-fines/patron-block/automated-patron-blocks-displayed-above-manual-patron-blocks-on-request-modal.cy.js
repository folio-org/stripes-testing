import { Permissions } from '../../../support/dictionary';
import Modals from '../../../support/fragments/modals';
import NewRequest from '../../../support/fragments/requests/newRequest';
import TopMenu from '../../../support/fragments/topMenu';
import AutomatedAndManualPatronBlocks from '../../../support/fragments/users/automatedAndManualPatronBlocks';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const blockModalTitle = 'Patron blocked from requesting';
    const testData = AutomatedAndManualPatronBlocks.getTestData('C11024');
    const { automatedMessages, manualMessages } = testData;

    before('Create test data', () => {
      cy.getAdminToken();
      AutomatedAndManualPatronBlocks.createViaApi(testData, {
        staffPermissions: [
          Permissions.checkoutAll.gui,
          Permissions.uiUsersView.gui,
          Permissions.usersViewRequests.gui,
          Permissions.uiRequestsAll.gui,
          Permissions.uiUsersPatronBlocks.gui,
        ],
      });
      cy.then(() => {
        cy.login(testData.staffUser.username, testData.staffUser.password, {
          path: TopMenu.usersPath,
          waiter: UsersSearchPane.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      AutomatedAndManualPatronBlocks.deleteViaApi(testData);
    });

    it(
      'C11024 Verify automated patron blocks display above manual patron blocks on request modal (vega)',
      { tags: ['extendedPath', 'vega', 'C11024', 'nonParallel'] },
      () => {
        const [firstManual, secondManual, thirdManual] = manualMessages;
        const { lostItems, chargedOut } = automatedMessages;

        // Step 1: Open the patron's page and start creating a new request for the patron who has two automated and three manual blocks
        UsersSearchPane.searchByKeywords(testData.patron.username);
        UsersCard.expandRequestSection();
        UsersCard.createNewRequest();
        // Both automated blocks come first (their order does not matter), then only the newest manual block
        Modals.verifyModalMessageOrder(
          blockModalTitle,
          [[lostItems, chargedOut], [thirdManual]],
          [secondManual, firstManual],
        );

        // Step 2: Click "View block details" - all the blocks are listed on the patron's page
        NewRequest.viewBlockDetails();
        UsersCard.verifyPatronBlockType(1, 'Automated (cannot be edited)');
        UsersCard.verifyPatronBlockType(2, 'Automated (cannot be edited)');
        UsersCard.verifyPatronBlockDescriptionOneOf(1, [lostItems, chargedOut]);
        UsersCard.verifyPatronBlockDescriptionOneOf(2, [lostItems, chargedOut]);
        UsersCard.verifyPatronBlockDescription(3, thirdManual);
        UsersCard.verifyPatronBlockDescription(4, secondManual);
        UsersCard.verifyPatronBlockDescription(5, firstManual);
      },
    );
  });
});
