import { APPLICATION_NAMES } from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import SettingsInventory, {
  INVENTORY_SETTINGS_TABS,
} from '../../../../support/fragments/settings/inventory/settingsInventory';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix, { getRandomLetters } from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Custom links', () => {
      // custom link name and text are limited to 40 characters, so a short suffix is used for them
      const linkSuffix = getRandomLetters(6);
      const testData = {
        user: {},
        customLink: {
          name: `AT_C1464345_Springfield_${linkSuffix}`,
          linkText: `View in Springfield catalog ${linkSuffix}`,
          link: `https://springfield.example.com/${getRandomPostfix()}/{{UUID}}`,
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
            [
              CapabilitySets.uiInventorySettingsInstanceCustomLinksView,
              CapabilitySets.uiInventorySettingsContributorTypesView,
            ],
          );
          cy.login(testData.user.username, testData.user.password);
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS);
          SettingsInventory.goToSettingsInventory();
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(testData.user.userId);
        CustomLinks.deleteViaApi(testData.customLink.id);
      });

      it(
        'C1464345 Custom links pane is visible in read-only mode in Settings > Inventory > Instances when user has View capability only (promin)',
        { tags: ['extendedPath', 'promin', 'C1464345'] },
        () => {
          // Step 1: Inspect the Settings > Inventory > Instances navigation
          SettingsInventory.verifyTabIsBelowTab(
            INVENTORY_SETTINGS_TABS.CUSTOM_LINKS,
            INVENTORY_SETTINGS_TABS.CONTRIBUTOR_TYPES,
          );

          // Step 2: Click "Custom links"
          SettingsInventory.selectSettingsTab(INVENTORY_SETTINGS_TABS.CUSTOM_LINKS);
          CustomLinks.waitLoading({ isReadOnly: true });
          CustomLinks.verifyNewButtonAbsent();

          // Step 3: Verify the columns and row controls for the custom link
          CustomLinks.verifyCreated(testData.customLink.name);
          CustomLinks.verifyReadOnlyTableColumns();
        },
      );
    });
  });
});
