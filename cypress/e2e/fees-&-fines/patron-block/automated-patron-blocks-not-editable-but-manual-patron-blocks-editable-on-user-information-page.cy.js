import { Permissions } from '../../../support/dictionary';
import TopMenu from '../../../support/fragments/topMenu';
import AutomatedAndManualPatronBlocks from '../../../support/fragments/users/automatedAndManualPatronBlocks';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const automatedBlockType = 'Automated (cannot be edited)';
    const testData = AutomatedAndManualPatronBlocks.getTestData('C11026');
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
      'C11026 Verify automated patron blocks are not editable on user information page but manual patron blocks are (vega)',
      { tags: ['extendedPath', 'vega', 'C11026', 'nonParallel'] },
      () => {
        const [, , thirdManual] = manualMessages;
        const { lostItems } = automatedMessages;

        // Step 1: Open the User Information page of the patron who has two automated and three manual blocks
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.verifyPatronBlockType(1, automatedBlockType);
        UsersCard.verifyPatronBlockType(2, automatedBlockType);

        // Step 2: Click on an automated block - it is not opened for editing
        UsersCard.openPatronBlockByDescription(lostItems);
        UsersCard.verifyPatronBlockFormAbsent();

        // Step 3: Click on a manual block - it is opened for editing
        UsersCard.openPatronBlockByDescription(thirdManual);
        UsersCard.verifyBlockInfo();
        // The form is the one of the manual block, so the click on the automated block opened nothing
        UsersCard.verifyPatronBlockFormDescription(thirdManual);
        UsersCard.fillDescription(`${thirdManual}_edited`);
        UsersCard.cancelNewBlock();
        UsersCard.closeWithoutSavingBlockForm();
        UsersCard.verifyPatronBlockDescription(3, thirdManual);
      },
    );
  });
});
