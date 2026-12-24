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
      const testData = {
        providerName: 'EBSCO',
        packageName: 'Academic Search Ultimate',
        // Matches only a subset of the EBSCO packages. A single word: the default "Advanced search"
        // mode matches multi-word terms word by word, so rows without the whole phrase would be found
        searchTerm: 'Ultimate',
      };
      const hiddenSomewhere = SELECTION_STATUS_GROUPED_OPTIONS['Visibility status'][1];
      const filterLabels = {
        selectionStatus: 'Selection status',
        contentType: 'Content type',
      };

      before('Get test data and create user', () => {
        cy.getAdminToken();
        // Precondition #2: provider "EBSCO" with packages of differing Selection status (KB data, not changed here)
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
          EHoldingsProviders.verifyPackagesAvailable();
          EHoldingsProviders.verifyPackagesFilterBadge(null);

          // Step 2: Click "Actions", open "Selection status" and click "Selected"
          EHoldingsProviders.clickActionsButtonInPackagesSection();
          EHoldingsProviders.selectSelectionStatusInPackages(FILTER_STATUSES.SELECTED);
          EHoldingsProviders.verifyPackagesFilterBadge(1);

          // Step 3: Hover over the badge
          // The "Actions" menu stays open from here to Step 8: after closing and reopening it,
          // the "Content type" select may not show the chosen value (the filter still applies)
          EHoldingsProviders.verifyPackagesFilterBadgeTooltip(1);

          // Step 4: Apply a second filter (Content type) in the open "Actions" menu
          EHoldingsProviders.selectContentTypeInPackages(testData.contentType);
          EHoldingsProviders.verifyPackagesFilterBadge(2);

          // Step 5: Hover over the badge
          EHoldingsProviders.verifyPackagesFilterBadgeTooltip(2);

          // Step 6: With Content type applied, switch "Selection status" to "Hidden somewhere"
          EHoldingsProviders.selectSelectionStatusInPackages(hiddenSomewhere);
          EHoldingsProviders.verifyContentTypeFilterSelected(testData.contentType);
          EHoldingsProviders.verifyPackagesFilterBadge(2);
          // "Hidden somewhere" + Content type may legitimately match no EBSCO package
          EHoldingsProviders.verifyAllPackagesHaveContentType(testData.contentType, {
            requireRows: false,
          });

          // Step 7: Click the clear ("x") icon on the "Selection status" filter
          EHoldingsProviders.clearPackagesFilter(filterLabels.selectionStatus);
          EHoldingsProviders.verifyPackagesFilterBadge(1);

          // Step 8: Clear all filters (only Content type is left; the menu has no "Reset all")
          EHoldingsProviders.clearPackagesFilter(filterLabels.contentType);
          EHoldingsProviders.verifyContentTypeFilterSelected(FILTER_STATUSES.ALL);
          EHoldingsProviders.verifyPackagesFilterBadge(null);

          // Step 9: Type a term matching a subset of package names and press "Enter"
          EHoldingsProviders.closeActionsMenuInPackagesSection();
          EHoldingsProviders.searchPackageByName(testData.searchTerm);
          EHoldingsProviders.verifyPackageShownInList(testData.packageName);
          EHoldingsProviders.verifyAllPackagesContainSearchTerm(testData.searchTerm);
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
