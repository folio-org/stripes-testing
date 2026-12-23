import { Permissions } from '../../../support/dictionary';
import { EHoldingsProviders, EHoldingsProviderView } from '../../../support/fragments/eholdings';
import {
  FILTER_STATUSES,
  SELECTION_STATUS_GROUPED_OPTIONS,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Provider', () => {
    describe('Packages accordion', () => {
      const hiddenSomewhere = SELECTION_STATUS_GROUPED_OPTIONS['Visibility status'][1];
      const testData = {
        providerName: 'EBSCO',
        totals: {},
      };
      const filterLabels = {
        selectionStatus: 'Selection status',
        contentType: 'Content type',
      };

      before('Get test data and create user', () => {
        cy.getAdminToken();
        EHoldingsProviders.getProvidersViaApi({ q: testData.providerName, count: 100 }).then(
          (providers) => {
            const provider = providers.find(({ name }) => name === testData.providerName);
            if (!provider) {
              throw new Error(`Precondition failed: provider "${testData.providerName}" not found`);
            }
            testData.providerId = provider.id;
          },
        );
        cy.then(() => {
          // a Content type that returns results together with "Selected"
          EHoldingsProviders.getProviderPackagesViaApi(testData.providerId, {
            selected: true,
          }).then(({ data }) => {
            expect(data.length, 'selected packages of the provider').to.be.greaterThan(0);
            testData.contentType = data[0].attributes.contentType;
          });
          // a term matching a subset of package names: the first word of the first package name
          EHoldingsProviders.getProviderPackagesViaApi(testData.providerId).then(({ data }) => {
            testData.searchTerm = data[0].attributes.name.split(' ')[0];
          });
        });
        cy.then(() => {
          EHoldingsProviders.getProviderPackagesTotalViaApi(testData.providerId).then((total) => {
            testData.totals.all = total;
          });
          EHoldingsProviders.getProviderPackagesTotalViaApi(testData.providerId, {
            selected: true,
            visibility: 'hiddenSomewhere',
            contentType: testData.contentType,
          }).then((total) => {
            testData.totals.hiddenSomewhereWithContentType = total;
          });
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
        'C1375910 Applied filters badge in "Packages" accordion shows the count and tooltip when search or filters are applied (promin)',
        { tags: ['extendedPath', 'promin', 'C1375910'] },
        () => {
          // Step 1: Review "Packages" accordion with no filters applied
          EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.all);
          EHoldingsProviders.verifyPackagesFilterBadge(null);

          // Step 2: Click "Actions", open "Selection status" and click "Selected"
          EHoldingsProviders.clickActionsButtonInPackagesSection();
          EHoldingsProviders.selectSelectionStatusInPackages(FILTER_STATUSES.SELECTED);
          EHoldingsProviders.verifyAllPackagesHaveStatus(FILTER_STATUSES.SELECTED);
          EHoldingsProviders.verifyPackagesFilterBadge(1);

          // Step 3: Hover over the badge
          EHoldingsProviders.closeActionsMenuInPackagesSection();
          EHoldingsProviders.verifyPackagesFilterBadgeTooltip('1 applied filter');

          // Step 4: Click "Actions" and apply a second filter (a Content type value)
          EHoldingsProviders.clickActionsButtonInPackagesSection();
          EHoldingsProviders.selectContentTypeInPackages(testData.contentType);
          EHoldingsProviders.verifyAllPackagesHaveContentType(testData.contentType);
          EHoldingsProviders.verifyPackagesFilterBadge(2);

          // Step 5: Hover over the badge
          EHoldingsProviders.closeActionsMenuInPackagesSection();
          EHoldingsProviders.verifyPackagesFilterBadgeTooltip('2 applied filters');

          // Step 6: With Content type applied, switch Selection status to "Hidden somewhere"
          EHoldingsProviders.clickActionsButtonInPackagesSection();
          EHoldingsProviders.selectSelectionStatusInPackages(hiddenSomewhere);
          EHoldingsProviders.verifyPackagesRecordsFound(
            testData.totals.hiddenSomewhereWithContentType,
          );
          if (testData.totals.hiddenSomewhereWithContentType > 0) {
            EHoldingsProviders.verifyAllPackagesHaveContentType(testData.contentType);
          }
          EHoldingsProviders.verifyPackagesFilterBadge(3);

          // Step 7: Click the clear ("x") icon on the "Selection status" filter
          EHoldingsProviders.clearPackagesFilter(filterLabels.selectionStatus);
          EHoldingsProviders.verifyPackagesFilterBadge(1);

          // Step 8: Clear all filters (only Content type is left)
          EHoldingsProviders.clearPackagesFilter(filterLabels.contentType);
          EHoldingsProviders.verifyContentTypeFilterSelected(FILTER_STATUSES.ALL);
          EHoldingsProviders.verifyPackagesRecordsFound(testData.totals.all);
          EHoldingsProviders.verifyPackagesFilterBadge(null);
          EHoldingsProviders.closeActionsMenuInPackagesSection();

          // Step 9: Type a term matching a subset of package names into search-within and press Enter
          EHoldingsProviders.searchPackageByName(testData.searchTerm);
          EHoldingsProviders.verifyAllPackageNamesContain(testData.searchTerm);
          EHoldingsProviders.verifyPackagesFilterBadge(1);

          // Step 10: Click "Actions", open "Selection status" and click "Selected"
          EHoldingsProviders.clickActionsButtonInPackagesSection();
          EHoldingsProviders.selectSelectionStatusInPackages(FILTER_STATUSES.SELECTED);
          EHoldingsProviders.verifyPackagesFilterBadge(2);
        },
      );
    });
  });
});
