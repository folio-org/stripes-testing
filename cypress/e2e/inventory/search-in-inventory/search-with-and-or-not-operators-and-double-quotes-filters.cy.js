import Permissions from '../../../support/dictionary/permissions';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
import SearchOperators from '../../../support/fragments/inventory/searchOperatorsInQuery';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Search in Inventory', () => {
    describe('Filters', () => {
      const randomPostfix = getRandomPostfix();
      const titlePrefix = `AT_C825252_Instance_${randomPostfix}`;
      const terms = SearchOperators.getTerms();
      const queries = SearchOperators.getQueries(terms);
      // The search options which are checked in the UI ("Instance" segment); all the other search
      // options (and the "Holdings" and "Item" segments) of the case are checked via the API
      const uiSearchOptions = SearchOperators.searchOptions.filter(
        ({ segment, name }) =>
          segment === 'Instance' &&
          [
            'Keyword (title, contributor, identifier, HRID, UUID)',
            'Title (all)',
            'Instance notes (all)',
            'Subject',
          ].includes(name),
      );
      const apiSearchOptions = SearchOperators.searchOptions.filter(
        (option) => !uiSearchOptions.includes(option),
      );
      const testData = {};

      before('Create test data and user', () => {
        cy.getAdminToken();
        InventoryInstances.deleteFullInstancesByTitleViaApi('C825252_');

        // The Instance (with Holdings and Item) and its twin which are found by all the queries:
        // the facets have the options, the Instance detail view is not opened automatically (2
        // records are found)
        SearchOperators.createTestRecords({ titlePrefix, queries }).then((records) => {
          testData.records = records;
          SearchOperators.waitForInstancesIndexed([records.instanceId, records.twinInstanceId]);
        });

        cy.createTempUser([Permissions.uiInventoryViewInstances.gui]).then((userProperties) => {
          testData.user = userProperties;

          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.inventoryPath,
            waiter: InventoryInstances.waitContentLoading,
          });
        });
      });

      after('Delete test data and user', () => {
        cy.getAdminToken(false);
        SearchOperators.deleteTestRecords(testData.records);
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C825252 Verify filtering is working when search query contains "and", "or", "not" operators and double quotes (promin)',
        { tags: ['extendedPath', 'promin', 'C825252'] },
        () => {
          // Steps 1-3, 4-6, 7-9, 10-12, 13-15, 16-18: for every query (the operator in the middle
          // and in the beginning of the query, the query is in double quotes) and the search
          // options checked in the UI: run the search, wait until it is completed (the response,
          // the count of the records); the facets are expanded and checked (the responses, the
          // options) for every second search (a checkerboard of the queries and the options: every
          // option and every query gets the facets check). The steps are sequential: the next
          // search starts when the previous one is completed
          let checkedFacetsCount = 0;
          InventorySearchAndFilter.instanceTabIsDefault();
          SearchOperators.collectSearchAndFacetsResponses();
          queries.forEach((query, queryIndex) => {
            uiSearchOptions.forEach((searchOption, optionIndex) => {
              SearchOperators.resetCollectedResponses();
              InventorySearchAndFilter.selectSearchOptions(searchOption.name, query.text);
              InventorySearchAndFilter.clickSearch();
              SearchOperators.verifySearchCompleted(2);
              InventoryInstances.checkRecordsCounter(2);

              if ((queryIndex + optionIndex) % 2 === 0) {
                SearchOperators.expandFacetsAndVerifyOptions({ facetIndex: checkedFacetsCount });
                checkedFacetsCount++;
              }
            });
          });

          // The same queries for the rest of the search options (all the segments): the search
          // and the facets requests via the API
          // (as the admin: the session cookies of the case's user are not used after the UI part)
          cy.getAdminToken(false);
          queries.forEach((query) => {
            apiSearchOptions.forEach((searchOption) => {
              SearchOperators.checkSearchAndFacetsViaApi(searchOption, query.text);
            });
          });
        },
      );
    });
  });
});
