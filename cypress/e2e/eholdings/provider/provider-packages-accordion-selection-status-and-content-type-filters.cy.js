import { Permissions } from '../../../support/dictionary';
import {
  EHoldingsPackages,
  EHoldingsProviders,
  EHoldingsProviderView,
} from '../../../support/fragments/eholdings';
import {
  FILTER_STATUSES,
  SELECTION_STATUS_GROUPED_OPTIONS,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Provider', () => {
    describe('Packages accordion', () => {
      describe('Packages filter', () => {
        const testData = {
          providerName: 'EBSCO',
          packageName: 'Academic Search Ultimate',
          totals: {},
        };
        const filterLabels = {
          selectionStatus: 'Selection status',
          contentType: 'Content type',
        };

        before('Get test data and create user', () => {
          cy.getAdminToken();
          // Precondition #3: the package exists under EBSCO and is already Selected (KB data, not changed here)
          EHoldingsPackages.getPackagesViaApi({
            q: testData.packageName,
            'filter[selected]': 'true',
            count: 100,
          }).then(({ data }) => {
            const targetPackage = data.find(
              ({ attributes }) =>
                attributes.name === testData.packageName &&
                attributes.providerName === testData.providerName,
            );
            if (!targetPackage) {
              throw new Error(
                `Precondition failed: selected package "${testData.packageName}" of provider "${testData.providerName}" not found`,
              );
            }
            testData.providerId = targetPackage.attributes.providerId;
            testData.contentType = targetPackage.attributes.contentType;
          });
          cy.then(() => {
            const { providerId, contentType } = testData;

            EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
              testData.totals.all = total;
            });
            EHoldingsProviders.getProviderPackagesTotalViaApi(providerId, {
              selected: true,
            }).then((total) => {
              testData.totals.selected = total;
            });
            EHoldingsProviders.getProviderPackagesTotalViaApi(providerId, {
              selected: false,
            }).then((total) => {
              testData.totals.notSelected = total;
            });
            EHoldingsProviders.getProviderPackagesTotalViaApi(providerId, {
              selected: true,
              contentType,
            }).then((total) => {
              testData.totals.selectedWithContentType = total;
            });
          });
          cy.then(() => {
            // Precondition #2: the provider has both Selected and Not selected packages
            expect(testData.totals.selected, 'selected packages').to.be.greaterThan(0);
            expect(testData.totals.notSelected, 'not selected packages').to.be.greaterThan(0);
          });

          cy.createTempUser([Permissions.moduleeHoldingsEnabled.gui]).then((userProperties) => {
            testData.user = userProperties;

            cy.login(testData.user.username, testData.user.password, {
              path: `${TopMenu.eholdingsPath}/providers/${testData.providerId}`,
              waiter: EHoldingsProviderView.waitLoading,
            });
            EHoldingsProviders.verifyProviderHeaderTitle(testData.providerName);
            EHoldingsProviders.verifyPackagesAccordionExpanded('true');
          });
        });

        after('Delete user', () => {
          cy.getAdminToken();
          Users.deleteViaApi(testData.user.userId);
        });

        it(
          'C1375909 "Selection status" and "Content type" filters narrow the "Packages" accordion list and clear icons reset them (promin)',
          { tags: ['extendedPath', 'promin', 'C1375909'] },
          () => {
            // Step 1: Click "Actions" in the "Packages" accordion and open the "Selection status" dropdown
            EHoldingsProviders.clickActionsButtonInPackagesSection();
            EHoldingsProviders.verifySelectionStatusFilter(
              SELECTION_STATUS_GROUPED_OPTIONS,
              FILTER_STATUSES.ALL,
            );
            EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.all);
            EHoldingsProviders.verifyPackagesFilterBadge(null);

            // Step 2: Click "Selected" under the "Selection status" group
            EHoldingsProviders.selectSelectionStatusInPackages(FILTER_STATUSES.SELECTED);
            EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.selected);
            EHoldingsProviders.verifyAllPackagesHaveStatus(FILTER_STATUSES.SELECTED);
            EHoldingsProviders.verifyPackageShownInList(testData.packageName);
            EHoldingsProviders.verifyPackagesFilterFocused(filterLabels.selectionStatus);
            EHoldingsProviders.verifyPackagesFilterBadge(1);

            // Step 3: Select a "Content type" value that returns results
            EHoldingsProviders.selectContentTypeInPackages(testData.contentType);
            EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.selectedWithContentType);
            EHoldingsProviders.verifyAllPackagesHaveStatus(FILTER_STATUSES.SELECTED);
            EHoldingsProviders.verifyAllPackagesHaveContentType(testData.contentType);
            EHoldingsProviders.verifyPackagesFilterFocused(filterLabels.contentType);

            // Step 4: Click the clear ("x") icon on "Content type"
            EHoldingsProviders.clearPackagesFilter(filterLabels.contentType);
            EHoldingsProviders.verifyContentTypeFilterSelected(FILTER_STATUSES.ALL);
            EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.selected);
            EHoldingsProviders.verifyAllPackagesHaveStatus(FILTER_STATUSES.SELECTED);

            // Step 5: Reset "Selection status" to "All" via its clear ("x") icon
            EHoldingsProviders.clearPackagesFilter(filterLabels.selectionStatus);
            EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.all);
            EHoldingsProviders.verifyPackagesFilterBadge(null);

            // Step 6: Open the "Selection status" dropdown and click "Not selected"
            EHoldingsProviders.selectSelectionStatusInPackages(FILTER_STATUSES.NOT_SELECTED);
            EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.notSelected);
            EHoldingsProviders.verifyAllPackagesHaveStatus(FILTER_STATUSES.NOT_SELECTED);
            EHoldingsProviders.verifyPackageShownInList(testData.packageName, false);
            EHoldingsProviders.verifyPackagesFilterBadge(1);

            // Step 7: Collapse the "Actions" menu - the filter stays applied
            EHoldingsProviders.closeActionsMenuInPackagesSection();
            EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.notSelected);
            EHoldingsProviders.verifyAllPackagesHaveStatus(FILTER_STATUSES.NOT_SELECTED);
            EHoldingsProviders.verifyPackagesFilterBadge(1);

            // Step 8: Click "Actions" and reset "Selection status" to "All" via its clear ("x") icon
            EHoldingsProviders.clickActionsButtonInPackagesSection();
            EHoldingsProviders.clearPackagesFilter(filterLabels.selectionStatus);
            EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.all);
            EHoldingsProviders.verifyPackagesFilterBadge(null);
          },
        );
      });
    });
  });
});
