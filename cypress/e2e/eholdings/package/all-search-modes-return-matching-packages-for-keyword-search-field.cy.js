import CapabilitySets from '../../../support/dictionary/capabilitySets';
import {
  PACKAGES_SEARCH_FIELDS,
  PACKAGES_SEARCH_MODES,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Package', () => {
    // Preconditions: the Custom description "Zephyrinelune collection of rare dogs" is set on the
    // "Alt HealthWatch" package via API in "before" and restored in "after"
    const testData = {
      packageName: 'Alt HealthWatch',
      packageProvider: 'EBSCO',
      customDescription: 'Zephyrinelune collection of rare dogs',
    };
    let user;
    let packageId;
    let initialPackageAttributes;

    before('Set custom description of package, create user, login', () => {
      cy.getAdminToken();

      EHoldingsPackages.getPackageViaApi(testData.packageName).then(({ body }) => {
        const targetPackage = body.data.find(
          (pkg) =>
            pkg.attributes.name === testData.packageName &&
            pkg.attributes.providerName === testData.packageProvider,
        );
        expect(
          targetPackage,
          `Package "${testData.packageName}" of provider ${testData.packageProvider} is found`,
        ).to.not.equal(undefined);
        packageId = targetPackage.id;
        initialPackageAttributes = {
          isSelected: targetPackage.attributes.isSelected,
          customDescription: targetPackage.attributes.customDescription,
        };

        EHoldingsPackages.setManagedPackageCustomFieldsViaApi(packageId, {
          customDescription: testData.customDescription,
        });
        EHoldingsPackages.waitForPackageSelectionViaApi(packageId, true);
      });

      cy.createTempUser([]).then((userProperties) => {
        user = userProperties;
        cy.assignCapabilitiesToExistingUser(user.userId, [], [CapabilitySets.uiEholdingsAppView]);
        cy.login(user.username, user.password, {
          path: TopMenu.eholdingsPath,
          waiter: EHoldingsTitlesSearch.waitLoading,
        });
        EHoldingSearch.switchToPackages();
      });
    });

    after('Delete user, restore package', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user?.userId);
      if (packageId) {
        if (initialPackageAttributes.isSelected) {
          EHoldingsPackages.updatePackageAttributesViaApi(packageId, {
            customDescription: initialPackageAttributes.customDescription,
          });
        } else {
          // the KB drops all custom fields of a package removed from holdings
          EHoldingsPackages.removeManagedPackageFromHoldingsViaApi(packageId);
        }
      }
    });

    it(
      'C1621382 All search modes return matching packages for the "Keyword" search field (promin)',
      { tags: ['criticalPath', 'promin', 'C1621382'] },
      () => {
        // Step 1: Select "Keyword" in the fielded search options select
        EHoldingsPackagesSearch.selectSearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
        EHoldingsPackagesSearch.verifySearchMode(PACKAGES_SEARCH_MODES.ADVANCED_SEARCH);

        // Step 2: Enter "Zephyrinelune AND dogs" in the search box and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Zephyrinelune AND dogs');
        EHoldingsPackages.verifyPackagesExistInResults([testData.packageName]);

        // Step 3: Select "Exact phrase" search mode, enter "rare dogs" and click "Search" button
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.EXACT_PHRASE);
        EHoldingsPackagesSearch.searchByQueryAndWait('rare dogs');
        EHoldingsPackages.verifyPackagesExistInResults([testData.packageName]);

        // Step 4: Enter "maps rare" (terms in reverse order) and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('dogs rare');
        EHoldingsPackages.verifyPackagesAbsentInResults([testData.packageName]);

        // Step 5: Select "Begins with" search mode, enter "Zephyrinelune" and click "Search" button
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.BEGINS_WITH);
        EHoldingsPackagesSearch.searchByQueryAndWait('Zephyrinelune');
        EHoldingsPackages.verifyPackagesExistInResults([testData.packageName]);

        // Step 6: Select "Contains all" search mode, enter "maps Zephyrinelune" and click "Search"
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.CONTAINS_ALL);
        EHoldingsPackagesSearch.searchByQueryAndWait('dogs Zephyrinelune');
        EHoldingsPackages.verifyPackagesExistInResults([testData.packageName]);

        // Step 7: Select "Contains any" search mode, enter "Zephyrinelune zzzzzz" and click "Search"
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.CONTAINS_ANY);
        EHoldingsPackagesSearch.searchByQueryAndWait('Zephyrinelune zzzzzz');
        EHoldingsPackages.verifyPackagesExistInResults([testData.packageName]);

        // Step 8: Select "Exact match" search mode, enter the whole description and click "Search"
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.EXACT_MATCH);
        EHoldingsPackagesSearch.searchByQueryAndWait(testData.customDescription);
        EHoldingsPackages.verifyPackagesExistInResults([testData.packageName]);

        // Step 9: Enter "Zephyrinelune collection" (part of the value) and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Zephyrinelune collection');
        EHoldingsPackages.verifyPackagesAbsentInResults([testData.packageName]);
      },
    );
  });
});
