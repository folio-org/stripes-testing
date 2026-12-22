import CapabilitySets from '../../../support/dictionary/capabilitySets';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Package', () => {
    // Preconditions: packages of provider EBSCO exist in the KB, no test data is created
    const packageNames = {
      premier: 'Academic Search Premier',
      complete: 'Academic Search Complete',
      ultimate: 'Academic Search Ultimate',
      journals: 'Academic Journals',
    };
    const searchFieldName = 'Package name';
    const searchModes = {
      advanced: 'Advanced search',
      exactPhrase: 'Exact phrase',
      exactMatch: 'Exact match',
      beginsWith: 'Begins with',
      containsAll: 'Contains all',
      containsAny: 'Contains any',
    };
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
      'C1621375 All search modes return matching packages for the "Package name" search field (promin)',
      { tags: ['criticalPath', 'promin', 'C1621375'] },
      () => {
        let containsAllCount;

        // Step 1: Click "Packages" toggle
        EHoldingSearch.switchToPackages();
        EHoldingsPackagesSearch.verifySearchField(searchFieldName);
        EHoldingsPackagesSearch.verifySearchMode(searchModes.advanced);

        // Step 2: Enter "Academic AND Premier" in the search box and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Academic AND Premier');
        EHoldingsPackages.verifyPackagesExistInResults([packageNames.premier]);
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);

        // Step 3: Enter "Academic NOT Premier" in the search box and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Academic NOT Premier');
        EHoldingsPackages.verifyPackagesExistInResults([
          packageNames.journals,
          packageNames.complete,
          packageNames.ultimate,
        ]);
        EHoldingsPackages.verifyPackagesAbsentInResults([packageNames.premier]);

        // Step 4: Enter "(Premier OR Ultimate) AND Academic" in the search box and click "Search"
        EHoldingsPackagesSearch.searchByQueryAndWait('(Premier OR Ultimate) AND Academic');
        EHoldingsPackages.verifyPackagesExistInResults([
          packageNames.premier,
          packageNames.ultimate,
        ]);
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.complete,
          packageNames.journals,
        ]);

        // Step 5: Select "Exact phrase" search mode, enter "Academic Search" and click "Search"
        EHoldingsPackagesSearch.selectSearchMode(searchModes.exactPhrase);
        EHoldingsPackagesSearch.searchByQueryAndWait('Academic Search');
        EHoldingsPackages.verifyPackagesExistInResults([
          packageNames.premier,
          packageNames.complete,
          packageNames.ultimate,
        ]);
        EHoldingsPackages.verifyPackagesAbsentInResults([packageNames.journals]);

        // Step 6: Enter "Search Premier" in the search box and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Search Premier');
        EHoldingsPackages.verifyPackagesExistInResults([packageNames.premier]);
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);

        // Step 7: Enter "Premier Search" (terms in reverse order) and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Premier Search');
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.premier,
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);

        // Step 8: Select "Exact match" search mode, enter "Academic Search Premier" and click "Search"
        EHoldingsPackagesSearch.selectSearchMode(searchModes.exactMatch);
        EHoldingsPackagesSearch.searchByQueryAndWait(packageNames.premier);
        EHoldingsPackages.verifyPackagesExistInResults([packageNames.premier]);
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);

        // Step 9: Enter "Academic Search" (part of the name) and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Academic Search');
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.premier,
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);

        // Step 10: Enter "Academic Premier" in the search box and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Academic Premier');
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.premier,
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);

        // Step 11: Select "Begins with" search mode, enter "academ" and click "Search" button
        EHoldingsPackagesSearch.selectSearchMode(searchModes.beginsWith);
        EHoldingsPackagesSearch.searchByQueryAndWait('academ');
        EHoldingsPackages.verifyPackagesExistInResults([
          packageNames.premier,
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);

        // Step 12: Enter "Premier" (a word in the middle of the name) and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Premier');
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.premier,
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);

        // Step 13: Select "Contains all" search mode, enter "Search Academic" and click "Search"
        EHoldingsPackagesSearch.selectSearchMode(searchModes.containsAll);
        EHoldingsPackagesSearch.searchByQueryAndWait('Search Academic');
        EHoldingsPackages.verifyPackagesExistInResults([
          packageNames.premier,
          packageNames.complete,
          packageNames.ultimate,
        ]);
        EHoldingsPackages.verifyPackagesAbsentInResults([packageNames.journals]);

        // Step 14: Enter "Premier Ultimate" in the search box and click "Search" button
        EHoldingsPackagesSearch.searchByQueryAndWait('Premier Ultimate');
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.premier,
          packageNames.complete,
          packageNames.ultimate,
          packageNames.journals,
        ]);
        EHoldingsPackagesSearch.getResultsCount().then((count) => {
          containsAllCount = count;
        });

        // Step 15: Select "Contains any" search mode, enter "Premier Ultimate" and click "Search"
        EHoldingsPackagesSearch.selectSearchMode(searchModes.containsAny);
        EHoldingsPackagesSearch.searchByQueryAndWait('Premier Ultimate');
        EHoldingsPackages.verifyPackagesExistInResults([
          packageNames.premier,
          packageNames.ultimate,
        ]);
        EHoldingsPackages.verifyPackagesAbsentInResults([
          packageNames.complete,
          packageNames.journals,
        ]);
        EHoldingsPackagesSearch.getResultsCount().then((count) => {
          expect(count, 'Records count is greater than for "Contains all"').to.be.greaterThan(
            containsAllCount,
          );
        });
      },
    );
  });
});
