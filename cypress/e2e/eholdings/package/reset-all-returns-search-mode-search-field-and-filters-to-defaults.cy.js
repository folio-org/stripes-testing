import CapabilitySets from '../../../support/dictionary/capabilitySets';
import {
  FILTER_STATUSES,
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
    // Preconditions: package "Academic Search Premier" of provider EBSCO exists in the KB; it is
    // set to "Selected" via API in "before" (so it stays in the results with the "Selected"
    // filter) and restored in "after"
    const packageName = 'Academic Search Premier';
    const packageId = '19-160';
    let wasPackageSelected;
    let user;

    before('Create test data', () => {
      cy.getAdminToken();
      EHoldingsPackages.getPackageDataViaApi(packageId).then(({ body: { data } }) => {
        wasPackageSelected = data.attributes.isSelected;
        EHoldingsPackages.setPackageSelectionViaApi(packageId, true);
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

    after('Delete test data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user.userId);
      if (wasPackageSelected === false) {
        EHoldingsPackages.removeManagedPackageFromHoldingsViaApi(packageId);
      }
    });

    it(
      'C1621388 "Reset all" returns search mode, search field and filters to defaults (promin)',
      { tags: ['criticalPath', 'promin', 'C1621388'] },
      () => {
        // Step 1: Select "Keyword" and "Exact match", search "Academic Search Premier",
        // apply the "Selection status" filter "Selected"
        EHoldingSearch.switchToPackages();
        EHoldingsPackagesSearch.selectSearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.EXACT_MATCH);
        EHoldingsPackagesSearch.searchByQueryAndWait(packageName);
        EHoldingsPackagesSearch.toggleSelectionStatusAccordion();
        EHoldingsPackagesSearch.chooseSelectionStatusOptionAndWait(FILTER_STATUSES.SELECTED);
        EHoldingsPackagesSearch.verifySelectionStatusSelected(FILTER_STATUSES.SELECTED);
        EHoldingsPackages.verifyPackagesExistInResults([packageName]);
        EHoldingsPackagesSearch.verifyResetAllButtonDisabled(false);

        // Step 2: Click "Reset all" button
        EHoldingsPackagesSearch.clickResetAll();
        EHoldingsPackagesSearch.verifySearchField(PACKAGES_SEARCH_FIELDS.PACKAGE_NAME);
        EHoldingsPackagesSearch.verifySearchMode(PACKAGES_SEARCH_MODES.ADVANCED_SEARCH);
        EHoldingsPackagesSearch.verifySearchBox({ value: '' });
        EHoldingsPackagesSearch.verifyInitialEmptyState();
        EHoldingsPackagesSearch.verifySearchButtonDisabled();
        EHoldingsPackagesSearch.verifyResetAllButtonDisabled();
        EHoldingsPackagesSearch.verifySelectionStatusSelected(FILTER_STATUSES.ALL);

        // Step 3: Select "Keyword" and "Exact match", enter "Academic Search Premier" in the search field
        EHoldingsPackagesSearch.selectSearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.EXACT_MATCH);
        EHoldingsPackagesSearch.fillSearchBox(packageName);
        EHoldingsPackagesSearch.verifySearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
        EHoldingsPackagesSearch.verifySearchMode(PACKAGES_SEARCH_MODES.EXACT_MATCH);
        EHoldingsPackagesSearch.verifySearchBox({ value: packageName });
        EHoldingsPackagesSearch.verifyInitialEmptyState();

        // Step 4: Click on "Reset all" button
        EHoldingsPackagesSearch.clickResetAll();
        EHoldingsPackagesSearch.verifySearchField(PACKAGES_SEARCH_FIELDS.PACKAGE_NAME);
        EHoldingsPackagesSearch.verifySearchMode(PACKAGES_SEARCH_MODES.ADVANCED_SEARCH);
        EHoldingsPackagesSearch.verifySearchBox({ value: '' });
        EHoldingsPackagesSearch.verifySearchButtonDisabled();
        EHoldingsPackagesSearch.verifyResetAllButtonDisabled();
      },
    );
  });
});
