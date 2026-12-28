import {
  Button,
  Callout,
  Checkbox,
  Datepicker,
  HTML,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  MultiSelect,
  Pane,
  PaneHeader,
  TextField,
  including,
  SearchField,
  Section,
  TextArea,
} from '../../../../interactors';
import {
  CLAIMING_ACTIONS_MENU_LABELS,
  CLAIMING_FILTER_LABELS,
  CLAIMING_MODAL_TITLES,
  CLAIMING_RESULTS_LIST_COLUMNS,
  COMMON_BUTTON_LABELS,
  ORDER_LINE_FILTER_LABELS,
  ORGANIZATION_LOOKUP_LABELS,
  RECEIVING_PIECE_FORM_ACTIONS_LABELS,
  RECEIVING_PIECE_STATUSES,
  RESULTS_PANE_NOT_FOUND_MESSAGE,
} from '../../constants';
import DateTools from '../../utils/dateTools';
import FiltersPaneHelper from '../filtersPane';
import MultiColumnListHelper from '../multiColumnList';
import SelectLocationModal from '../orders/modals/selectLocationModal';
import SelectOrganizationModal from '../orders/modals/selectOrganizationModal';

const LOCATIONS_LOOKUP_TRIGGER = 'Location look-up';

const claimingPane = Pane('Claiming');
const filtersPane = Pane({ id: 'claiming-filters-pane' });
const actionsButton = Button('Actions');
const claimingList = MultiColumnList({ id: 'claiming-list' });
const sendClaimModal = Modal(including('Send claim'));
const unreceivableModal = Modal(including(CLAIMING_MODAL_TITLES.MARK_UNRECEIVABLE));
const delayClaimModal = Modal(including('Delay claim'));
const delayToField = delayClaimModal.find(Datepicker());
const searchField = SearchField();
const claimingDateField = TextField({ name: including('claimingDate') });
const internalNoteField = TextArea('Internal note');
const externalNoteField = TextArea('External note');
const cancelButton = Button(COMMON_BUTTON_LABELS.CANCEL);
const saveAndCloseButton = Button(COMMON_BUTTON_LABELS.SAVE_AND_CLOSE);
const pieceRow = (displaySummary) =>
  claimingList.find(MultiColumnListRow({ isContainer: true, content: including(displaySummary) }));

