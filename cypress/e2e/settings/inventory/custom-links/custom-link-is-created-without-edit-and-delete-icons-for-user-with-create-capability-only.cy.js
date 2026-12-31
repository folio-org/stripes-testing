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
      const linkNamePrefix = 'AT_C1464340_';
      // custom link name and text are limited to 40 characters, so a short suffix is used for them
      const linkSuffix = getRandomLetters(6);
      const todayDate = DateTools.getFormattedDate({ date: new Date() }, 'M/D/YYYY');
      const testData = {
        user: {},
        customLink: {
          name: `${linkNamePrefix}Springfield_${linkSuffix}`,
          linkText: `View in Springfield catalog ${linkSuffix}`,
          link: `https://demo.springfield.edu/instances/{{UUID}}`,
        },
      };

      before('Create test data', () => {
        cy.getAdminToken();
        cy.createTempUser([]).then((userProperties) => {
          testData.user = userProperties;
          cy.assignCapabilitiesToExistingUser(
            testData.user.userId,
            [],
            [CapabilitySets.uiInventorySettingsInstanceCustomLinksCreate],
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
        CustomLinks.getViaApi({ limit: 1000 }).then((links) => {
          links
            .filter((link) => link.name.startsWith(linkNamePrefix))
            .forEach((testLink) => CustomLinks.deleteViaApi(testLink.id));
        });
      });

      it(
        'C1464340 Custom link is created and edit/delete icons are unavailable in Custom links settings when user has Create capability only (promin)',
        { tags: ['extendedPath', 'promin', 'C1464340'] },
        () => {
          // Step 1: Click "New"
          CustomLinks.clickNew();
          CustomLinks.verifyNewRow();

          // Step 2: Fill Name, Link text, Link, Show = checked, click "Save"
          CustomLinks.fillNewRow({ ...testData.customLink, show: true });
          CustomLinks.saveNewRow();
          CustomLinks.verifySavedRowReadOnly({
            ...testData.customLink,
            show: true,
            lastUpdated: [todayDate, testData.user.lastName],
          });
          CustomLinks.verifySuccessToast(testData.customLink.name, 'created');
        },
      );
    });
  });
});
