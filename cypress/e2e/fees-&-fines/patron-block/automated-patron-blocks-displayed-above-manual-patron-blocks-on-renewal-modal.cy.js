import { Permissions } from '../../../support/dictionary';
import RenewalActions from '../../../support/fragments/loans/renewals';
import Modals from '../../../support/fragments/modals';
import TopMenu from '../../../support/fragments/topMenu';
import AutomatedAndManualPatronBlocks from '../../../support/fragments/users/automatedAndManualPatronBlocks';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const blockModalTitle = 'Patron blocked from renewing';
    const testData = AutomatedAndManualPatronBlocks.getTestData('C11023');
    const { automatedMessages, manualMessages } = testData;

    before('Create test data', () => {
      cy.getAdminToken();
      AutomatedAndManualPatronBlocks.createViaApi(testData, {
        staffPermissions: [
          Permissions.checkoutAll.gui,
          Permissions.uiUsersView.gui,
          Permissions.uiUsersViewLoans.gui,
          Permissions.loansRenew.gui,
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
      'C11023 Verify automated patron blocks display above manual patron blocks on renewal modal (vega)',
      { tags: ['extendedPath', 'vega', 'C11023', 'nonParallel'] },
      () => {
        const [firstManual, secondManual, thirdManual] = manualMessages;
        const { lostItems, chargedOut } = automatedMessages;

        // Step 1: Open the current loans of the patron who has two automated and three manual blocks and try to renew them
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.viewCurrentLoans();
        RenewalActions.renewAllLoans();
        // Both automated blocks come first (their order does not matter), then only the newest manual block
        Modals.verifyModalMessageOrder(
          blockModalTitle,
          [[lostItems, chargedOut], [thirdManual]],
          [secondManual, firstManual],
        );

        // Step 2: Click "View block details" - all the blocks are listed on the patron's page
        RenewalActions.viewBlockDetails();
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
