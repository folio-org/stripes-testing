import { APPLICATION_NAMES } from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import SettingsInventory, {
  INVENTORY_SETTINGS_TABS,
} from '../../../../support/fragments/settings/inventory/settingsInventory';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import { getRandomLetters } from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Custom links', () => {
      // custom link name and text are limited to 40 characters, so a short suffix is used for them
      const linkSuffix = getRandomLetters(6);
      const testData = {
        user: {},
        customLink: {
          name: `AT_C1464343_Springfield_${linkSuffix}`,
          linkText: `View in Springfield catalog ${linkSuffix}`,
          link: 'https://demo.springfield.edu/instances/{{UUID}}',
          show: true,
          source: 'local',
        },
      };

      before('Create test data', () => {
        cy.getAdminToken();
        CustomLinks.createViaApi(testData.customLink).then(({ id }) => {
          testData.customLink.id = id;
        });
        cy.createTempUser([]).then((userProperties) => {
          testData.user = userProperties;
          cy.assignCapabilitiesToExistingUser(
            testData.user.userId,
            [],
            [CapabilitySets.uiInventorySettingsInstanceCustomLinksDelete],
          );
          cy.login(testData.user.username, testData.user.password);
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS);
          SettingsInventory.goToSettingsInventory();
          SettingsInventory.selectSettingsTab(INVENTORY_SETTINGS_TABS.CUSTOM_LINKS);
          CustomLinks.waitLoading();
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(testData.user.userId);
        CustomLinks.deleteViaApi(testData.customLink.id);
      });

      it(
        'C1464343 Custom link is deleted and New button/edit icon are unavailable in Custom links settings when user has Delete capability only (promin)',
        { tags: ['extendedPath', 'promin', 'C1464343'] },
        () => {
          // Step 1: Verify the pane on open
          CustomLinks.verifyNewButtonAbsent();
          CustomLinks.verifyRowActionIcons(testData.customLink.name, {
            isEditShown: false,
            isDeleteShown: true,
          });
          CustomLinks.verifyNoEditIcons();

          // Step 2: Click delete (trash) icon on the link row
          CustomLinks.clickDeleteIcon(testData.customLink.name);
          CustomLinks.verifyDeleteConfirmationModal(testData.customLink.name);

          // Step 3: Click "Cancel" in the confirmation dialog
          CustomLinks.cancelDeletion();
          CustomLinks.verifyCreated(testData.customLink.name);

          // Step 4: Click delete (trash) icon again, confirm deletion in the dialog
          CustomLinks.clickDeleteIcon(testData.customLink.name);
          CustomLinks.confirmDeletion();
          CustomLinks.verifyDeleted(testData.customLink.name);
          CustomLinks.verifyDeleteToast(testData.customLink.name);
        },
      );
    });
  });
});
