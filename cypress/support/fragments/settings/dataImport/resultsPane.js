import {
  Button,
  Form,
  HTML,
  MultiColumnListCell,
  Section,
  StyledHTML,
  StyledLink,
  TextField,
  including,
  not,
} from '../../../../../interactors';
import ArrayUtils from '../../../utils/arrays';

const resultsPane = Section({ id: 'pane-results' });
const actionsButton = resultsPane.find(Button('Actions'));

const searchForm = resultsPane.find(Form({ testId: 'search-form' }));
const searchInput = searchForm.find(TextField({ type: 'search' }));
const searchButton = searchForm.find(Button('Search'));

const searchResults = resultsPane.find(HTML({ className: including('searchResults-') }));
const noResultsText = 'The list contains no items';

export default {
  waitLoading() {
    cy.expect(resultsPane.exists());
  },
  expandActionsDropdown() {
    cy.do(actionsButton.click());
  },
  searchByName(name) {
    cy.do([searchInput.fillIn(name), searchButton.click()]);
    cy.wait(300);
  },
  /**
   * Runs a profiles search and waits for its response. A search that narrows the list to a single
   * profile opens that profile (showSingleResult in ui-data-import SearchAndSort); waiting here
   * keeps that redirect and its requests out of the next step (it closed a just-opened
   * "New action profile" form, and a logout during the view's request ended on the login page).
   * The same query as in the URL sends no request, so there is nothing to wait for then.
   * @param {string} profilesPath - list request path, e.g. 'data-import-profiles/actionProfiles'
   * @param {string} searchValue - the searched text
   * @param {Function} runSearch - fills in and submits the search
   */
  runSearchAndWaitForResults(profilesPath, searchValue, runSearch) {
    cy.location('search').then((locationSearch) => {
      const isNewQuery = new URLSearchParams(locationSearch).get('query') !== searchValue;
      if (isNewQuery) {
        cy.intercept({ method: 'GET', pathname: `/${profilesPath}` }, (req) => {
          if (decodeURIComponent(req.url.replace(/\+/g, ' ')).includes(searchValue)) {
            req.alias = 'profilesSearch';
          }
        });
      }
      runSearch();
      if (isNewQuery) {
        cy.wait('@profilesSearch').then(({ response }) => {
          if (response?.body?.totalRecords === 1) {
            // let the single profile's view open
            cy.wait(1000);
          }
        });
      }
    });
  },
  checkResultsPaneIsEmpty({ isEmpty = true } = {}) {
    if (isEmpty) cy.expect(searchResults.has({ text: noResultsText }));
    else {
      cy.expect([
        searchResults.has({ text: not(including(noResultsText)) }),
        searchResults.find(MultiColumnListCell()).exists(),
      ]);
    }
  },

  clearSearchField() {
    cy.do(searchInput.clear());
    cy.expect(searchInput.has({ value: '' }));
  },

  // The profile name in the list is plain text (was a bold button before: buttonStyle = link)
  verifyProfileNameIsNormalText(profileName) {
    cy.expect(
      resultsPane
        .find(StyledHTML({ className: including('label-'), text: profileName }))
        .has({ fontWeight: '400', textDecorationLine: 'none' }),
    );
  },

  // A link to an associated profile in the view pane is a textLink: normal weight (not bold),
  // underlined. The colour is not checked: "faint underline" has no defined value
  verifyAssociatedProfileIsTextLink(associatedList, profileName) {
    cy.expect(
      associatedList
        .find(StyledLink(profileName))
        .has({ fontWeight: '400', textDecorationLine: 'underline' }),
    );
  },

  // The profiles lists are sorted by the backend ("sortBy name"), so the order is compared the
  // same way (see normalizeLikeBackendSort); the first out-of-order names are shown on failure
  verifyProfilesIsSortedInAlphabeticalOrder() {
    cy.get('div[class^="mclRowContainer--"]')
      .find('[data-row-index]')
      .then(($rows) => {
        const names = [...$rows].map(
          (row) => row.querySelector('[class*="mclCell-"]:nth-child(1)')?.textContent ?? '',
        );
        const outOfOrder = ArrayUtils.getOutOfOrderPairs({
          array: names,
          normalize: ArrayUtils.normalizeLikeBackendSort,
        });
        const details = outOfOrder
          .slice(0, 5)
          .map(({ index, previous, current }) => `[${index}] "${previous}" > "${current}"`)
          .join('; ');

        cy.expect(
          outOfOrder.length,
          `${names.length} profiles should be sorted alphabetically. Out of order: ${details}`,
        ).to.equal(0);
      });
  },
};
