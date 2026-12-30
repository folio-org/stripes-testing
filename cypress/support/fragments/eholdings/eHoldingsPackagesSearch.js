import {
  Accordion,
  RadioButton,
  Selection,
  SelectionList,
  SelectionOption,
  TextArea,
  Button,
  Checkbox,
  List,
  ListItem,
  MultiSelect,
  MultiSelectOption,
  including,
  Section,
  Select,
  HTML,
  PaneHeader,
  matching,
  or,
  Callout,
} from '../../../../interactors';
import eHoldingsPackages from './eHoldingsPackages';

const searchFieldSelect = Select({ label: 'Select a field to search' });
const searchModeSelect = Select({ label: 'Select a search mode' });
const contentTypeAccordion = Accordion({ id: 'filter-packages-type' });
// UIEH-1528: selection status + visibility, rendered as a Selection dropdown
const selectionStatusAccordion = Accordion({ id: 'filter-packages-selectedVisibilityStatus' });
const selectionStatusSelection = selectionStatusAccordion.find(Selection());
const packageAccessAccordion = Accordion('Package access');
const tagsAccordion = Accordion({ id: 'accordionTagFilter' });
const byTagCheckbox = Checkbox('Search by tags only');
const accessStatusTypesAccordion = Accordion('Access status types');
const byAccessStatusTypesCheckbox = Checkbox('Search by access status types only');
const resultSection = Section({ id: 'search-results' });
const resetAllButton = Button('Reset all');
const searchBox = TextArea({ id: 'eholdings-search' });

