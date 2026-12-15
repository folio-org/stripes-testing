import { recurse } from 'cypress-recurse';
import { EHOLDINGS_PACKAGE_CONTENT_TYPES } from '../../../support/constants/constants';
import { Permissions } from '../../../support/dictionary';
import {
  EHoldingsPackages,
  EHoldingsPackagesSearch,
  EHoldingsSearch,
} from '../../../support/fragments/eholdings';
import {
  FILTER_STATUSES,
  VISIBILITY_FILTER_OPTIONS,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('eHoldings', () => {
  describe('Packages', () => {
    const namePrefix = 'AT_C1563900';
    const postfix = getRandomPostfix();
    // Custom packages are always selected; visibility settings: true = checked (hidden/excluded)
    const packages = {
      // "Academic Search Complete": PF, FTF and MARC unchecked
      complete: {
        name: `${namePrefix}_Complete_${postfix}`,
        visibility: { PF: false, FTF: false, MARC: false },
      },
      // "Academic Search Elite": PF, FTF and MARC checked
      elite: {
        name: `${namePrefix}_Elite_${postfix}`,
        visibility: { PF: true, FTF: true, MARC: true },
      },
      // "Academic Search Premier": only PF checked
      premier: {
        name: `${namePrefix}_Premier_${postfix}`,
        visibility: { PF: true, FTF: false, MARC: false },
      },
    };
    const testData = {};

    const verifyResults = ({ displayed = [], notDisplayed = [] }) => {
      displayed.forEach((pkg) => EHoldingsPackages.verifyPackageExistsInResults(pkg.name));
      notDisplayed.forEach((pkg) => EHoldingsPackages.verifyPackageNotInSearchResults(pkg.name));
    };

    before('Create user and packages with different visibility settings', () => {
      cy.getAdminToken();
      EHoldingsPackages.deleteAllPackagesByNameViaAPI(`${namePrefix}_*`);

      Object.values(packages).forEach((pkg) => {
        EHoldingsPackages.createPackageViaAPI({
          data: {
            type: 'packages',
            attributes: {
              name: pkg.name,
              contentType: EHOLDINGS_PACKAGE_CONTENT_TYPES.E_BOOK,
            },
          },
        }).then(({ data }) => {
          pkg.id = data.id;
          EHoldingsPackages.updateCustomPackageAttributesViaApi(data.id, {
            isSelected: true,
            visibility: Object.entries(pkg.visibility).map(([category, hidden]) => ({
              category,
              hidden,
            })),
          });
        });
      });

      cy.createTempUser([Permissions.moduleeHoldingsEnabled.gui]).then((userProperties) => {
        testData.user = userProperties;
        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.eholdingsPath,
          waiter: EHoldingsSearch.waitLoading,
        });
      });
    });

    after('Delete user and packages', () => {
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);
      EHoldingsPackages.deleteAllPackagesByNameViaAPI(`${namePrefix}_*`);
    });

    it(
      'C1563900 Packages - Selection status filter: Visibility status options (promin)',
      { tags: ['extendedPath', 'promin', 'C1563900'] },
      () => {
        EHoldingsSearch.switchToPackages();

        // Step 1: "Visible somewhere" - selected packages with at least one setting unchecked
        EHoldingsPackagesSearch.bySelectionStatus(VISIBILITY_FILTER_OPTIONS.VISIBLE_SOMEWHERE);
        EHoldingsPackagesSearch.verifySelectionStatusSelected(
          VISIBILITY_FILTER_OPTIONS.VISIBLE_SOMEWHERE,
        );
        // the Selection status filter stays applied after the search
        EHoldingsPackagesSearch.byName(`${namePrefix}_*`);
        EHoldingsPackagesSearch.verifySelectionStatusSelected(
          VISIBILITY_FILTER_OPTIONS.VISIBLE_SOMEWHERE,
        );
        verifyResults({
          displayed: [packages.complete, packages.premier],
          notDisplayed: [packages.elite],
        });

        // Step 2: "Hidden somewhere" - selected packages with at least one setting checked
        EHoldingsPackagesSearch.chooseSelectionStatusOption(
          VISIBILITY_FILTER_OPTIONS.HIDDEN_SOMEWHERE,
        );
        EHoldingsPackagesSearch.verifySelectionStatusSelected(
          VISIBILITY_FILTER_OPTIONS.HIDDEN_SOMEWHERE,
        );
        verifyResults({
          displayed: [packages.elite, packages.premier],
          notDisplayed: [packages.complete],
        });

        // Step 3: "Hidden in Publication Finder" - "In Publication Finder" checked
        EHoldingsPackagesSearch.chooseSelectionStatusOption(
          VISIBILITY_FILTER_OPTIONS.HIDDEN_IN_PUBLICATION_FINDER,
        );
        EHoldingsPackagesSearch.verifySelectionStatusSelected(
          VISIBILITY_FILTER_OPTIONS.HIDDEN_IN_PUBLICATION_FINDER,
        );
        verifyResults({
          displayed: [packages.elite, packages.premier],
          notDisplayed: [packages.complete],
        });

        // Step 4: "Hidden in Full Text Finder Resolver" - "In Full Text Finder" checked
        EHoldingsPackagesSearch.chooseSelectionStatusOption(
          VISIBILITY_FILTER_OPTIONS.HIDDEN_IN_FULL_TEXT_FINDER_RESOLVER,
        );
        EHoldingsPackagesSearch.verifySelectionStatusSelected(
          VISIBILITY_FILTER_OPTIONS.HIDDEN_IN_FULL_TEXT_FINDER_RESOLVER,
        );
        verifyResults({
          displayed: [packages.elite],
          notDisplayed: [packages.complete, packages.premier],
        });

        // Step 5: "Excluded from MARC export" - "In MARC export" checked
        EHoldingsPackagesSearch.chooseSelectionStatusOption(
          VISIBILITY_FILTER_OPTIONS.EXCLUDED_FROM_MARC_EXPORT,
        );
        EHoldingsPackagesSearch.verifySelectionStatusSelected(
          VISIBILITY_FILTER_OPTIONS.EXCLUDED_FROM_MARC_EXPORT,
        );
        verifyResults({
          displayed: [packages.elite],
          notDisplayed: [packages.complete, packages.premier],
        });

        // Step 6: reset the filter with the "x" icon - all packages are displayed again
        EHoldingsPackagesSearch.resetSelectionStatusFilter();
        EHoldingsPackagesSearch.verifySelectionStatusSelected(FILTER_STATUSES.ALL);
        verifyResults({
          displayed: [packages.complete, packages.elite, packages.premier],
        });
      },
    );
  });
});