export default {
  waitLoading() {
    cy.expect([claimingPane.exists()]);
    cy.wait(2000);
  },

  expandActionsDropdown() {
    cy.do(claimingPane.find(PaneHeader()).find(actionsButton).click());
  },

  selectPieceByRowIndex(rowIndex = 0) {
    cy.do(
      claimingList
        .find(MultiColumnListRow({ index: rowIndex }))
        .find(Checkbox())
        .click(),
    );
  },

  clickActionsButton() {
    cy.do(claimingPane.find(PaneHeader()).find(actionsButton).click());
  },

  clickSendClaimOption() {
    cy.do(Button('Send claim').click());
  },

  fillClaimExpiryDate(date) {
    cy.do(sendClaimModal.find(claimingDateField).fillIn(date));
  },

  /** Fills both optional notes in the real multi-piece Send claim dialog. */
  fillClaimNotes(internalNote, externalNote) {
    cy.do([
      sendClaimModal.find(internalNoteField).fillIn(internalNote),
      sendClaimModal.find(externalNoteField).fillIn(externalNote),
    ]);
  },

  clickSaveAndCloseInSendClaimModal() {
    cy.do(sendClaimModal.find(saveAndCloseButton).click());
    cy.expect(sendClaimModal.absent());
  },

  clickDelayClaimOption() {
    cy.do(Button('Delay claim').click());
    cy.expect(delayClaimModal.exists());
  },

  fillDelayToDate(date) {
    cy.do(delayToField.fillIn(date));
    cy.expect(delayToField.has({ inputValue: date }));
  },

  clickSaveAndCloseInDelayClaimModal() {
    cy.do(delayClaimModal.find(saveAndCloseButton).click());
    cy.expect(delayClaimModal.absent());
  },

  sendClaim() {
    const futureDate = DateTools.getFutureWeekDateObj();
    const formattedDate = DateTools.getFormattedDate({ date: futureDate }, 'MM/DD/YYYY');

    this.clickActionsButton();
    this.clickSendClaimOption();
    this.fillClaimExpiryDate(formattedDate);
    this.clickSaveAndCloseInSendClaimModal();
  },

  searchByTitle(title) {
    cy.do([searchField.fillIn(title), Button(COMMON_BUTTON_LABELS.SEARCH).click()]);
    cy.wait(2000);
  },

  searchByParameter(parameter, value) {
    cy.do([
      searchField.selectIndex(parameter),
      searchField.fillIn(value),
      Button(COMMON_BUTTON_LABELS.SEARCH).click(),
    ]);
  },

  selectSearchIndex(parameter) {
    cy.do(searchField.selectIndex(parameter));
    cy.expect(searchField.has({ selectedFilterText: parameter }));
  },

  assertSearchFieldValue(value) {
    cy.expect(searchField.has({ value }));
  },

  clickSearchButton() {
    cy.do(Button(COMMON_BUTTON_LABELS.SEARCH).click());
  },

  // The search field is rendered inside a form, so Enter submits the search.
  pressEnterInSearchField() {
    cy.get('#claiming-filters-pane-content').find('#input-record-search').type('{enter}');
  },

  sortResultsBy(columnName) {
    MultiColumnListHelper.sortListBy(claimingList, columnName);
  },

  selectResultsRecords(rowIndexes) {
    rowIndexes.forEach((index) => {
      const checkbox = claimingList
        .find(MultiColumnListRow({ indexRow: `row-${index}` }))
        .find(Checkbox());

      cy.expect(checkbox.has({ disabled: false }));
      cy.do(checkbox.click());
    });
  },

  assertResetAllButtonState({ disabled }) {
    FiltersPaneHelper.assertResetAllButtonState(filtersPane, { disabled });
  },

  clearSearchField() {
    cy.get('#claiming-filters-pane-content').find('#input-record-search').clear();
  },

  clearAllFilters() {
    FiltersPaneHelper.clearAllFilters(filtersPane);
    this.assertResetAllButtonState({ disabled: true });
  },

  clearFilter(filterLabel) {
    FiltersPaneHelper.clearFilter(filtersPane, filterLabel);
  },

  filterByMultiSelectOptions(filterLabel, options) {
    FiltersPaneHelper.filterByMultiSelectOptions(filtersPane, filterLabel, options);
  },

  filterByCheckboxes(filterLabel, values, options) {
    FiltersPaneHelper.filterByCheckboxes(filtersPane, filterLabel, values, options);
  },

  filterByTags(tags = []) {
    this.filterByMultiSelectOptions(ORDER_LINE_FILTER_LABELS.TAGS, tags);
  },

  selectLocationInFilters(locationName, options = {}) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.LOCATION);
    cy.do(filtersPane.find(Button(LOCATIONS_LOOKUP_TRIGGER)).click());
    SelectLocationModal.waitLoading();
    SelectLocationModal.selectLocation(locationName, { multiselect: true, ...options });
  },

  selectMultipleLocationsInFilters(locationNames) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.LOCATION);
    cy.do(filtersPane.find(Button(LOCATIONS_LOOKUP_TRIGGER)).click());
    SelectLocationModal.waitLoading();
    SelectLocationModal.selectMultipleLocations(locationNames);
  },

  /* Claiming piece actions and Vendor filter look-up */
  clickUnreceivableOption() {
    cy.do(Button(RECEIVING_PIECE_FORM_ACTIONS_LABELS.UNRECEIVABLE).click());
  },

  clickSaveAndCloseInUnreceivableModal() {
    cy.do(unreceivableModal.find(saveAndCloseButton).click());
    cy.expect(unreceivableModal.absent());
  },

  clickGroupByOrganizationOption() {
    cy.do(Button(CLAIMING_ACTIONS_MENU_LABELS.GROUP_BY_ORGANIZATION).click());
  },

  assertRowsChecked(checkedRowIndexes = [], totalRows = 0) {
    MultiColumnListHelper.assertRowsChecked(claimingList, checkedRowIndexes, totalRows);
  },

  clickVendorLookUp() {
    FiltersPaneHelper.clickFilterLookUpButton(
      filtersPane,
      CLAIMING_FILTER_LABELS.VENDOR,
      ORGANIZATION_LOOKUP_LABELS.LOOK_UP_BUTTON,
    );
  },

  searchOrganizationInLookUp(organizationName) {
    SelectOrganizationModal.fillSearchField(organizationName);
    SelectOrganizationModal.clickSearch();
  },

  assertOrganizationNotInLookUpResults(organizationName) {
    SelectOrganizationModal.verifyNoResultsFound(organizationName, organizationName);
  },

  /**
   * Selects or deselects a unique display-summary row, independently of server sorting.
   * Check both states so a failed claim cannot accidentally select a different row.
   */
  selectPieceBySummary(displaySummary, checked = true) {
    const checkbox = pieceRow(displaySummary).find(Checkbox());
    cy.expect(checkbox.has({ checked: !checked, disabled: false }));
    cy.do(checkbox.click());
    cy.expect(checkbox.has({ checked }));
  },

  /** Selects exactly the requested receiving status; existing persisted filters are normalized. */
  setReceivingStatusFilter(status) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, CLAIMING_FILTER_LABELS.RECEIVING_STATUS);
    const section = filtersPane.find(Section({ label: CLAIMING_FILTER_LABELS.RECEIVING_STATUS }));
    cy.do(section.find(Checkbox(status)).checkIfNotSelected());
    Object.values(RECEIVING_PIECE_STATUSES)
      .filter((value) => value !== status)
      .forEach((value) => {
        cy.do(section.find(Checkbox(value)).uncheckIfSelected());
        cy.expect(section.find(Checkbox(value)).has({ checked: false }));
      });
    cy.expect(section.find(Checkbox(status)).has({ checked: true }));
  },

  /**
   * Limits the UI to the run-specific tag without toggling it off when returning from another app.
   */
  setTagsFilter(tags) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, CLAIMING_FILTER_LABELS.TAGS);
    const multiSelect = filtersPane
      .find(Section({ label: CLAIMING_FILTER_LABELS.TAGS }))
      .find(MultiSelect());
    cy.do(multiSelect.set(tags));
    cy.expect(multiSelect.has({ selected: tags }));
  },

  /**
   * Checks the exact visible fixture rows and their status/selection, including the masked or
   * accessible organization cells when supplied. No row ordering is assumed.
   */
  assertPiecesBySummary(pieces) {
    cy.expect(claimingList.exists());
    MultiColumnListHelper.waitLoadingComplete(claimingList);
    MultiColumnListHelper.assertRowCount(claimingList, pieces.length);
    pieces.forEach(({ displaySummary, status, checked, organizationCode, organizationName }) => {
      const row = pieceRow(displaySummary);
      cy.expect([
        row
          .find(MultiColumnListCell({ column: CLAIMING_RESULTS_LIST_COLUMNS.DISPLAY_SUMMARY }))
          .has({ content: displaySummary }),
        row
          .find(MultiColumnListCell({ column: CLAIMING_RESULTS_LIST_COLUMNS.STATUS }))
          .has({ content: status }),
        row.find(Checkbox()).has({ checked }),
      ]);
      if (organizationCode !== undefined) {
        cy.expect([
          row
            .find(MultiColumnListCell({ column: CLAIMING_RESULTS_LIST_COLUMNS.ORGANIZATION_CODE }))
            .has({ content: organizationCode }),
          row
            .find(MultiColumnListCell({ column: CLAIMING_RESULTS_LIST_COLUMNS.ORGANIZATION_NAME }))
            .has({ content: organizationName }),
        ]);
      }
    });
  },

  /**
   * Verifies the two vendor groups are contiguous, regardless of which vendor id sorts first.
   * The case uses one PO line per vendor, so the PO line numbers identify both groups.
   */
  assertGroupedByOrganization(firstGroup, secondGroup) {
    return MultiColumnListHelper.getColumnValues(
      claimingList,
      CLAIMING_RESULTS_LIST_COLUMNS.POL_NUMBER,
    ).then((values) => {
      expect(values.join('|'), 'contiguous vendor groups').to.be.oneOf(
        [
          [...firstGroup, ...secondGroup],
          [...secondGroup, ...firstGroup],
        ].map((order) => order.join('|')),
      );
    });
  },

  verifyNoErrorCallout() {
    cy.expect(Callout({ type: 'error' }).absent());
  },

  /* Assertions */

  assertClaimingResults(rowsConfig) {
    cy.expect(claimingList.exists());
    MultiColumnListHelper.waitLoadingComplete(claimingList);
    MultiColumnListHelper.assertRowsCellsContent(claimingList, rowsConfig);
    MultiColumnListHelper.assertRowCount(claimingList, rowsConfig.length);
  },

  assertCheckboxFilterValues: FiltersPaneHelper.buildCheckboxFilterValuesAssertion(filtersPane),

  assertMultiSelectFilterValues:
    FiltersPaneHelper.buildMultiSelectFilterValuesAssertion(filtersPane),

  verifyPiecesWithTitleDisplayed(title, expectedCount) {
    // The list can retain the previous rows while it applies the search response.
    cy.expect([
      claimingList.has({ loading: false, rowCount: expectedCount }),
      claimingList.find(HTML(including(title))).exists(),
    ]);
  },

  assertPiecesWithTitlesDisplayed(titles = []) {
    if (!titles.length) {
      cy.expect(claimingPane.find(HTML(including('No results found'))).exists());
      return;
    }
    titles.forEach((title) => {
      cy.expect(claimingList.find(HTML(including(title))).exists());
    });
    MultiColumnListHelper.assertRowCount(claimingList, titles.length);
  },

  verifyMessageDisplayed(message) {
    cy.expect(claimingPane.find(HTML(message)).exists());
  },

  verifyPiecesCount(count) {
    const recordText = count === 1 ? 'record found' : 'records found';
    cy.expect(claimingPane.find(HTML(including(`${count} ${recordText}`))).exists());
  },

  checkActionsMenuOptionExists(optionName, exists = true) {
    if (exists) {
      cy.expect(Button(optionName).exists());
    } else {
      cy.expect(Button(optionName).absent());
    }
  },

  checkClaimingPaneIsDisplayed() {
    cy.expect(claimingPane.exists());
  },

  assertPiecesCountToClaim(expectedCount) {
    const rules = new Intl.PluralRules();
    const formatted = new Map([
      ['one', 'piece'],
      ['other', 'pieces'],
    ]).get(rules.select(expectedCount));
    const message = `Claim ${expectedCount} ${formatted}?`;

    cy.expect(sendClaimModal.find(HTML(including(message))).exists());
  },

  assertSendClaimModalElements({ count }) {
    this.assertPiecesCountToClaim(count);
    cy.expect([
      claimingDateField.has({ required: true }),
      internalNoteField.exists(),
      externalNoteField.exists(),
      cancelButton.exists(),
      saveAndCloseButton.exists(),
    ]);
  },

  assertNoResultsFound() {
    cy.expect(claimingPane.find(HTML(RESULTS_PANE_NOT_FOUND_MESSAGE)).exists());
  },

  /*  */

  interceptGetClaimingPieces(alias = 'getClaimingPieces') {
    return cy.intercept('GET', '/orders/wrapper-pieces*').as(alias);
  },

  waitForGetClaimingPiecesQueryCompleted() {
    return cy.wait('@getClaimingPieces');
  },
};
