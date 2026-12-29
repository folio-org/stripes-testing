import { EHOLDINGS_PACKAGE_CONTENT_TYPES } from '../../../support/constants/constants';
import { Permissions } from '../../../support/dictionary';
import {
  EHoldingsPackages,
  EHoldingsPackagesSearch,
  EHoldingsSearch,
} from '../../../support/fragments/eholdings';
import {
  FILTER_STATUSES,
  SELECTION_STATUS_GROUPED_OPTIONS,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('eHoldings', () => {
  describe('Package', () => {
    describe('Packages filter', () => {
      const namePrefix = 'AT_C1563897';
      const searchQuery = 'Academic Search';
      const testData = {
        // a custom package is always selected, so the "Selected" filter has at least one result
        packageName: `${namePrefix} ${searchQuery} ${getRandomPostfix()}`,
      };
      const allOptions = Object.entries(SELECTION_STATUS_GROUPED_OPTIONS).flatMap(
        ([group, options]) => [group, ...options],
      );
      const hiddenOptions = [
        'Visibility status',
        'Hidden somewhere',
        'Hidden in Publication Finder',
        'Hidden in Full Text Finder Resolver',
      ];
      // a match in a group label keeps all options of that group
      const selOptions = [
        'Selection status',
        ...SELECTION_STATUS_GROUPED_OPTIONS['Selection status'],
      ];

      before('Create test data', () => {
        cy.getAdminToken();
        EHoldingsPackages.deleteAllPackagesByNameViaAPI(`${namePrefix}*`);
        EHoldingsPackages.createPackageViaAPI({
          data: {
            type: 'packages',
            attributes: {
              name: testData.packageName,
              contentType: EHOLDINGS_PACKAGE_CONTENT_TYPES.E_BOOK,
            },
          },
        }).then(({ data }) => {
          testData.packageId = data.id;
        });

        cy.createTempUser([Permissions.moduleeHoldingsEnabled.gui]).then((userProperties) => {
          testData.user = userProperties;
          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.eholdingsPath,
            waiter: EHoldingsSearch.waitLoading,
          });
          EHoldingsSearch.switchToPackages();
          EHoldingsPackagesSearch.byName(searchQuery);
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(testData.user.userId);
        EHoldingsPackages.deletePackageByIdViaAPI(testData.packageId);
      });

      it(
        'C1563897 "Filter options list" narrows "Selection status" options by contains match as user types (promin)',
        { tags: ['extendedPath', 'promin', 'C1563897'] },
        () => {
          // Step 1: Expand "Selection status" and open the dropdown - search box and all options
          EHoldingsPackagesSearch.openSelectionStatusDropdown();
          EHoldingsPackagesSearch.verifySelectionStatusOptionsList(allOptions);

          // Step 2: Type "hidden" - only matching options, group without matches is not shown
          EHoldingsPackagesSearch.filterSelectionStatusOptions('hidden');
          EHoldingsPackagesSearch.verifySelectionStatusOptionsList(hiddenOptions);

          // Step 3: Clear the search box - the full options list is restored
          EHoldingsPackagesSearch.filterSelectionStatusOptions('');
          EHoldingsPackagesSearch.verifySelectionStatusOptionsList(allOptions);

          // Step 4: Type "sel" - matches "Selected", "Not selected" and the "Selection status" label
          EHoldingsPackagesSearch.filterSelectionStatusOptions('sel');
          EHoldingsPackagesSearch.verifySelectionStatusOptionsList(selOptions);

          // Step 5: Type a string that matches no option - empty state, no error
          EHoldingsPackagesSearch.filterSelectionStatusOptions('zzz');
          EHoldingsPackagesSearch.verifySelectionStatusNoMatchingOptions();

          // Step 6: Clear the search box and click "Selected"
          EHoldingsPackagesSearch.filterSelectionStatusOptions('');
          EHoldingsPackagesSearch.verifySelectionStatusOptionsList(allOptions);
          EHoldingsPackagesSearch.clickSelectionStatusOptionAndWait(FILTER_STATUSES.SELECTED);
          EHoldingsPackagesSearch.verifySelectionStatusDropdownClosed();
          EHoldingsPackagesSearch.verifySelectionStatusSelected(FILTER_STATUSES.SELECTED);
          EHoldingsPackages.verifyOnlySelectedPackagesInResults();
        },
      );
    });
  });
});
