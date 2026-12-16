import { Permissions } from '../../../support/dictionary';
import CheckOutActions from '../../../support/fragments/check-out-actions/check-out-actions';
import Checkout from '../../../support/fragments/checkout/checkout';
import Modals from '../../../support/fragments/modals';
import TopMenu from '../../../support/fragments/topMenu';
import AutomatedAndManualPatronBlocks from '../../../support/fragments/users/automatedAndManualPatronBlocks';
import UsersCard from '../../../support/fragments/users/usersCard';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const blockModalTitle = 'Patron blocked from borrowing';
    const testData = AutomatedAndManualPatronBlocks.getTestData('C11022');
    const { automatedMessages, manualMessages } = testData;

    before('Create test data', () => {
      cy.getAdminToken();
      AutomatedAndManualPatronBlocks.createViaApi(testData, {
        staffPermissions: [
          Permissions.checkoutAll.gui,
          Permissions.uiUsersView.gui,
          Permissions.uiUsersPatronBlocks.gui,
        ],
      });
      cy.then(() => {
        cy.login(testData.staffUser.username, testData.staffUser.password, {
          path: TopMenu.checkOutPath,
          waiter: Checkout.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      AutomatedAndManualPatronBlocks.deleteViaApi(testData);
    });

    it(
      'C11022 Verify automated patron blocks display above manual patron blocks on checkout modal (vega)',
      { tags: ['extendedPath', 'vega', 'C11022', 'nonParallel'] },
      () => {
        const [firstManual, secondManual, thirdManual] = manualMessages;
        const { lostItems, chargedOut } = automatedMessages;

        // Step 1: Open Check out and scan the barcode of the patron who has two automated and three manual blocks
        CheckOutActions.checkOutUser(testData.patron.barcode);
        // Both automated blocks come first (their order does not matter), then only the newest manual block
        Modals.verifyModalMessageOrder(
          blockModalTitle,
          [[lostItems, chargedOut], [thirdManual]],
          [secondManual, firstManual],
        );

        // Step 2: Click "View block details" - all the blocks are listed on the patron's page
        Checkout.viewBlockDetails();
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
