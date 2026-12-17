import CapabilitySets from '../../../support/dictionary/capabilitySets';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Package', () => {
    // Preconditions:
    // - existing KB data: Fireside, GPNTB, Kyobo and CCDC packages
    // - T3 "Quillbarrow" (Custom alternative name) and T6 "Zephyrlune collection of rare maps"
    //   (Custom description) are set on "Academic Search Index" via API in "before" and restored in "after"
    const searchOptions = {
      packageName: 'Package name',
      keyword: 'Keyword',
      advancedSearch: 'Advanced search',
    };
    const testData = {
      t1: 'Fireside',
      t1Packages: [
        'Farm, Field and Fireside Collection',
        'Fireside Companions and Family Literature Periodicals, 1805-1877',
      ],
      t2: 'GPNTB',
      t2Package: 'Royal Society of Chemistry (RFBR)',
      t3: 'Quillbarrow',
      t3Package: 'Academic Search Index',
      t3PackageProvider: 'EBSCO',
      t4: 'Kyobo',
      t4PackagesCount: 3,
      t5: 'CCDC',
      t5Package: 'Cambridge Structural Database',
      t6: 'Zephyrlune',
      t6Description: 'Zephyrlune collection of rare maps',
      t6Package: 'Academic Search Index',
    };
    let user;
    let packageId;
    let initialPackageAttributes;

    const searchAndVerifyPackagesFound = (query, packageNames, expectedCount) => {
      EHoldingsPackagesSearch.searchByQuery(query);
      packageNames.forEach((packageName) => {
        EHoldingsPackages.verifyPackageExistsInResults(packageName);
      });
      if (expectedCount) EHoldingsPackagesSearch.verifyResultsCount(expectedCount);
    };

    const searchAndVerifyNoResults = (query) => {
      EHoldingsPackagesSearch.searchByQuery(query);
      EHoldingsPackages.checkNoResultsFound(query);
      EHoldingsPackagesSearch.checkResultsListShown(false);
    };

    before('Set custom fields of package, create user, login', () => {
      cy.getAdminToken();

      EHoldingsPackages.getPackageViaApi(testData.t3Package).then(({ body }) => {
        const targetPackage = body.data.find(
          (pkg) =>
            pkg.attributes.name === testData.t3Package &&
            pkg.attributes.providerName === testData.t3PackageProvider,
        );
        expect(
          targetPackage,
          `Package "${testData.t3Package}" of provider ${testData.t3PackageProvider} is found`,
        ).to.not.equal(undefined);
        packageId = targetPackage.id;
        initialPackageAttributes = {
          isSelected: targetPackage.attributes.isSelected,
          customAltNames: targetPackage.attributes.customAltNames,
          customDescription: targetPackage.attributes.customDescription,
        };

        EHoldingsPackages.setManagedPackageCustomFieldsViaApi(packageId, {
          customAltNames: [{ altName: testData.t3 }],
          customDescription: testData.t6Description,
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
      });
    });

    after('Delete user, restore package', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user?.userId);
      if (packageId) {
        if (initialPackageAttributes.isSelected) {
          EHoldingsPackages.updatePackageAttributesViaApi(packageId, {
            customAltNames: initialPackageAttributes.customAltNames || [],
            customDescription: initialPackageAttributes.customDescription,
          });
        } else {
          // the KB drops all custom fields of a package removed from holdings
          EHoldingsPackages.removeManagedPackageFromHoldingsViaApi(packageId);
        }
      }
    });

    it(
      'C1621380 Search packages using "Advanced search" mode with "Package name" and "Keyword" fielded options (promin)',
      { tags: ['extendedPath', 'promin', 'C1621380'] },
      () => {
        // Step 1: open Packages
        EHoldingSearch.switchToPackages();
        EHoldingsPackagesSearch.verifySearchField(searchOptions.packageName);
        EHoldingsPackagesSearch.verifySearchMode(searchOptions.advancedSearch);

        // Steps 2-7: "Package name" fielded search
        // Step 2: matched by package name
        searchAndVerifyPackagesFound(testData.t1, testData.t1Packages, testData.t1Packages.length);
        // Step 3: matched by Managed alternative name
        searchAndVerifyPackagesFound(testData.t2, [testData.t2Package]);
        // Step 4: matched by Custom alternative name
        searchAndVerifyPackagesFound(testData.t3, [testData.t3Package]);
        // Step 5: vendor name is not searched

        // right now this step fails due do HoldingsIQ bug. once it's fixed -we should verify no results
        // searchAndVerifyNoResults(testData.t4);
        // Step 6: Managed description is not searched
        searchAndVerifyNoResults(testData.t5);
        // Step 7: Custom description is not searched
        searchAndVerifyNoResults(testData.t6);

        // Step 8: switch to "Keyword"
        EHoldingsPackagesSearch.selectSearchField(searchOptions.keyword);
        EHoldingsPackagesSearch.verifySearchField(searchOptions.keyword);
        EHoldingsPackagesSearch.verifySearchMode(searchOptions.advancedSearch);

        // Steps 9-14: "Keyword" fielded search
        // Step 9: matched by package name
        searchAndVerifyPackagesFound(testData.t1, testData.t1Packages, testData.t1Packages.length);
        // Step 10: matched by Managed alternative name
        searchAndVerifyPackagesFound(testData.t2, [testData.t2Package]);
        // Step 11: matched by Custom alternative name
        searchAndVerifyPackagesFound(testData.t3, [testData.t3Package]);
        // Step 12: matched by vendor name
        EHoldingsPackagesSearch.searchByQuery(testData.t4);
        EHoldingsPackagesSearch.verifyResultsCount(testData.t4PackagesCount);
        // Step 13: matched by Managed description
        searchAndVerifyPackagesFound(testData.t5, [testData.t5Package]);
        // Step 14: matched by Custom description
        searchAndVerifyPackagesFound(testData.t6, [testData.t6Package]);
      },
    );
  });
});
