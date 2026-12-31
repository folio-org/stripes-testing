import { APPLICATION_NAMES } from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import SettingsInventory, {
  INVENTORY_SETTINGS_TABS,
} from '../../../../support/fragments/settings/inventory/settingsInventory';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import DateTools from '../../../../support/utils/dateTools';
import { getRandomLetters } from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Custom links', () => {
      // custom link name and text are limited to 40 characters, so a short suffix is used for them
      const linkSuffix = getRandomLetters(6);
      const todayDate = DateTools.getFormattedDate({ date: new Date() }, 'M/D/YYYY');
      const testData = {
        user: {},
        customLink: {
          name: `AT_C1464342_Springfield_${linkSuffix}`,
          linkText: `View in Springfield catalog ${linkSuffix}`,
          link: 'https://demo.springfield.edu/instances/{{UUID}}',
          show: true,
          source: 'local',
        },
        newLinkText: `View Springfield catalog record ${linkSuffix}`,
        newLink: 'https://new.springfield.edu',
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
            [CapabilitySets.uiInventorySettingsInstanceCustomLinksEdit],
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
        'C1464342 Custom link is edited inline and New button/delete icon are unavailable in Custom links settings when user has Edit capability only (promin)',
        { tags: ['extendedPath', 'promin', 'C1464342'] },
        () => {
          // Step 1: Verify the pane on open
          CustomLinks.verifyNewButtonAbsent();
          CustomLinks.verifyRowActionIcons(testData.customLink.name, {
            isEditShown: true,
            isDeleteShown: false,
          });

          // Step 2: Click edit (pencil) icon on the link row
          CustomLinks.clickEditIcon(testData.customLink.name);
          CustomLinks.verifyEditableRow();

          // Step 3: Change Link text, click "Save"
          CustomLinks.fillEditedRow({ linkText: testData.newLinkText });
          CustomLinks.saveEditedRow();
          CustomLinks.verifyRowValues({
            name: testData.customLink.name,
            linkText: testData.newLinkText,
            link: testData.customLink.link,
            lastUpdated: [todayDate, testData.user.lastName],
          });
          CustomLinks.verifySuccessToast(testData.customLink.name, 'updated');

          // Step 4: Click edit (pencil) icon again, change Link, click "Cancel"
          CustomLinks.clickEditIcon(testData.customLink.name);
          CustomLinks.fillEditedRow({ link: testData.newLink });
          CustomLinks.cancelEditedRow();
          CustomLinks.verifyRowValues({
            name: testData.customLink.name,
            linkText: testData.newLinkText,
            link: testData.customLink.link,
          });
        },
      );
    });
  });
});
