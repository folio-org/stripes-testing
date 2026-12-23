import { Permissions } from '../../../support/dictionary';
import {
  EHoldingsPackage,
  EHoldingsPackages,
  EHoldingsPackageView,
  EHoldingsProviders,
  EHoldingsProviderView,
} from '../../../support/fragments/eholdings';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';
import { EHOLDINGS_PACKAGE_CONTENT_TYPES } from '../../../support/constants/constants';

describe('eHoldings', () => {
  describe('Provider', () => {
    describe('Packages accordion', () => {
      const testData = {
        packageName: `AT_C1385307_Package_${getRandomPostfix()}`,
      };

      const searchPackageInAccordion = () => {
        EHoldingsProviders.verifyPackagesAccordionExpanded('true');
        EHoldingsProviders.searchPackageByName(testData.packageName);
        EHoldingsProviders.verifyPackageShownInList(testData.packageName);
      };

      // Opens the package from the "Packages" accordion, sets the given hide/exclude combination,
      // saves, verifies the toast and goes back to the provider record
      const setExclusionOptionsAndReturnToProvider = (options) => {
        EHoldingsProviders.openPackageFromList(testData.packageName);
        EHoldingsPackageView.waitLoading();
        EHoldingsPackage.editProxyActions();
        EHoldingsPackageView.chooseExclusionOptions(options);
        EHoldingsPackage.saveAndClose();
        EHoldingsPackage.verifyPackageSaveCallout();
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.clickProviderLink();
        // Per test case: "If the indicator is not immediately visible, reload the page"
        cy.reload();
        EHoldingsProviderView.waitLoading();
        searchPackageInAccordion();
      };

      before('Create custom package and user', () => {
        cy.getAdminToken();
        EHoldingsPackages.deleteAllPackagesByNameViaAPI('AT_C1385307_*');
        EHoldingsPackages.createPackageViaAPI({
          data: {
            attributes: {
              name: testData.packageName,
              contentType: EHOLDINGS_PACKAGE_CONTENT_TYPES.E_BOOK,
            },
          },
        }).then(({ data }) => {
          testData.providerId = data.attributes.providerId;
        });

        cy.createTempUser([
          Permissions.moduleeHoldingsEnabled.gui,
          Permissions.uieHoldingsRecordsEdit.gui,
          Permissions.uieHoldingsPackageTitleSelectUnselect.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;

          cy.login(testData.user.username, testData.user.password, {
            path: `${TopMenu.eholdingsPath}/providers/${testData.providerId}`,
            waiter: EHoldingsProviderView.waitLoading,
          });
        });
      });

      after('Delete custom package and user', () => {
        cy.getAdminToken();
        EHoldingsPackages.deletePackageViaAPI(testData.packageName);
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C1385307 Hidden indicator in "Status" column of "Packages" accordion shows hover text for each combination of hide/exclude options (promin)',
        { tags: ['extendedPath', 'promin', 'C1385307'] },
        () => {
          // Step 1: Search for the package using the search-within field in the "Packages" accordion
          searchPackageInAccordion();
          EHoldingsProviders.verifyPackageStatusInList(testData.packageName, { isHidden: false });

          // Steps 2-15: set each hide/exclude combination, then hover over the hidden indicator
          const combinations = [
            { pf: true, ftf: false, marc: false }, // Steps 2-3
            { pf: true, ftf: true, marc: false }, // Steps 4-5
            { pf: true, ftf: true, marc: true }, // Steps 6-7
            { pf: false, ftf: true, marc: true }, // Steps 8-9
            { pf: false, ftf: false, marc: true }, // Steps 10-11
            { pf: false, ftf: true, marc: false }, // Steps 12-13
            { pf: true, ftf: false, marc: true }, // Steps 14-15
          ];

          combinations.forEach((options) => {
            setExclusionOptionsAndReturnToProvider(options);
            EHoldingsProviders.verifyPackageStatusInList(testData.packageName, { isHidden: true });
            EHoldingsProviders.verifyHiddenIndicatorTooltipInPackagesList({
              packageName: testData.packageName,
              ...options,
            });
          });

          // Step 16: Uncheck all three checkboxes - hidden indicator is no longer displayed
          setExclusionOptionsAndReturnToProvider({ pf: false, ftf: false, marc: false });
          EHoldingsProviders.verifyPackageStatusInList(testData.packageName, { isHidden: false });
        },
      );
    });
  });
});
