import uuid from 'uuid';
import {
  Select,
  TextInput,
  Heading,
  PaneHeader,
  Pane,
  Button,
  Option,
  Section,
  PaneContent,
  HTML,
  including,
  and,
  or,
  MultiColumnListCell,
  MultiColumnListHeader,
  MultiColumnListRow,
  matching,
  MultiSelect,
  MultiSelectMenu,
  MultiSelectOption,
  ValueChipRoot,
  Image,
  Link,
  Spinner,
} from '../../../../../interactors';
import getRandomPostfix, { escapeRegex } from '../../../utils/stringTools';
import InventorySearchAndFilter from '../inventorySearchAndFilter';

const defaultInstanceAWithContributor = {
  source: 'FOLIO',
  title: `Test_title_A_${getRandomPostfix()}`,
  contributors: [
    {
      name: `__A_test_contributor_${getRandomPostfix()}`,
      primary: false,
    },
  ],
  id: uuid(),
};

const defaultInstanceZWithContributor = {
  source: 'FOLIO',
  title: `Test_title_Z_${getRandomPostfix()}`,
  contributors: [
    {
      name: `__Z_test_contributor_${getRandomPostfix()}`,
      primary: false,
    },
  ],
  id: uuid(),
};

let clickedContributorId = null;
const paneIntanceDetails = PaneContent({ id: 'browse-inventory-results-pane-content' });
const resulstPaneDetails = PaneContent({ id: 'pane-instancedetails-content' });
const recordSelect = Select({ id: 'input-record-search-qindex' });
const instanceRecordSelect = Select({ id: 'input-inventory-search-qindex' });
const recordSearch = TextInput({ id: 'input-record-search' });
const inventoryRecordSearch = TextInput({ id: 'input-inventory-search' });
const contributorsOption = Option('Contributors');
const browseButton = Button({ id: 'mode-navigation-browse' });
const searchButton = Button({ type: 'submit' });
const resetAllButton = Button('Reset all');
const resultsPaneHeaderBrowse = PaneHeader({ id: 'paneHeaderbrowse-inventory-results-pane' });
const browseContributorsResultsList = Pane({ id: 'browse-inventory-results-pane' });

const typeSelect = Section({ id: 'nameType' });
const nameTypeButton = typeSelect.find(Button('Name type'));
const nameTypeSearch = typeSelect.find(MultiSelect());
const nameTypeClear = typeSelect.find(Button({ icon: 'times-circle-solid' }));
const actionsButton = Button('Actions');
const rowContributorName = (ContributorName, contributorNameType) =>
  MultiColumnListRow(`${ContributorName}${contributorNameType}1`);

