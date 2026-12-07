import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import LanguageAndLocalization from '../../../support/fragments/settings/my-profile/language-and-localization';
import LocaleAcrossApps from '../../../support/fragments/settings/my-profile/locale-across-apps';
import { LANGUAGES } from '../../../support/fragments/settings/tenant/general/localization';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Settings', () => {
  describe('My profile', () => {
    describe('Language & localization', () => {
      const randomPostfix = getRandomPostfix();
      // Only the own "My profile" locale of the test user is changed (the setting is stored per
      // user), the tenant locale is not touched. The locale has English labels and differs from
      // the default one in the date format only: 2026-11-21, 15:04
      const userLocale = LANGUAGES.SWEDEN_ENGLISH;
      const instanceTitle = `AT_C736684_Instance_${randomPostfix}`;
      const capabSetsToAssign = [
        CapabilitySets.settingsMyprofileEnabledView,
        CapabilitySets.uiInventoryInstanceView,
        CapabilitySets.uiUsersView,
      ];
      const testData = {};

      // The locale is applied after a refresh: selected in the pane and used by other apps
      const verifyLocaleApplied = () => {
        LanguageAndLocalization.waitLoading();
        LanguageAndLocalization.verifyLocaleSelected(userLocale);
        LocaleAcrossApps.verifyDateFormatInApps({
          instanceId: testData.instanceId,
          username: testData.user.username,
          localeValue: userLocale.value,
        });
      };

      before('Create data and user', () => {
        cy.getAdminToken();
        cy.setDefaultLocaleApi();
        InventoryInstances.deleteFullInstancesByTitleViaApi('C736684_');

        InventoryInstance.createInstanceViaApi({ instanceTitle }).then(({ instanceData }) => {
          testData.instanceId = instanceData.instanceId;
        });

        cy.createTempUser([])
          .then((userProperties) => {
            testData.user = userProperties;

            cy.assignCapabilitiesToExistingUser(testData.user.userId, [], capabSetsToAssign);
          })
          .then(() => {
            cy.login(testData.user.username, testData.user.password);
          });
      });

      after('Delete test data', () => {
        cy.getAdminToken(false);
        Users.deleteViaApi(testData.user.userId);
        InventoryInstances.deleteFullInstancesByTitleViaApi('C736684_');
      });

      it(
        'C736684 Selected "Locale" on "My profile" > "Language & localization" pane stays applied after refreshing the page (promin)',
        { tags: ['extendedPath', 'promin', 'C736684'] },
        () => {
          // Step 1: My profile > Language & localization - select another locale, save
          LocaleAcrossApps.openMyProfileLanguageAndLocalization();
          LocaleAcrossApps.saveMyProfileLocale(testData.user.userId, userLocale);

          // Step 2: refresh the page ("F5") - the selected locale stays applied
          cy.reload();
          verifyLocaleApplied();

          // Step 3: refresh with the cache clearing ("Empty cache and hard reload") - the
          // selected locale stays applied
          LocaleAcrossApps.openMyProfileLanguageAndLocalization();
          cy.reload(true);
          verifyLocaleApplied();
        },
      );
    });
  });
});
