import { Permissions } from '../../../support/dictionary';
import {
  EHoldingsPackages,
  EHoldingsPackagesSearch,
  EHoldingsPackageView,
  EHoldingsSearch,
} from '../../../support/fragments/eholdings';
import { FILTER_STATUSES } from '../../../support/fragments/eholdings/eholdingsConstants';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Package', () => {
    describe('Packages filter', () => {
      // Preconditions: packages of provider "EBSCO" exist in the KB, no test data is created.
      // "before" makes sure "Academic Search Ultimate" is selected and "Academic Search Index" is not
      // selected; a package whose selection had to be changed is restored in "after"
      const testData = {
        providerName: 'EBSCO',
        searchQuery: 'Academic Search',
        selectedPackage: { name: 'Academic Search Ultimate', isSelected: true },
        notSelectedPackage: { name: 'Academic Search Index', isSelected: false },
      };
      const packages = [testData.selectedPackage, testData.notSelectedPackage];

      before('Prepare packages and create user', () => {
        cy.getAdminToken();
        packages.forEach((pkg) => {
          EHoldingsPackages.getPackageViaApi(pkg.name).then(({ body }) => {
            const targetPackage = body.data.find(
              ({ attributes }) =>
                attributes.name === pkg.name && attributes.providerName === testData.providerName,
            );
            expect(
              targetPackage,
              `Package "${pkg.name}" of provider ${testData.providerName} is found`,
            ).to.not.equal(undefined);
            pkg.id = targetPackage.id;
            pkg.isChanged = targetPackage.attributes.isSelected !== pkg.isSelected;

            if (pkg.isChanged) {
              if (pkg.isSelected) {
                EHoldingsPackages.setPackageSelectionViaApi(pkg.id, true);
              } else {
                EHoldingsPackages.removeManagedPackageFromHoldingsViaApi(pkg.id);
              }
              EHoldingsPackages.waitForPackageSelectionViaApi(pkg.id, pkg.isSelected);
            }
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

      after('Delete user and restore packages', () => {
        cy.getAdminToken();
        Users.deleteViaApi(testData.user.userId);
        packages
          .filter((pkg) => pkg.isChanged)
          .forEach((pkg) => {
            if (pkg.isSelected) {
              EHoldingsPackages.removeManagedPackageFromHoldingsViaApi(pkg.id);
            } else {
              EHoldingsPackages.setPackageSelectionViaApi(pkg.id, true);
            }
          });
      });

      it(
        'C1563908 "Not selected" option returns only packages that are not selected (promin)',
        { tags: ['extendedPath', 'promin', 'C1563908', 'nonParallel'] },
        () => {
          EHoldingsSearch.switchToPackages();

          // Step 1: Expand "Selection status", open the dropdown and click "Not selected"
          EHoldingsPackagesSearch.bySelectionStatus(FILTER_STATUSES.NOT_SELECTED);
          EHoldingsPackagesSearch.verifySelectionStatusSelected(FILTER_STATUSES.NOT_SELECTED);
          EHoldingsPackages.verifyOnlyNotSelectedPackagesInResults();

          // Step 2: Locate the "Academic Search Index" package in the results list
          // (searched by name, as the not filtered by query list doesn't have to show it)
          EHoldingsPackagesSearch.byName(testData.searchQuery);
          EHoldingsPackagesSearch.verifySelectionStatusSelected(FILTER_STATUSES.NOT_SELECTED);
          EHoldingsPackages.verifyOnlyNotSelectedPackagesInResults();
          EHoldingsPackages.verifyPackageExistsInResults(testData.notSelectedPackage.name);

          // Step 3: Click the package to open its detail record
          EHoldingsPackages.openPackageWithExpectedName(testData.notSelectedPackage.name);
          EHoldingsPackageView.waitLoading();
          EHoldingsPackageView.verifyPackageName(testData.notSelectedPackage.name);
          EHoldingsPackages.verifyPackageHoldingStatus(FILTER_STATUSES.NOT_SELECTED);

          // Step 4: Close the package detail pane - "Not selected" filter is still active
          EHoldingsPackageView.closePackageView(testData.notSelectedPackage.name);
          EHoldingsPackagesSearch.verifySelectionStatusAccordionOpen(false);
          EHoldingsPackagesSearch.toggleSelectionStatusAccordion();
          EHoldingsPackagesSearch.verifySelectionStatusAccordionOpen(true);
          EHoldingsPackagesSearch.verifySelectionStatusSelected(FILTER_STATUSES.NOT_SELECTED);
          EHoldingsPackages.verifyOnlyNotSelectedPackagesInResults();
          EHoldingsPackages.verifyPackageExistsInResults(testData.notSelectedPackage.name);

          // Step 5: "Academic Search Ultimate" (Selected) is not in the results list
          EHoldingsPackages.verifyPackageNotInSearchResults(testData.selectedPackage.name);

          // Step 6: Click the "x" icon in the "Selection status" accordion header
          EHoldingsPackagesSearch.resetSelectionStatusFilter();
          EHoldingsPackagesSearch.verifySelectionStatusSelected(FILTER_STATUSES.ALL);
          EHoldingsPackages.verifyPackageExistsInResults(testData.selectedPackage.name);
          EHoldingsPackages.verifyPackageExistsInResults(testData.notSelectedPackage.name);
        },
      );
    });
  });
});
