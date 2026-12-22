import { Permissions } from '../../../support/dictionary';
import {
  EHoldingsProviders,
  EHoldingsProvidersSearch,
  EHoldingsSearch,
} from '../../../support/fragments/eholdings';
import {
  PACKAGE_ACCESS,
  SELECTION_STATUS_GROUPED_OPTIONS,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import AccessStatusTypes from '../../../support/fragments/settings/eholdings/accessStatusTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('eHoldings', () => {
  describe('Provider', () => {
    describe('Packages accordion', () => {
      const testData = {
        providerName: 'EBSCO',
        accessStatusTypeName: `AT_C1375907_AccessStatusType_${getRandomPostfix()}`,
        searchField: 'Package name',
        searchModes: [
          'Advanced search',
          'Begins with',
          'Contains all',
          'Contains any',
          'Exact match',
          'Exact phrase',
        ],
        filterLabels: ['Sort options', 'Selection status', 'Content type', 'Package access'],
        sortOptions: ['Relevance', 'Package'],
        defaultColumns: ['Status', 'Titles selected', 'Total titles', 'Content type'],
        hiddenColumns: ['Package custom coverage', 'Package type', 'Access status type', 'Tags'],
        defaultOption: 'All',
      };

      before('Create test data', () => {
        cy.getAdminToken();
        // the "Search by access status types only" filter is shown only when access status types exist
        AccessStatusTypes.createAccessStatusTypeForDefaultKbViaApi(
          testData.accessStatusTypeName,
        ).then((id) => {
          testData.accessStatusTypeId = id;
        });
        cy.createTempUser([
          Permissions.moduleeHoldingsEnabled.gui,
          Permissions.uiTagsPermissionAll.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;

          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.eholdingsPath,
            waiter: EHoldingsSearch.waitLoading,
          });
          EHoldingsProvidersSearch.byProvider(testData.providerName);
          EHoldingsProviders.viewProvider();
          EHoldingsProviders.verifyProviderHeaderTitle(testData.providerName);
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        AccessStatusTypes.deleteAccessStatusTypeFromDefaultKbViaApi(testData.accessStatusTypeId);
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C1375907 "Packages" accordion displays search, filter, sort and column controls with default values (promin)',
        { tags: ['extendedPath', 'promin', 'C1375907'] },
        () => {
          // Step 1: Go to the "Packages" accordion on the Provider record (expanded by default)
          EHoldingsProviders.verifyPackagesAccordionExpanded('true');
          EHoldingsProviders.verifyPackagesAvailable();

          // Step 2: Review the search controls at the top of the accordion
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: testData.searchField,
            searchMode: testData.searchModes[0],
          });

          // Step 3: Review the search mode select options
          EHoldingsProviders.verifyPackagesSearchModeOptions(
            testData.searchModes,
            testData.searchModes[0],
          );

          // Step 4: Click "Actions" within the accordion and review the filter controls
          EHoldingsProviders.clickActionsButtonInPackagesSection();
          EHoldingsProviders.verifyStandaloneFiltersShownDisabled();
          EHoldingsProviders.verifyPackagesFiltersOrder(testData.filterLabels);
          EHoldingsProviders.verifyRadioButtonOptions(
            testData.sortOptions,
            testData.sortOptions[0],
          );
          // a single Selection control: only one option across both groups can be selected
          EHoldingsProviders.verifySelectionStatusFilter(
            SELECTION_STATUS_GROUPED_OPTIONS,
            testData.defaultOption,
          );
          EHoldingsProviders.verifyContentTypeFilterSelected(testData.defaultOption);
          EHoldingsProviders.verifyRadioButtonOptions(
            Object.values(PACKAGE_ACCESS),
            PACKAGE_ACCESS.ALL,
          );
          EHoldingsProviders.verifyShowColumnsOptions({
            checked: testData.defaultColumns,
            unchecked: testData.hiddenColumns,
          });
        },
      );
    });
  });
});
