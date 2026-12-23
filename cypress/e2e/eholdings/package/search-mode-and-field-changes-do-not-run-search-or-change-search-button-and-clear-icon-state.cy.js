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
    // Preconditions: packages of provider EBSCO exist in the KB, no test data is created
    const packageNames = [
      'Academic Search Premier',
      'Academic Search Complete',
      'Academic Search Ultimate',
    ];
    let user;

    before('Create test data', () => {
      cy.getAdminToken();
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
    });

    it(
      'C1621383 Search mode and search field changes do not run the search or change "Search" button and clear icon state (promin)',
      { tags: ['criticalPath', 'promin', 'C1621383'] },
      () => {
        let recordsCount;

        // Step 1: Click "Packages" toggle
        EHoldingSearch.switchToPackages();
        EHoldingsPackagesSearch.verifySearchField(PACKAGES_SEARCH_FIELDS.PACKAGE_NAME);
        EHoldingsPackagesSearch.verifySearchMode(PACKAGES_SEARCH_MODES.ADVANCED_SEARCH);
        EHoldingsPackagesSearch.verifySearchBox({ value: '' });
        EHoldingsPackagesSearch.verifySearchButtonDisabled();

        // Step 2: Select "Exact phrase" in the search mode select
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.EXACT_PHRASE);
        EHoldingsPackagesSearch.verifySearchBox({ value: '' });
        EHoldingsPackagesSearch.verifySearchButtonDisabled();
        EHoldingsPackagesSearch.verifyInitialEmptyState();

        // Step 3: Enter "Academic" in the search box (clear icon check: TODO, not implemented yet)
        EHoldingsPackagesSearch.fillSearchBox('Academic');
        EHoldingsPackagesSearch.verifySearchBox({ value: 'Academic' });
        EHoldingsPackagesSearch.verifySearchButtonDisabled(false);

        // Step 4: Select "Contains any" in the search mode select
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.CONTAINS_ANY);
        EHoldingsPackagesSearch.verifySearchBox({ value: 'Academic' });
        EHoldingsPackagesSearch.verifySearchButtonDisabled(false);
        EHoldingsPackagesSearch.verifyInitialEmptyState();

        // Step 5: Click the clear ("x") icon in the search box
        // TODO: enable when the clear icon is implemented in the search box
        // EHoldingsPackagesSearch.clickClearIcon();
        // EHoldingsPackagesSearch.verifySearchBox({ value: '' });
        // EHoldingsPackagesSearch.verifySearchButtonDisabled();
        // EHoldingsPackagesSearch.verifySearchMode(PACKAGES_SEARCH_MODES.CONTAINS_ANY);
        // EHoldingsPackagesSearch.verifySearchField(PACKAGES_SEARCH_FIELDS.PACKAGE_NAME);

        // Step 6: Select "Advanced search", enter "Academic AND Search" and click "Search" button
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.ADVANCED_SEARCH);
        EHoldingsPackagesSearch.searchByQueryAndWait('Academic AND Search');
        EHoldingsPackages.verifyPackagesExistInResults(packageNames);
        EHoldingsPackagesSearch.getResultsCount().then((count) => {
          recordsCount = count;
        });

        // Step 7: Select "Exact match" in the search mode select
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.EXACT_MATCH);
        EHoldingsPackages.verifyPackagesExistInResults(packageNames);
        EHoldingsPackagesSearch.getResultsCount().then((count) => {
          expect(count, 'Records count is unchanged').to.equal(recordsCount);
        });

        // Step 8: Select "Keyword" in the fielded search options select
        EHoldingsPackagesSearch.selectSearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
        EHoldingsPackages.verifyPackagesExistInResults(packageNames);
        EHoldingsPackagesSearch.getResultsCount().then((count) => {
          expect(count, 'Records count is unchanged').to.equal(recordsCount);
        });

        // Step 9: Click "Search" button
        EHoldingsPackagesSearch.clickSearchAndWait();
        EHoldingsPackages.verifyPackagesAbsentInResults(packageNames);

        // Step 10: Select "Begins with" in the search mode select
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.BEGINS_WITH);
        EHoldingsPackages.verifyPackagesAbsentInResults(packageNames);

        // Step 11: Replace the search box text with "Academic Search" and press "Enter" key
        EHoldingsPackagesSearch.searchByQueryWithEnterKey('Academic Search');
        EHoldingsPackages.verifyPackagesExistInResults(packageNames);
      },
    );
  });
});