export default {
  defaultInstanceAWithContributor,
  defaultInstanceZWithContributor,
  getInstancesWithContributor(titles = ['_a_', '_z_']) {
    return titles.map((title) => {
      const postfix = `${title}_${getRandomPostfix()}`;
      return {
        id: uuid(),
        title: `Test_record_${postfix}`,
        contributors: [
          {
            name: `Test_contributor_${postfix}`,
            primary: false,
          },
        ],
        source: 'FOLIO',
      };
    });
  },
  createInstancesWithContributor() {
    const instances = this.getInstancesWithContributor();

    cy.getAdminToken();
    cy.getInstanceTypes({ limit: 1 }).then((res) => {
      instances.forEach((instance) => {
        instance.instanceTypeId = res[0].id;
      });
    });

    this.getContributorNameTypes().then((contributorNameTypes) => {
      const { id, name } = contributorNameTypes[0];
      instances.forEach((instance) => {
        instance.contributors[0].contributorNameTypeId = id;
        instance.contributors[0].contributorNameType = name;
        instance.contributors[0].contributorTypeText = name;

        this.createInstanceWithContributorViaApi(instance);
      });
    });

    return instances;
  },
  selectContributorsOption() {
    cy.do(recordSelect.choose('Contributors'));
    cy.expect([recordSelect.has({ value: 'contributors' }), nameTypeButton.exists()]);
  },
  expandNameTypeSection() {
    cy.do(nameTypeButton.click());
  },
  expandNameTypeMenu() {
    cy.do(nameTypeSearch.find(Button({ ariaLabel: 'open menu' })).click());
  },
  clearNameTypeOptions() {
    cy.do(nameTypeClear.click());
    cy.expect(nameTypeSearch.find(ValueChipRoot()).absent());
  },
  selectNameTypeOption(option) {
    cy.do(
      MultiSelectMenu()
        .find(MultiSelectOption(including(option)))
        .click(),
    );
    cy.expect(nameTypeSearch.find(ValueChipRoot(option)).exists());
  },
  unselectNameTypeOption(option) {
    cy.do(
      MultiSelectMenu()
        .find(MultiSelectOption(including(option)))
        .click(),
    );
    cy.expect(nameTypeSearch.find(ValueChipRoot(option)).absent());
  },
  removeNameTypeOption(option) {
    cy.do(
      nameTypeSearch
        .find(ValueChipRoot(option))
        .find(Button({ icon: 'times' }))
        .click(),
    );
    cy.expect(nameTypeSearch.find(ValueChipRoot(option)).absent());
  },
  typeNameTypeOption(option) {
    cy.get('#nameType-multiselect-input').type(`${option}{enter}`);
    cy.expect(nameTypeSearch.find(ValueChipRoot(option)).exists());
  },
  select() {
    // cypress can't draw selected option without wait
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(1000);
    this.selectContributorsOption();
  },

  clickBrowseBtn() {
    cy.do(browseButton.click());
  },

  checkBrowseOptions() {
    cy.expect([Option({ value: 'contributors' }).exists(), contributorsOption.exists()]);
    cy.then(() => Option('Call numbers (all)').index()).then((callNumbersOptionIndex) => {
      cy.then(() => contributorsOption.index()).then((contributorsOptionIndex) => {
        expect(contributorsOptionIndex).to.equal(callNumbersOptionIndex + 1);
      });
    });
  },
  checkSearch() {
    cy.expect([
      recordSearch.exists(),
      searchButton.has({ disabled: true }),
      nameTypeButton.exists(),
      Section({ id: 'browse-inventory-filters-pane' }).find(resetAllButton).has({ disabled: true }),
      // TODO add check for Relator term accordeon button after product updates
      Section({ id: 'browse-inventory-results-pane' }).find(Heading('Browse inventory')).exists(),
      Image({
        alt: 'View and manage instance records, holdings records and item records',
      }).exists(),
      PaneHeader({ id: 'paneHeaderbrowse-inventory-results-pane' })
        .find(HTML('Enter search criteria to start browsing'))
        .exists(),
      PaneContent('Browse for results entering a query or choosing a filter.').exists(),
      [],
    ]);
  },

  browse(contributorName) {
    this.searchRecordByName(contributorName);
  },
  searchRecordByName(recordName) {
    cy.do(recordSearch.fillIn(recordName));
    cy.expect(recordSearch.has({ value: recordName }));
    cy.do(searchButton.click());
  },

  verifySearchTerm(contributorName) {
    cy.expect(recordSearch.has({ value: contributorName }));
  },

  checkSearchResultsTable() {
    cy.wait(1000);
    cy.expect([
      paneIntanceDetails.find(MultiColumnListHeader('Contributor')).exists(),
      paneIntanceDetails.find(MultiColumnListHeader('Type')).exists(),
      paneIntanceDetails.find(MultiColumnListHeader('Relator term')).exists(),
      paneIntanceDetails.find(MultiColumnListHeader('Number of titles')).exists(),
      paneIntanceDetails.find(Button('Previous')).has({ disabled: or(true, false) }),
      paneIntanceDetails.find(Button('Next')).has({ disabled: or(true, false) }),
    ]);
    cy.expect(paneIntanceDetails.find(Spinner()).absent());
    cy.expect(paneIntanceDetails.find(MultiColumnListCell()).exists());
  },

  verifyPreviousButtonDisabled(isDisabled = true) {
    cy.expect(paneIntanceDetails.find(Button('Previous')).has({ disabled: isDisabled }));
  },

  verifyNextButtonDisabled(isDisabled = true) {
    cy.expect(paneIntanceDetails.find(Button('Next')).has({ disabled: isDisabled }));
  },

  checkExactSearchResult(contributorA, contributorZ) {
    cy.expect([
      MultiColumnListCell(contributorA.name).has({
        innerHTML: including(`<strong>${contributorA.name}</strong>`),
      }),
      rowContributorName(contributorA.name, contributorA.contributorNameType).exists(),
      rowContributorName(contributorZ.name, contributorZ.contributorNameType).exists(),
    ]);
  },

  checkSearchResultRecord(record) {
    cy.expect(
      MultiColumnListCell(record).has({ innerHTML: including(`<strong>${record}</strong>`) }),
    );
  },

  checkRecordPresentInSearchResults(record) {
    cy.expect(MultiColumnListCell(record).has({ innerHTML: including(record) }));
  },

  checkMissedMatchSearchResultRecord(record) {
    cy.expect([
      HTML({ className: including('missingMatchError') }).has({ text: record }),
      HTML('would be here').exists(),
    ]);
  },

  checkActionsButton(state = 'exists') {
    cy.expect(actionsButton[state]());
  },

  checkAuthorityIconAndValueDisplayed(value) {
    cy.expect([
      MultiColumnListCell({ row: 5, columnIndex: 0 }).has({
        innerHTML: including(`<strong>${value}</strong>`),
      }),
      MultiColumnListCell({ row: 5, columnIndex: 0 }).has({ innerHTML: including('<img') }),
      MultiColumnListCell({ row: 5, columnIndex: 0 }).has({
        innerHTML: including('alt="MARC Authorities module">'),
      }),
    ]);
  },

  checkValueFound(
    contributorValue,
    { isFound = true, isBold = false, isLinked = false, rowIndex = null } = {},
  ) {
    const textValue = isLinked ? `Linked to MARC authority${contributorValue}` : contributorValue;
    const contentMatchers = isBold
      ? [textValue, { innerHTML: including(`<strong>${contributorValue}</strong>`) }]
      : [textValue];
    const targetCell =
      typeof rowIndex === 'number'
        ? MultiColumnListCell(...contentMatchers, { row: rowIndex })
        : MultiColumnListCell(...contentMatchers);

    if (isFound) cy.expect(targetCell.exists());
    else cy.expect(targetCell.absent());
  },

  checkValuePresentInSpecificRow(value, { rowIndex = 5, isPresent = true } = {}) {
    const targetRow = MultiColumnListRow(including(value), { isContainer: false, index: rowIndex });
    if (isPresent) cy.expect(targetRow.exists());
    else cy.expect(targetRow.absent());
  },

  checkAuthorityIconAndValueDisplayedForMultipleRows(rowCount, value) {
    for (let i = 0; i < rowCount; i++) {
      cy.expect([
        MultiColumnListCell({ row: i + 5, columnIndex: 0 }).has({
          innerHTML: including(`<strong>${value}</strong>`),
        }),
        MultiColumnListCell({ row: i + 5, columnIndex: 0 }).has({ innerHTML: including('<img') }),
        MultiColumnListCell({ row: i + 5, columnIndex: 0 }).has({
          innerHTML: including('alt="MARC Authorities module">'),
        }),
      ]);
    }
  },

  checkSearchResultRow(
    contributorName,
    contributorNameType,
    contributorType,
    numberOfTitles,
    isBold = false,
  ) {
    const targetRow = MultiColumnListRow(
      `${contributorName}${contributorNameType}${contributorType}${numberOfTitles}`,
      { isContainer: false },
    );
    if (isBold) {
      cy.expect(
        targetRow
          .find(MultiColumnListCell(contributorName))
          .has({ innerHTML: including(`<strong>${contributorName}</strong>`) }),
      );
    } else cy.expect(targetRow.exists());
  },

  checkContributorRowValues: (values) => {
    cy.intercept('GET', '/browse/contributors/instances?*').as('getInstances');
    cy.wait('@getInstances', { timeout: 10000 }).then((item) => {
      cy.expect(item.response.body.items[5]).to.include(values);
    });
  },

  // quantity = number of separate browse entries sharing this exact name (e.g. same name under
  // different name types). numberOfTitles = each matching entry's own totalRecords (number of
  // instances aggregated into that entry) - omit either to skip that condition
  waitForContributorToAppear(
    contributorName,
    isPresent = true,
    isLinked = false,
    quantity,
    numberOfTitles,
  ) {
    const hasLinkedItem = (items) => {
      return items.some((item) => {
        return item.authorityId && item.authorityId !== '';
      });
    };
    const hasNotLinkedItem = (items) => {
      return items.some((item) => {
        return !item.authorityId || item.authorityId === '';
      });
    };
    return cy.recurse(
      () => {
        return cy.okapiRequest({
          method: 'GET',
          path: 'browse/contributors/instances',
          searchParams: {
            query: `(name>="${contributorName}")`,
          },
          isDefaultSearchParamsRequired: false,
          failOnStatusCode: false,
        });
      },
      (response) => {
        const foundContributors = response.body.items.filter((item) => {
          return item.name === contributorName;
        });
        const quantityCondition = foundContributors.length === quantity;
        const numberOfTitlesCondition = numberOfTitles
          ? foundContributors.some((item) => item.totalRecords === numberOfTitles)
          : true;
        if (isPresent) {
          if (isLinked) {
            return quantity
              ? quantityCondition && hasLinkedItem(foundContributors) && numberOfTitlesCondition
              : hasLinkedItem(foundContributors) && numberOfTitlesCondition;
          } else {
            return quantity
              ? quantityCondition && hasNotLinkedItem(foundContributors) && numberOfTitlesCondition
              : hasNotLinkedItem(foundContributors) && numberOfTitlesCondition;
          }
        } else {
          return foundContributors.length === 0;
        }
      },
      {
        limit: 17,
        delay: 5000,
        timeout: 80000,
      },
    );
  },

  // Redirect from browse to search uses the id of the clicked browse item
  // (query=(contributorId=="<id>")), which only the backend response knows.
  // Remembers the id of the browse item with exactly this name (and name type, if given)
  // contributorNameType (the name, e.g. "Corporate name") or contributorNameTypeId select among
  // browse items with the same contributor name but different name types
  storeContributorBrowseId(
    contributorName,
    { contributorNameTypeId, contributorNameType, isLinked, numberOfTitles } = {},
  ) {
    cy.then(() => {
      if (!contributorNameType) return cy.wrap(contributorNameTypeId, { log: false });
      return this.getContributorNameTypes({
        searchParams: { limit: 100, query: 'cql.allRecords=1' },
      }).then((nameTypes) => {
        const nameType = nameTypes.find((type) => type.name === contributorNameType);

        expect(Boolean(nameType), `contributor name type "${contributorNameType}"`).to.equal(true);
        return nameType.id;
      });
    }).then((nameTypeId) => {
      cy.okapiRequest({
        path: 'browse/contributors/instances',
        // backslash is the CQL escape character - it must be doubled to search for a literal one
        searchParams: { query: `(name>="${contributorName.replace(/\\/g, '\\\\')}")` },
        isDefaultSearchParamsRequired: false,
      }).then(({ body }) => {
        const match = body.items.find(
          (item) =>
            item.id &&
            item.name === contributorName &&
            (!nameTypeId || item.contributorNameTypeId === nameTypeId) &&
            (isLinked === undefined || Boolean(item.authorityId) === isLinked) &&
            (numberOfTitles === undefined || item.totalRecords === numberOfTitles),
        );

        expect(Boolean(match), `browse item with contributor "${contributorName}"`).to.equal(true);
        clickedContributorId = match.id;
        cy.log(`Clicked contributor id: ${clickedContributorId}`);
      });
    });
  },

  // Row of the browse result list found by its cells (not by its position): authority link,
  // name type, relator terms (any order) and number of titles.
  // Columns: contributor, name type, contributor type, number of titles
  getRowByValues(name, { isLinked = false, nameType = '', contributorTypes, numberOfTitles } = {}) {
    const prefix = isLinked ? 'Linked to MARC authority' : '';
    const titles = numberOfTitles === undefined ? '\\d+' : numberOfTitles;
    const relators = contributorTypes ? '.+' : '';
    const matchers = [
      matching(
        new RegExp(`^${prefix}${escapeRegex(name)}${escapeRegex(nameType)}${relators}${titles}$`),
      ),
      ...(contributorTypes || []).map((contributorType) => including(contributorType)),
    ];

    return MultiColumnListRow({ content: and(...matchers), isContainer: false });
  },

  // rows = array of { isLinked, nameType, contributorTypes, numberOfTitles }; every one is shown (bold)
  checkRowsExist(name, rows) {
    rows.forEach((row) => {
      cy.expect(
        this.getRowByValues(name, row)
          .find(MultiColumnListCell({ columnIndex: 0 }))
          .has({ innerHTML: including(`<strong>${name}</strong>`) }),
      );
    });
  },

  selectRecordByRowValues(name, row) {
    cy.do(
      this.getRowByValues(name, row)
        .find(row.isLinked ? Button(name) : Link())
        .click(),
    );
  },

  // row = { isLinked, nameType, numberOfTitles } (as for getRowByValues)
  storeContributorBrowseIdByRow(contributorName, { isLinked, nameType, numberOfTitles } = {}) {
    this.storeContributorBrowseId(contributorName, {
      contributorNameType: nameType,
      isLinked,
      numberOfTitles,
    });
  },

  verifyRedirectQueryUsesClickedContributorId(querySearchOption = 'Query search') {
    cy.then(() => {
      expect(clickedContributorId, 'stored contributor id').to.be.a('string');
      InventorySearchAndFilter.verifySearchOptionAndQuery(
        querySearchOption,
        `contributorId=="${clickedContributorId}"`,
      );
    });
  },

  openInstance(contributor) {
    cy.do(MultiColumnListCell(contributor.name).hrefClick());
  },

  openRecord(record) {
    cy.do(Button(record).click());
  },

  // after the click in browse: redirect to Query search by the unique id of the clicked browse
  // item (see storeContributorBrowseId), the instance is found by it and its details are opened
  checkInstanceFoundByContributorId(instance, querySearchOption = 'Query search') {
    this.verifyRedirectQueryUsesClickedContributorId(querySearchOption);
    InventorySearchAndFilter.verifyInstanceDisplayed(instance.title);
    cy.do(MultiColumnListCell(instance.contributors[0].name).click());
    cy.expect([
      resulstPaneDetails
        .find(MultiColumnListCell(instance.contributors[0].contributorTypeText))
        .exists(),
      resulstPaneDetails.find(MultiColumnListCell(instance.contributors[0].name)).exists(),
    ]);
  },
  checkInstance(instance) {
    cy.do([
      inventoryRecordSearch.has({ value: instance.contributors[0].name }),
      MultiColumnListCell(instance.contributors[0].name).click(),
    ]);
    cy.expect([
      instanceRecordSelect.has({ value: 'contributor' }),
      resulstPaneDetails
        .find(MultiColumnListCell(instance.contributors[0].contributorTypeText))
        .exists(),
      resulstPaneDetails.find(MultiColumnListCell(instance.contributors[0].name)).exists(),
    ]);
  },

  resetAllInSearchPane() {
    cy.do(resetAllButton.click());
  },

  getContributorNameTypes({
    searchParams = { limit: 1, query: 'cql.allRecords=1 sortby ordering' },
  } = {}) {
    return cy
      .okapiRequest({
        path: 'contributor-name-types',
        searchParams,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body.contributorNameTypes);
  },

  createInstanceWithContributorViaApi(instanceWithContributor) {
    return cy.okapiRequest({
      method: 'POST',
      path: 'inventory/instances',
      body: instanceWithContributor,
      isDefaultSearchParamsRequired: false,
    });
  },

  checkBrowseQueryText(text) {
    cy.expect(recordSearch.has({ value: text }));
  },

  verifyInventoryBrowsePaneheader() {
    cy.expect([
      resultsPaneHeaderBrowse.exists(),
      PaneHeader({ text: including('records found') }).absent(),
    ]);
  },

  checkNonExactSearchResultForARow(browseQuery, rowIndex = 5) {
    cy.expect([
      MultiColumnListRow({ index: rowIndex }).has({
        content: including(`${browseQuery}would be here`),
      }),
    ]);
  },
  verifyNameTypeOptions(nameTypes) {
    nameTypes.forEach((name) => {
      cy.expect(
        MultiSelectMenu()
          .find(MultiSelectOption(including(name)))
          .exists(),
      );
    });
  },

  checkBrowseContributorsResulstListVisible(isVisible) {
    cy.expect(browseContributorsResultsList.has({ visible: isVisible }));
  },

  getContributorTypes({ searchParams = { limit: 1 } } = {}) {
    return cy
      .okapiRequest({
        path: 'contributor-types',
        searchParams,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body.contributorTypes);
  },

  checkNonExactMatchPlaceholder(contributorName) {
    cy.expect(
      MultiColumnListRow({ content: including(`${contributorName}would be here`) }).exists(),
    );
  },

  checkValueAbsentInResults(contributorName) {
    cy.expect(browseContributorsResultsList.find(MultiColumnListCell(contributorName)).absent());
  },

  checkRowValue(rowNumber, value) {
    cy.expect(
      MultiColumnListCell({ row: rowNumber, columnIndex: 0 }).has({
        innerHTML: including(value),
      }),
    );
  },

  openRecordWithValues(contributorValue, otherColumnValues) {
    const contentMatchers = [including(contributorValue)];
    const additionalValues = Array.isArray(otherColumnValues)
      ? otherColumnValues
      : [otherColumnValues];
    additionalValues.forEach((value) => {
      contentMatchers.push(including(value));
    });
    cy.do(
      MultiColumnListRow({ content: and(...contentMatchers), isContainer: false })
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .hrefClick(),
    );
  },

  checkValueIncludedForRow(contributor, columnIndex, value) {
    cy.do(
      MultiColumnListCell(contributor).perform((element) => {
        const rowNumber = +element.parentElement.getAttribute('data-row-inner');
        cy.expect(MultiColumnListCell(including(value), { row: rowNumber, columnIndex }).exists());
      }),
    );
  },
};