export default {
  byContentType: (type) => {
    cy.do(contentTypeAccordion.clickHeader());
    cy.do(contentTypeAccordion.find(Select()).choose(type));
    eHoldingsPackages.waitLoading();
  },
  verifyContentTypeOptions: (options) => {
    cy.do(contentTypeAccordion.clickHeader());
    cy.expect(contentTypeAccordion.find(Select()).has({ optionsText: options }));
  },
  selectContentType(type) {
    cy.do(contentTypeAccordion.find(Select()).choose(type));
    this.verifyContentTypeSelected(type);
    eHoldingsPackages.waitLoading();
  },
  verifyContentTypeSelected: (type) => {
    cy.expect(contentTypeAccordion.find(Select()).has({ checkedOptionText: type }));
  },
  toggleContentTypeAccordion: () => {
    cy.do(contentTypeAccordion.clickHeader());
  },
  verifyContentTypeAccordionOpen: (isOpen = true) => {
    cy.expect(contentTypeAccordion.has({ open: isOpen }));
  },
  resetContentTypeFilter: () => {
    cy.do(contentTypeAccordion.find(Button({ icon: 'times-circle-solid' })).click());
    eHoldingsPackages.waitLoading();
  },
  // Waits for the filtered search request: the previous results stay rendered until it returns,
  // so reading the list right after choose() can pick a package that is not in the filtered results
  bySelectionStatus: (selectionStatus) => {
    cy.intercept('GET', /\/eholdings\/packages\?/).as('getFilteredPackages');
    cy.do(selectionStatusAccordion.clickHeader());
    cy.do(selectionStatusSelection.choose(selectionStatus));
    cy.wait('@getFilteredPackages');
    eHoldingsPackages.waitLoading();
  },
  // Chooses an option of the Selection status dropdown when the accordion is already open
  // (bySelectionStatus always toggles the accordion header, so it can be used only for the first call)
  chooseSelectionStatusOption: (option) => {
    cy.intercept('GET', /\/eholdings\/packages\?/).as('getFilteredPackages');
    cy.do(selectionStatusSelection.choose(option));
  },

  // The dropdown must be open. groupedOptions: { [groupLabel]: [optionText, ...] }
  verifyGroupedOptions: (groupedOptions) => {
    Object.entries(groupedOptions).forEach(([group, options]) => {
      cy.expect(
        SelectionList()
          .find(ListItem({ className: including('groupLabel'), text: group }))
          .exists(),
      );
      options.forEach((option) => {
        cy.expect(SelectionList().find(SelectionOption(option)).exists());
      });
    });
  },
  // Expands the accordion and leaves the Selection status dropdown open
  openSelectionStatusDropdown() {
    cy.do(selectionStatusAccordion.clickHeader());
    cy.do(selectionStatusSelection.open());
    cy.expect(SelectionList().has({ placeholder: 'Filter options list' }));
  },
  // The dropdown must be open. An empty value clears the "Filter options list" box
  filterSelectionStatusOptions(value) {
    cy.do(SelectionList().filter(value));
  },
  // The dropdown must be open. optionList: exact texts of all rows in order, group labels included
  verifySelectionStatusOptionsList(optionList) {
    cy.expect(SelectionList().has({ optionList }));
  },
  verifySelectionStatusNoMatchingOptions() {
    cy.expect([
      SelectionList().has({ optionList: ['-List is empty-'] }),
      Callout({ type: 'error' }).absent(),
    ]);
  },
  // For an already open dropdown: Selection.choose() would toggle it closed
  clickSelectionStatusOptionAndWait(option) {
    cy.intercept('GET', /\/eholdings\/packages\?/).as('getFilteredPackages');
    cy.do(SelectionList().find(SelectionOption(option)).click());
    cy.wait('@getFilteredPackages').its('response.statusCode').should('eq', 200);
  },
  // Checks the list itself: the "open" filter of Selection is always false in Cypress
  verifySelectionStatusDropdownClosed() {
    cy.expect(SelectionList().absent());
  },
  // Same flow as bySelectionStatus(), but checks the grouped options while the dropdown is open
  bySelectionStatusWithGroupedOptionsCheck(selectionStatus, groupedOptions) {
    cy.intercept('GET', /\/eholdings\/packages\?/).as('getFilteredPackages');
    cy.do(selectionStatusAccordion.clickHeader());
    cy.do(selectionStatusSelection.open());
    this.verifyGroupedOptions(groupedOptions);
    cy.do(SelectionList().find(SelectionOption(selectionStatus)).click());
    cy.wait('@getFilteredPackages');
    eHoldingsPackages.waitLoading();
  },
  // Same as chooseSelectionStatusOption, but waits for the filtered search request, so the
  // filter is fully applied (URL updated) before the next action, e.g. "Reset all"
  chooseSelectionStatusOptionAndWait: (option) => {
    cy.intercept('GET', /\/eholdings\/packages\?/).as('getFilteredPackages');
    cy.do(selectionStatusSelection.choose(option));
    cy.wait('@getFilteredPackages').its('response.statusCode').should('eq', 200);
  },
  // Opens the accordion, checks the given options, then closes it again so a following
  // bySelectionStatus() call (which always toggles the header open) still works as expected
  verifySelectionStatusOptions: (options) => {
    cy.do(selectionStatusAccordion.clickHeader());
    cy.do(selectionStatusSelection.open());
    options.forEach((option) => {
      cy.expect(SelectionList().find(SelectionOption(option)).exists());
    });
    cy.do(selectionStatusSelection.toggle());
    cy.do(selectionStatusAccordion.clickHeader());
  },
  resetSelectionStatusFilter: () => {
    cy.do(
      selectionStatusAccordion
        .find(Button({ icon: 'times-circle-solid' }))
        .perform((el) => cy.wrap(el).click()),
    );
    eHoldingsPackages.waitLoading();
  },
  verifySelectionStatusSelected: (status) => {
    cy.expect(selectionStatusSelection.has({ singleValue: status }));
  },
  toggleSelectionStatusAccordion: () => {
    cy.do(selectionStatusAccordion.clickHeader());
  },
  verifySelectionStatusAccordionOpen: (isOpen = true) => {
    cy.expect(selectionStatusAccordion.has({ open: isOpen }));
  },
  byPackageAccess: (access) => {
    cy.do(packageAccessAccordion.clickHeader());
    cy.do(packageAccessAccordion.find(RadioButton(access)).click());
    eHoldingsPackages.waitLoading();
  },
  verifyPackageAccessOptions: (options) => {
    cy.do(packageAccessAccordion.clickHeader());
    options.forEach((option) => {
      cy.expect(packageAccessAccordion.find(RadioButton(option)).exists());
    });
  },
  resetPackageAccessFilter: () => {
    cy.do(packageAccessAccordion.find(Button({ icon: 'times-circle-solid' })).click());
    eHoldingsPackages.waitLoading();
  },
  verifyPackageAccessSelected: (access) => {
    cy.expect(packageAccessAccordion.find(RadioButton(access)).has({ checked: true }));
  },
  togglePackageAccessAccordion: () => {
    cy.do(packageAccessAccordion.clickHeader());
  },
  verifyPackageAccessAccordionOpen: (isOpen = true) => {
    cy.expect(packageAccessAccordion.has({ open: isOpen }));
  },
  byName(name = '*') {
    cy.do(TextArea({ id: 'eholdings-search' }).fillIn(name));
    cy.do(Button('Search').click());
    eHoldingsPackages.waitLoading();
  },
  // does not wait for a non-empty list, so it can be used for queries without results
  searchByQuery(query) {
    cy.do(TextArea({ id: 'eholdings-search' }).fillIn(query));
    cy.do(Button('Search').click());
  },
  // fills in the search box without running the search
  fillSearchBox(query) {
    cy.do(searchBox.fillIn(query));
  },
  verifySearchBox({ value = '' /* , isClearIconShown = false */ } = {}) {
    cy.expect(searchBox.has({ value }));
    // TODO: enable when the clear icon is implemented in the search box
    // cy.expect(searchBox.has({ hasClearIcon: isClearIconShown }));
  },
  clickClearIcon() {
    cy.do(searchBox.clear());
  },
  verifySearchButtonDisabled(isDisabled = true) {
    cy.expect(Button('Search').has({ disabled: isDisabled }));
  },
  // results pane before any search is run
  verifyInitialEmptyState() {
    cy.expect(resultSection.find(HTML('Enter a query to show search results.')).exists());
  },
  // clicks "Search" and waits for the search request
  clickSearchAndWait() {
    cy.intercept({ method: 'GET', pathname: '/eholdings/packages' }).as('searchPackages');
    cy.do(Button('Search').click());
    cy.wait('@searchPackages').its('response.statusCode').should('eq', 200);
  },
  // replaces the search box text and presses Enter, then waits for the search request
  searchByQueryWithEnterKey(query) {
    cy.intercept({ method: 'GET', pathname: '/eholdings/packages' }).as('searchPackages');
    cy.do(searchBox.fillIn(query));
    cy.get('#eholdings-search').type('{enter}');
    cy.wait('@searchPackages').its('response.statusCode').should('eq', 200);
  },
  verifyResetAllButtonDisabled(isDisabled = true) {
    cy.expect(resetAllButton.has({ disabled: isDisabled }));
  },
  clickResetAll() {
    cy.do(resetAllButton.click());
  },
  selectSearchField(option) {
    cy.do(searchFieldSelect.choose(option));
    cy.expect(searchFieldSelect.has({ checkedOptionText: option }));
  },
  verifySearchField(option) {
    cy.expect(searchFieldSelect.has({ checkedOptionText: option }));
  },
  selectSearchMode(mode) {
    cy.do(searchModeSelect.choose(mode));
    cy.expect(searchModeSelect.has({ checkedOptionText: mode }));
  },
  // waits for the search request, so absence checks run against the new results, not the old ones
  searchByQueryAndWait(query) {
    cy.intercept({ method: 'GET', pathname: '/eholdings/packages' }).as('searchPackages');
    this.searchByQuery(query);
    cy.wait('@searchPackages').its('response.statusCode').should('eq', 200);
  },
  // number from the results header ("N search results")
  getResultsCount() {
    return cy
      .then(() => PaneHeader({ subtitle: matching(/\d+ search results?/) }).subtitle())
      .then((text) => Number(text.match(/([\d,]+) search result/)[1].replace(/,/g, '')));
  },
  verifySearchMode(mode) {
    cy.expect(searchModeSelect.has({ checkedOptionText: mode }));
  },
  byTag: (specialTag) => {
    cy.do(tagsAccordion.clickHeader());
    cy.do(tagsAccordion.find(byTagCheckbox).checkIfNotSelected());
    cy.wait(100);
    cy.do(tagsAccordion.find(byTagCheckbox).checkIfNotSelected());
    cy.do(tagsAccordion.find(MultiSelect()).filter(specialTag));
    cy.do(tagsAccordion.find(MultiSelectOption(specialTag)).click());
    eHoldingsPackages.waitLoading();
  },
  // the Tags accordion state is shared by the Providers/Packages/Titles tabs,
  // so pass openAccordion = false when it was already opened on another tab
  verifyTagAbsent(specialTag, openAccordion = true) {
    if (openAccordion) cy.do(tagsAccordion.clickHeader());
    cy.expect(tagsAccordion.has({ open: true }));
    cy.do(tagsAccordion.find(byTagCheckbox).checkIfNotSelected());
    cy.wait(100);
    cy.do(tagsAccordion.find(byTagCheckbox).checkIfNotSelected());
    cy.do(tagsAccordion.find(Button({ ariaLabel: 'open menu' })).click());
    cy.expect(tagsAccordion.find(MultiSelectOption(including(specialTag))).absent());
  },
  resetTagFilter: () => {
    cy.do(tagsAccordion.find(Button({ icon: 'times-circle-solid' })).click());
  },

  openAccessStatusTypesDropdown() {
    cy.do(accessStatusTypesAccordion.clickHeader());
    // for unclear reasons, clicking the checkbox twice is required to set it to checked state
    cy.do(accessStatusTypesAccordion.find(byAccessStatusTypesCheckbox).checkIfNotSelected());
    cy.do(accessStatusTypesAccordion.find(byAccessStatusTypesCheckbox).checkIfNotSelected());
    cy.do(accessStatusTypesAccordion.find(MultiSelect()).open());
  },

  checkAccessStatusTypeOptionAvailable: (accessStatusType, isShown = true) => {
    const targetOption = accessStatusTypesAccordion.find(MultiSelectOption(accessStatusType));
    if (isShown) cy.expect(targetOption.exists());
    else cy.expect(targetOption.absent());
  },

  checkResultsListShown: (isShown = true) => {
    const result = resultSection.find(ListItem({ className: including('list-item-'), index: 0 }));
    if (isShown) cy.expect(result.find(Button()).exists());
    else {
      cy.expect([
        result.absent(),
        resultSection
          .find(HTML(or(including('No packages found'), 'Enter a query to show search results.')))
          .exists(),
      ]);
    }
  },

  selectAccessStatusType(accessStatusType) {
    cy.do(accessStatusTypesAccordion.find(MultiSelectOption(accessStatusType)).clickSegment());
  },

  verifyResultsCount(expectedCount) {
    cy.expect(resultSection.find(List()).has({ count: expectedCount }));
  },

  verifyTagPresentInFilter(tagValue, openDropdown = true) {
    if (openDropdown) {
      cy.do([
        tagsAccordion.clickHeader(),
        tagsAccordion.find(byTagCheckbox).checkIfNotSelected(),
        tagsAccordion.find(byTagCheckbox).checkIfNotSelected(),
        tagsAccordion.find(Button({ ariaLabel: 'open menu' })).click(),
      ]);
    }
    cy.do(tagsAccordion.find(MultiSelect()).filter(tagValue));
    cy.expect(tagsAccordion.find(MultiSelectOption(including(tagValue))).exists());
  },
};
