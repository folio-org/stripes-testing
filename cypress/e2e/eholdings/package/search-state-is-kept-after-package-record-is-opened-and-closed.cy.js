import CapabilitySets from '../../../support/dictionary/capabilitySets';
import {
  PACKAGES_SEARCH_FIELDS,
  PACKAGES_SEARCH_MODES,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingsPackageView from '../../../support/fragments/eholdings/eHoldingsPackageView';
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
    const query = 'Academic Search';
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
      'C1621387 Search mode, search field, query and results are kept after a "Package" record is opened and closed (promin)',
      { tags: ['criticalPath', 'promin', 'C1621387'] },
      () => {
        let recordsCount;

        // Step 1: Click "Packages" toggle, select "Keyword" and "Exact phrase", search "Academic Search"
        EHoldingSearch.switchToPackages();
        EHoldingsPackagesSearch.selectSearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
        EHoldingsPackagesSearch.selectSearchMode(PACKAGES_SEARCH_MODES.EXACT_PHRASE);
        EHoldingsPackagesSearch.searchByQueryAndWait(query);
        EHoldingsPackages.verifyPackagesExistInResults(packageNames);
        EHoldingsPackagesSearch.verifySearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
        EHoldingsPackagesSearch.verifySearchMode(PACKAGES_SEARCH_MODES.EXACT_PHRASE);
        EHoldingsPackagesSearch.getResultsCount().then((count) => {
          recordsCount = count;
        });

        // Step 2: Click the "Academic Search Premier" package name in the results list
        EHoldingsPackages.openPackageWithExpectedName(packageNames[0]);
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.verifyPackageName(packageNames[0]);

        // Step 3: Click the "X" icon to close the Package record
        EHoldingsPackageView.closePackageView(packageNames[0]);
        EHoldingsPackagesSearch.verifySearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
        EHoldingsPackagesSearch.verifySearchMode(PACKAGES_SEARCH_MODES.EXACT_PHRASE);
        EHoldingsPackagesSearch.verifySearchBox({ value: query });
        EHoldingsPackages.verifyPackagesExistInResults(packageNames);
        EHoldingsPackagesSearch.getResultsCount().then((count) => {
          expect(count, 'Results are the same as in step 1').to.equal(recordsCount);
        });
      },
    );
  });
});
