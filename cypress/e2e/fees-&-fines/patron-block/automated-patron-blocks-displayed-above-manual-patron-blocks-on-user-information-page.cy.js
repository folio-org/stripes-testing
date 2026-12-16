import { Permissions } from '../../../support/dictionary';
import TopMenu from '../../../support/fragments/topMenu';
import AutomatedAndManualPatronBlocks from '../../../support/fragments/users/automatedAndManualPatronBlocks';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const automatedBlockType = 'Automated (cannot be edited)';
    const testData = AutomatedAndManualPatronBlocks.getTestData('C11025');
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
      'C11025 Verify automated patron blocks display above manual patron blocks on user information page (vega)',
      { tags: ['extendedPath', 'vega', 'C11025', 'nonParallel'] },
      () => {
        const [firstManual, secondManual, thirdManual] = manualMessages;
        const { lostItems, chargedOut } = automatedMessages;

        // Step 1: Open the User Information page of the patron who has two automated and three manual blocks
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.verifyPatronHasBlocksBanner(manualMessages.length + 2);
        // Both automated blocks come first (their order does not matter) and cannot be edited
        UsersCard.verifyPatronBlockType(1, automatedBlockType);
        UsersCard.verifyPatronBlockType(2, automatedBlockType);
        UsersCard.verifyPatronBlockDescriptionOneOf(1, [lostItems, chargedOut]);
        UsersCard.verifyPatronBlockDescriptionOneOf(2, [lostItems, chargedOut]);
        // The manual blocks follow, the newest one first
        UsersCard.verifyPatronBlockDescription(3, thirdManual);
        UsersCard.verifyPatronBlockDescription(4, secondManual);
        UsersCard.verifyPatronBlockDescription(5, firstManual);
      },
    );
  });
});
