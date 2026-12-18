import { HTML, including, matching } from '@interactors/html';

import {
  Accordion,
  Button,
  Checkbox,
  DropdownMenu,
  Link,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  MultiSelect,
  Pane,
  PaneContent,
  Section,
  Select,
  TextField,
  Warning,
} from '../../../../interactors';
import {
  COMMON_BUTTON_LABELS,
  DEFAULT_WAIT_TIME,
  ITEM_STATUS_NAMES,
  ORDER_LINE_FILTER_LABELS,
  RECEIVING_PIECE_FORM_ACTIONS_LABELS,
  RECEIVING_RECEIVED_PIECE_FILTER_LABELS,
  RECEIVING_TITLE_FILTER_LABELS,
  RESULTS_PANE_CHOOSE_FILTER_MESSAGE,
  UNRECEIVABLE_TABLE_COLUMN_HEADERS,
} from '../../constants';
import InteractorsTools from '../../utils/interactorsTools';
import SelectOrderLinesModal from '../invoices/modal/selectOrderLinesModal';
import InventoryInstanceSelectInstanceModal from '../inventory/modals/inventoryInstanceSelectInstanceModal';
import MultiColumnListHelper from '../multiColumnList';
import FiltersPaneHelper from '../filtersPane';
import SelectUser from '../invoices/modal/selectUser';
import SelectLocationModal from '../orders/modals/selectLocationModal';
import SelectOrganizationModal from '../orders/modals/selectOrganizationModal';
import ExportSettingsModal from './modals/exportSettingsModal';
import deleteHoldingsModalReceivingFullScreen from './modals/deleteHoldingsModaReceivinglFullScreen';
import ReceivingDetails from './receivingDetails';
import ReceivingStates from './receivingStates';

const receivingResultsSection = Section({ id: 'receiving-results-pane' });
const filtersPane = Pane({ id: 'receiving-filters-pane' });
const rootsection = PaneContent({ id: 'pane-title-details-content' });
const actionsButton = Button('Actions');
const receivingSuccessful = 'Receiving successful';
const expectedPiecesAccordionId = 'expected';
const receivedPiecesAccordionId = 'received';
const receiveButton = Button('Receive');
const unreceiveButton = Button('Unreceive');
const selectAllPiecesCheckbox = Checkbox({ ariaLabel: 'Select all pieces' });
const expectButton = Button(RECEIVING_PIECE_FORM_ACTIONS_LABELS.EXPECT);
const addPieceModal = Modal({ id: 'add-piece-modal' });
const addPieceButton = Button('Add piece');
const openedRequestModal = Modal({ id: 'data-test-opened-requests-modal' });
const selectLocationsModal = Modal('Select locations');
const pieceDetailsSection = Section({ id: 'pieceDetails' });
const acquisitionUnitsDropdown = HTML({ id: including('acq-units-input') });
const acquisitionUnitsDropdownItems = HTML({ id: including('downshift') });
const resetButton = Button('Reset all');
const filterOpenReceiving = () => {
  cy.do(Pane({ id: 'receiving-filters-pane' }).find(Button('Order status')).click());
  cy.do(Checkbox({ id: 'clickable-filter-purchaseOrder.workflowStatus-open' }).click());
};
const routingListSection = rootsection.find(Section({ id: 'routing-list' }));
const unreceivableSection = rootsection.find(Section({ id: 'unreceivable' }));
const addRoutingListButton = routingListSection.find(Button('Add routing list'));
const titleLookUpButton = Button('Title look-up');
const receivingResultsList = MultiColumnList({ id: 'receivings-list' });

const POL_LOOKUP_TRIGGER = 'POL number look-up';
const LOCATION_LOOKUP_TRIGGER = 'Location look-up';

export default {
  waitLoading(ms = DEFAULT_WAIT_TIME) {
    cy.wait(ms);
    cy.expect([
      Pane({ id: 'receiving-filters-pane' }).exists(),
      Pane({ id: 'receiving-results-pane' }).exists(),
    ]);
    // MultiColumnListHelper.waitLoadingComplete(receivingResultsList);
  },
  verifyPageDisplayed() {
    cy.expect([
      Pane({ id: 'receiving-filters-pane' }).exists(),
      Pane({ id: 'receiving-results-pane' }).exists(),
    ]);
  },
  verifySearchAndActionsAvailable() {
    cy.expect([
      TextField({ id: 'input-record-search' }).exists(),
      Select({ id: 'input-record-search-qindex' }).exists(),
    ]);
    cy.expect(actionsButton.exists());
  },
  clearSearchField() {
    cy.do(TextField({ id: 'input-record-search' }).fillIn(''));
  },
  searchByParameter({ parameter = 'Keyword', value } = {}) {
    cy.do(Select({ id: 'input-record-search-qindex' }).choose(parameter));
    cy.do(TextField({ id: 'input-record-search' }).fillIn(value));
    cy.do(Button('Search').click());
  },
  filterOpenReceiving,
  selectFromResultsList(instanceName) {
    cy.do(receivingResultsSection.find(Link(instanceName)).click());
    ReceivingDetails.waitLoading();

    return ReceivingDetails;
  },
  selectFromResultsListByPolNumber(polNumber) {
    cy.do(
      receivingResultsSection
        .find(MultiColumnListCell({ content: polNumber }))
        .perform((element) => {
          const rowIndex = element.closest('[data-row-index]').getAttribute('data-row-index');

          cy.do(
            receivingResultsSection
              .find(MultiColumnListRow({ indexRow: rowIndex }))
              .find(Link())
              .click(),
          );
        }),
    );
    ReceivingDetails.waitLoading();

    return ReceivingDetails;
  },
  expandActionsDropdown() {
    cy.do(receivingResultsSection.find(actionsButton).click());
  },
  checkButtonsConditions(fields = []) {
    fields.forEach(({ label, conditions }) => {
      cy.expect(Button(label).has(conditions));
    });
  },
  clickExportResultsToCsvButton() {
    this.expandActionsDropdown();
    cy.expect(Button('Export results (CSV)').is({ disabled: false }));
    cy.do(Button('Export results (CSV)').click());
    cy.wait(2000);
    ExportSettingsModal.verifyModalView();

    return ExportSettingsModal;
  },
  exportResultsToCsv({ confirm = true } = {}) {
    this.clickExportResultsToCsvButton();

    if (confirm) {
      ExportSettingsModal.clickExportButton();
    }
  },
  receivePiece: (rowNumber, enumeration, barcode) => {
    const recievingFieldName = `receivedItems[${rowNumber}]`;
    cy.expect(Accordion({ id: expectedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: expectedPiecesAccordionId }).find(actionsButton).click(),
      receiveButton.click(),
      Checkbox({ name: `${recievingFieldName}.checked` }).clickInput(),
      TextField({ name: `${recievingFieldName}.enumeration` }).fillIn(enumeration),
      TextField({ name: `${recievingFieldName}.barcode` }).fillIn(barcode),
      receiveButton.click(),
    ]);
    InteractorsTools.checkCalloutMessage(receivingSuccessful);
  },

  receivePieceWithOnlyCopyNumber: (rowNumber, copyNumber) => {
    const recievingFieldName = `receivedItems[${rowNumber}]`;
    cy.expect(Accordion({ id: expectedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: expectedPiecesAccordionId }).find(actionsButton).click(),
      receiveButton.click(),
      Checkbox({ name: `${recievingFieldName}.checked` }).clickInput(),
      TextField({ name: `${recievingFieldName}.copyNumber` }).fillIn(copyNumber),
      receiveButton.click(),
    ]);
    InteractorsTools.checkCalloutMessage(receivingSuccessful);
  },

  openLocationLookUp() {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.LOCATION);
    cy.expect(
      filtersPane
        .find(Section({ label: ORDER_LINE_FILTER_LABELS.LOCATION }))
        .find(MultiSelect())
        .has({ disabled: true }),
    );
    cy.do(filtersPane.find(Button(LOCATION_LOOKUP_TRIGGER)).click());
    SelectLocationModal.waitLoading();
  },

  selectLocationInFilters(locationName, options = {}) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.LOCATION);
    cy.do(filtersPane.find(Button(LOCATION_LOOKUP_TRIGGER)).click());
    SelectLocationModal.waitLoading();
    SelectLocationModal.selectLocation(locationName, { multiselect: true, ...options });
  },

  selectMultipleLocationsInFilters(locationNames) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.LOCATION);
    cy.do(filtersPane.find(Button(LOCATION_LOOKUP_TRIGGER)).click());
    SelectLocationModal.waitLoading();
    SelectLocationModal.selectMultipleLocations(locationNames);
  },

  checkExistingPOLInReceivingList: (POL) => {
    cy.wait(4000);
    cy.expect(receivingResultsSection.find(MultiColumnListCell(POL)).exists());
  },

  checkTitleInReceivingList: (title, { shouldExist = true } = {}) => {
    const titleCell = receivingResultsSection.find(MultiColumnListCell(title));

    cy.expect(titleCell[shouldExist ? 'exists' : 'absent']());
  },

  addPiece: (displaySummary, copyNumber, enumeration, chronology) => {
    cy.expect(Accordion({ id: expectedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: expectedPiecesAccordionId }).find(actionsButton).click(),
      addPieceButton.click(),
      TextField('Display summary').fillIn(displaySummary),
      TextField('Copy number').fillIn(copyNumber),
      TextField('Enumeration').fillIn(enumeration),
      TextField('Chronology').fillIn(chronology),
      Checkbox('Create item').click(),
      Button('Save & close').click(),
    ]);
    InteractorsTools.checkCalloutMessage('The piece was successfully saved');
  },

  receiveWithoutDisplayOnHoldingPiece(displaySummary) {
    cy.do(pieceDetailsSection.find(TextField('Display summary')).fillIn(displaySummary));
    this.openDropDownInEditPieceModal();
    cy.do(Button('Quick receive').click());
    cy.wait(1000);
    InteractorsTools.checkCalloutMessage('The piece  was successfully received');
  },

  assertReceivingResults(titles = []) {
    if (!titles.length) {
      cy.expect(receivingResultsSection.find(HTML(including('No results found'))).exists());
      return;
    }
    titles.forEach((title) => {
      cy.expect(receivingResultsList.find(MultiColumnListCell({ content: title })).exists());
    });
    MultiColumnListHelper.assertRowCount(receivingResultsList, titles.length);
  },

  assertReceivingResultsCells(rowsConfig) {
    cy.expect(receivingResultsList.exists());
    MultiColumnListHelper.assertRowsCellsContent(receivingResultsList, rowsConfig);
    MultiColumnListHelper.assertRowCount(receivingResultsList, rowsConfig.length);
  },

  assertResetAllButtonState({ disabled }) {
    FiltersPaneHelper.assertResetAllButtonState(filtersPane, { disabled });
  },

  clickNextPage() {
    cy.do(receivingResultsSection.find(Button(COMMON_BUTTON_LABELS.NEXT)).click());
    MultiColumnListHelper.waitLoadingComplete(receivingResultsList);
  },

  clickPreviousPage() {
    cy.do(receivingResultsSection.find(Button(COMMON_BUTTON_LABELS.PREVIOUS)).click());
    MultiColumnListHelper.waitLoadingComplete(receivingResultsList);
  },

  assertResultsPage({ rowsCount, pagingText, isPreviousDisabled, isNextDisabled }) {
    MultiColumnListHelper.assertRowCount(receivingResultsList, rowsCount);
    cy.get('#receiving-results-pane [class*="prevNextPaginationContainer"] > div').should(
      ($text) => {
        expect($text.text().replace(/\s/g, ' ')).to.equal(pagingText);
      },
    );
    cy.expect([
      receivingResultsSection
        .find(Button(COMMON_BUTTON_LABELS.PREVIOUS))
        .has({ disabled: isPreviousDisabled }),
      receivingResultsSection
        .find(Button(COMMON_BUTTON_LABELS.NEXT))
        .has({ disabled: isNextDisabled }),
    ]);
  },

  assertFilterAccordions(labels = []) {
    FiltersPaneHelper.assertFilterAccordions(filtersPane, labels);
  },

  clearAllFilters() {
    FiltersPaneHelper.clearAllFilters(filtersPane);
    this.assertResetAllButtonState({ disabled: true });
  },

  verifyChooseFilterMessage() {
    cy.expect(
      receivingResultsSection.find(HTML(including(RESULTS_PANE_CHOOSE_FILTER_MESSAGE))).exists(),
    );
  },

  assertNoFiltersApplied() {
    this.assertResetAllButtonState({ disabled: true });
    this.verifyChooseFilterMessage();
  },

  clearFilter(filterLabel) {
    FiltersPaneHelper.clearFilter(filtersPane, filterLabel);
  },

  // User filters ("Created by", "Updated by", etc.): "Find user" link + "Select User" modal
  filterByUser(filterLabel, userName) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, filterLabel);
    cy.do(
      filtersPane
        .find(Section({ label: filterLabel }))
        .find(Button(matching(/^find user$/i)))
        .click(),
    );
    SelectUser.selectUser(userName);
    FiltersPaneHelper.waitForSearchCompleted(filtersPane);
  },

  // The selected user is shown as the full name ("Last, First") in a read-only field of the facet
  // Pass an empty userName to verify that no user is selected in the facet
  verifyUserFilterSelected(filterLabel, userName) {
    cy.expect(
      filtersPane
        .find(Section({ label: filterLabel }))
        .find(TextField({ value: userName ? including(userName) : '' }))
        .exists(),
    );
  },

  filterByVendor(vendor) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, RECEIVING_TITLE_FILTER_LABELS.VENDOR);
    cy.do(filtersPane.find(Button('Organization look-up')).click());
    SelectOrganizationModal.verifyModalView();
    SelectOrganizationModal.findOrganization(vendor);
    FiltersPaneHelper.waitForSearchCompleted(filtersPane);
  },

  // Date filters ("Received date", "Receipt due", etc.): From/To fields + Apply button
  filterByDateRange(filterLabel, { from, to } = {}) {
    FiltersPaneHelper.filterByDateRange(filtersPane, filterLabel, { from, to });
    FiltersPaneHelper.waitForSearchCompleted(filtersPane);
  },

  assertDateRangeFilterValues(filterLabel, { from, to } = {}) {
    FiltersPaneHelper.assertDateRangeFilterValues(filtersPane, filterLabel, { from, to });
  },

  verifyDateRangeFilterError(filterLabel, error) {
    cy.expect(
      filtersPane
        .find(Section({ label: filterLabel }))
        .find(HTML(including(error)))
        .exists(),
    );
  },

  assertCheckboxFilterValues(filterLabel, values, options) {
    FiltersPaneHelper.assertCheckboxFilterValues(filtersPane, filterLabel, values, options);
  },

  filterByCheckboxes(filterLabel, values, options) {
    FiltersPaneHelper.filterByCheckboxes(filtersPane, filterLabel, values, options);
  },

  filterBySelect(filterLabel, value) {
    FiltersPaneHelper.filterBySelect(filtersPane, filterLabel, value);
    FiltersPaneHelper.waitForSearchCompleted(filtersPane);
  },

  addPieceProcess: (caption, enumeration) => {
    cy.expect(Accordion({ id: expectedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: expectedPiecesAccordionId }).find(actionsButton).click(),
      addPieceButton.click(),
      addPieceModal.find(TextField('Caption')).fillIn(caption),
      addPieceModal.find(TextField('Enumeration')).fillIn(enumeration),
    ]);
  },

  addPieceInActions: () => {
    cy.expect(Accordion({ id: expectedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: expectedPiecesAccordionId }).find(actionsButton).click(),
      addPieceButton.click(),
    ]);
  },

  selectPiece: (caption) => {
    cy.do(Accordion({ id: expectedPiecesAccordionId }).find(MultiColumnListCell(caption)).click());
  },

  selectPieceInReceived: (caption) => {
    cy.do(Accordion({ id: 'received' }).find(MultiColumnListCell(caption)).click());
  },

  selectPieceByIndexInExpected: (indexNumber = 0) => {
    cy.do(
      Accordion({ id: expectedPiecesAccordionId })
        .find(MultiColumnListRow({ index: indexNumber }))
        .click(),
    );
  },

  quickReceivePiece: (enumeration) => {
    cy.do(Button('Quick receive').click());
    InteractorsTools.checkCalloutMessage(`The piece ${enumeration} was successfully received`);
  },

  quickReceivePieceFromDropdown: () => {
    cy.do(Button('Quick receive').click());
    InteractorsTools.checkCalloutMessage('The piece was successfully saved');
  },

  deleteItemPiece: () => {
    cy.do([
      Button('Delete').click(),
      Modal({ id: 'delete-piece-confirmation' }).find(Button('Delete item')).click(),
    ]);
  },

  receivePieceWithoutBarcode: (rowNumber = 0) => {
    const recievingFieldName = `receivedItems[${rowNumber}]`;
    cy.expect(Accordion({ id: expectedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: expectedPiecesAccordionId }).find(actionsButton).click(),
      receiveButton.click(),
      Checkbox({ name: `${recievingFieldName}.checked` }).clickInput(),
      receiveButton.click(),
    ]);
    InteractorsTools.checkCalloutMessage(receivingSuccessful);
  },

  receivePieceWithBarcode: (rowNumber, displaySummary) => {
    const recievingFieldName = `receivedItems[${rowNumber}]`;
    cy.expect(Accordion({ id: expectedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: expectedPiecesAccordionId }).find(actionsButton).click(),
      receiveButton.click(),
    ]);
    cy.expect([
      Button('Cancel').has({ disabled: false, visible: true }),
      receiveButton.has({ disabled: true, visible: true }),
    ]);
    cy.do([
      Checkbox({ name: `${recievingFieldName}.checked` }).clickInput(),
      TextField({ name: `${recievingFieldName}.displaySummary` }).fillIn(displaySummary),
    ]);
    cy.expect(receiveButton.has({ disabled: false, visible: true }));
    cy.do(receiveButton.click());
    InteractorsTools.checkCalloutMessage(receivingSuccessful);
  },

  receiveAndChangeLocation: ({
    rowNumber,
    displaySummary,
    institutionId,
    deleteAction = null,
    locations = [],
  }) => {
    const recievingFieldName = `receivedItems[${rowNumber}]`;
    cy.expect(Accordion({ id: expectedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: expectedPiecesAccordionId }).find(actionsButton).click(),
      receiveButton.click(),
      Checkbox({ name: `${recievingFieldName}.checked` }).clickInput(),
      TextField({ name: `${recievingFieldName}.displaySummary` }).fillIn(displaySummary),
      MultiColumnListRow({ indexRow: `row-${rowNumber}` })
        .find(Button('Create new holdings for location'))
        .click(),
    ]);
    cy.do([
      TextField({ id: 'input-record-search' }).fillIn(institutionId),
      Button('Search').click(),
      selectLocationsModal
        .find(MultiColumnListCell({ content: institutionId, row: 0, columnIndex: 0 }))
        .click(),
      receiveButton.click(),
    ]);

    if (deleteAction) {
      deleteHoldingsModalReceivingFullScreen.deleteHoldingsModal({
        action: deleteAction,
        locations,
      });
    }

    // Need to wait, while data will be loaded
    cy.wait(1000);
    InteractorsTools.checkCalloutMessage(receivingSuccessful);
  },

  checkReceived: (rowNumber, caption) => {
    cy.expect(
      Accordion({ id: receivedPiecesAccordionId })
        .find(MultiColumnListRow({ index: rowNumber }))
        .find(MultiColumnListCell({ content: caption }))
        .exists(),
    );
  },

  checkReceivedPiece: (rowNumber = 0, barcode) => {
    // Need to wait, while data will be loaded before start checking
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(2000);
    cy.expect([
      Accordion({ id: receivedPiecesAccordionId })
        .find(MultiColumnListRow({ index: rowNumber }))
        .find(MultiColumnListCell({ content: barcode }))
        .exists(),
      Accordion({ id: expectedPiecesAccordionId })
        .find(MultiColumnListCell({ content: barcode }))
        .absent(),
    ]);
  },

  unreceivePiece: (rowNumber = 0) => {
    const recievingFieldName = `receivedItems[${rowNumber}]`;
    cy.expect(Accordion({ id: receivedPiecesAccordionId }).exists());
    cy.do([
      Accordion({ id: receivedPiecesAccordionId }).find(actionsButton).click(),
      unreceiveButton.click(),
      Checkbox({ name: `${recievingFieldName}.checked` }).clickInput(),
      unreceiveButton.click(),
    ]);
    // Need to wait, while data will be loaded
    cy.wait(1000);
    InteractorsTools.checkCalloutMessage(ReceivingStates.pieceUnreceivedSuccessfully);
  },

  checkUnreceivedPiece: (caption) => {
    // Need to wait, while data will be loaded before start checking
    cy.wait(2000);
    cy.expect(
      Accordion({ id: expectedPiecesAccordionId })
        .find(MultiColumnListCell({ content: caption }))
        .exists(),
    );
  },

  checkIsPiecesCreated: (title) => {
    cy.wait(1000);
    cy.expect(
      Pane('Receiving')
        .find(receivingResultsList)
        .find(MultiColumnListCell({ content: title }))
        .exists(),
    );
  },

  selectReceivingItem: () => {
    cy.do(receivingResultsSection.find(Button({ href: including('/receiving') })).click());
  },

  selectInstanceInReceive: () => {
    cy.get('[data-testid="titleInstanceLink"]').click();
    cy.wait(6000);
  },

  selectPOLineInReceive: () => {
    cy.get('[data-testid="titlePOLineLink"]').click();
    cy.wait(6000);
  },

  selectInstanceLinkInReceive: () => {
    cy.do(Section({ id: 'pane-title-details' }).find(Link()).click());
  },

  selectPOLInReceive: (POLName) => {
    cy.do(receivingResultsSection.find(Link(POLName)).click());
  },

  selectConnectedInEditPiece: () => {
    cy.do(Link('Connected').click());
  },

  receiveFromExpectedSection: () => {
    cy.do([Section({ id: 'expected' }).find(actionsButton).click(), receiveButton.click()]);
  },
  clickActionsInUnreceivableSection: () => {
    cy.do(unreceivableSection.find(actionsButton).click());
  },
  selectExpectPieceInActionsMenu: () => {
    cy.do(expectButton.click());
  },
  checkActionsMenuOptionsInUnreceivableSection: () => {
    const dropdownMenu = DropdownMenu();
    const unrecievableMenuSection = dropdownMenu.find(
      Section({ id: 'unreceivable-pieces-menu-actions' }),
    );
    const filterMenuSection = dropdownMenu.find(
      Section({ id: 'unreceivable-pieces-filter-menu-section' }),
    );
    const showColumnsMenuSection = dropdownMenu.find(
      Section({ id: 'column-manager-unreceivable-pieces-list-columns-menu-section' }),
    );

    cy.expect(dropdownMenu.find(expectButton).exists());
    cy.expect(unrecievableMenuSection.find(HTML('Actions')).absent());
    cy.expect(filterMenuSection.find(HTML('Filter')).exists());
    cy.expect(showColumnsMenuSection.find(HTML('Show columns')).exists());

    [
      RECEIVING_RECEIVED_PIECE_FILTER_LABELS.SUPPLEMENTS,
      RECEIVING_RECEIVED_PIECE_FILTER_LABELS.NON_SUPPLEMENTS,
    ].forEach((label) => {
      cy.expect(filterMenuSection.find(Checkbox(label)).has({ checked: false }));
    });

    Object.values(UNRECEIVABLE_TABLE_COLUMN_HEADERS).forEach((label) => {
      cy.expect(showColumnsMenuSection.find(Checkbox(label)).has({ checked: true }));
    });
  },

  selectRecordInExpectedList: (rowNumber = 0) => {
    cy.do(
      Section({ id: 'expected' })
        .find(MultiColumnListRow({ indexRow: `row-${rowNumber}` }))
        .click(),
    );
  },

  varifyExpectedListIsEmpty: () => {
    cy.expect(Section({ id: 'expected' }).find(MultiColumnListRow()).absent());
  },

  selectRecordInReceivedList: (rowNumber = 0) => {
    cy.do(
      Section({ id: 'received' })
        .find(MultiColumnListRow({ indexRow: `row-${rowNumber}` }))
        .click(),
    );
  },

  selectRecordInUnreceivableList: (rowNumber = 0) => {
    cy.do(unreceivableSection.find(MultiColumnListRow({ indexRow: `row-${rowNumber}` })).click());
  },

  varifyReceivedListIsEmpty: () => {
    cy.expect(Section({ id: 'received' }).find(MultiColumnListRow()).absent());
  },

  openDropDownInEditPieceModal: () => {
    cy.do(Button({ dataTestID: 'dropdown-trigger-button' }).click());
  },

  quickReceiveInEditPieceModal() {
    this.openDropDownInEditPieceModal();
    cy.do(Button('Quick receive').click());
    InteractorsTools.checkCalloutMessage('The piece  was successfully received');
  },

  unreceiveInEditPieceModal() {
    this.openDropDownInEditPieceModal();
    cy.do(Button('Unreceive').click());
    InteractorsTools.checkCalloutMessage(ReceivingStates.pieceUnreceivedSuccessfully);
  },

  receiveFromExpectedSectionWithClosePOL: () => {
    cy.do([
      Section({ id: 'expected' }).find(actionsButton).click(),
      receiveButton.click(),
      Button('Continue').click(),
    ]);
  },

  unreceiveFromReceivedSection: () => {
    cy.do([Section({ id: 'received' }).find(actionsButton).click(), unreceiveButton.click()]);
  },

  selectLinkFromResultsList: () => {
    cy.do(MultiColumnList({ id: 'receivings-list' }).find(Link()).click());
  },

  receiveAll: () => {
    cy.do([selectAllPiecesCheckbox.clickInput(), receiveButton.click()]);
    InteractorsTools.checkCalloutMessage(receivingSuccessful);
  },

  unreceiveAll: () => {
    cy.do([selectAllPiecesCheckbox.clickInput(), unreceiveButton.click()]);
    InteractorsTools.checkCalloutMessage(ReceivingStates.pieceUnreceivedSuccessfully);
  },

  clickOnInstance: () => {
    cy.do([Button('Collapse all').click(), rootsection.find(Link()).click()]);
  },

  clickOnPOLnumber: (PolNumber) => {
    cy.do([rootsection.find(Link(PolNumber)).click()]);
  },

  quickReceivePieceAdd: () => {
    cy.do(Button('Quick receive').click());
    cy.wait(4000);
  },

  fillInCopyNumberInAddPieceModal: (copynumber) => {
    cy.wait(4000);
    cy.do(TextField({ name: 'copyNumber' }).fillIn(copynumber));
  },

  receiveAllPhysicalItemsWithBarcodes: (firstBarcode, secondBarcode) => {
    cy.do([
      Checkbox({ name: 'receivedItems[0].checked' }).clickInput(),
      TextField({ name: 'receivedItems[0].barcode' }).fillIn(firstBarcode),
      Checkbox({ name: 'receivedItems[1].checked' }).clickInput(),
      TextField({ name: 'receivedItems[1].barcode' }).fillIn(secondBarcode),
      receiveButton.click(),
    ]);
    InteractorsTools.checkCalloutMessage(receivingSuccessful);
  },

  verifyDetailsOpened: () => {
    cy.expect([rootsection.exists(), Accordion({ id: expectedPiecesAccordionId }).exists()]);
  },

  verifyRequestIsCreated: () => {
    cy.expect(
      Accordion({ id: expectedPiecesAccordionId })
        .find(MultiColumnListCell({ columnIndex: 11, content: 'Yes' }))
        .exists(),
    );
  },

  verifyOpenedRequestsModal: (inctanceTitle, itemBarcode) => {
    cy.expect([
      openedRequestModal.exists(),
      openedRequestModal.find(HTML(including('The following item has an open request'))).exists(),
      openedRequestModal.find(HTML(including(`${inctanceTitle}:`))).exists(),
      openedRequestModal.find(HTML(including(`Barcode (${itemBarcode})`))).exists(),
      openedRequestModal.find(Button('Close')).has({ disabled: false, visible: true }),
    ]);
  },

  closeOpenedRequestModal: () => {
    cy.do(openedRequestModal.find(Button('Close')).click());
    cy.expect(openedRequestModal.absent());
  },

  openRoutingList: (name) => {
    cy.do(routingListSection.find(MultiColumnListCell(name)).find(Link()).click());
  },

  verifyRoutingListExists: (name) => {
    cy.expect(Section({ id: 'routing-list' }).find(MultiColumnListCell(name)).exists());
  },

  verifyRoutingListAbsent: (name) => {
    cy.expect(Section({ id: 'routing-list' }).find(MultiColumnListCell(name)).absent());
  },

  openRoutingListsAccordionSection: () => {
    cy.do(Button({ id: 'accordion-toggle-button-routing-list' }).click());
  },

  addRoutingListIsDisabled() {
    cy.do(routingListSection.find(actionsButton).click());
    cy.get('[class^=overlay-]')
      .find('[data-test-routing-list-button="true"]')
      .should('have.attr', 'disabled');
  },

  addRoutingListButtonExist: () => {
    cy.expect([addRoutingListButton.exists(), addRoutingListButton.has({ disabled: false })]);
  },

  clickAddRoutingListButton: () => {
    cy.do(addRoutingListButton.click());
  },

  addRoutingListByActions: () => {
    cy.do([routingListSection.find(actionsButton).click(), Button('Add routing list').click()]);
  },

  verifyRoutingListWarning() {
    cy.expect(rootsection.find(HTML(including('This title has routing.'))).exists());
  },

  checkAssignedUsersInRoutingList(usernames = [], options = {}) {
    const { rowIndex = 0 } = options;

    // Always use index-based selection to avoid multiple element matching
    const targetRow = routingListSection.find(MultiColumnListRow({ index: rowIndex }));

    if (usernames.length === 0) {
      // Check for empty users column
      cy.expect(targetRow.find(MultiColumnListCell({ column: 'Users' })).has({ content: '' }));
      return;
    }

    // For single user, check directly
    if (usernames.length === 1) {
      cy.expect(
        targetRow
          .find(MultiColumnListCell({ column: 'Users' }))
          .has({ content: including(usernames[0]) }),
      );
      return;
    }

    // For multiple users, verify each username is present in the content
    usernames.forEach((username) => {
      cy.expect(
        targetRow
          .find(MultiColumnListCell({ column: 'Users' }))
          .has({ content: including(username) }),
      );
    });
  },

  checkNoRoutingListsText() {
    cy.get('#routing-list').should('contain.text', 'No routing lists');
  },

  getPiecesViaApi(poLineId) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: 'orders/pieces',
        searchParams: {
          query: `poLineId==${poLineId}`,
        },
      })
      .then(({ body }) => body?.pieces || []);
  },

  receivePieceViaApi({ poLineId, pieces, tenantId }) {
    return this.getPiecesViaApi(poLineId).then((allPieces) => {
      const checkInPieces = pieces.map((currentPiece) => {
        const piece = allPieces.find((p) => p.id === currentPiece.id);

        return {
          // receiveToNewHolding is used to receive a piece into a new holding
          // if true, a new holding will be created at the specified location
          id: piece.id,
          holdingId: currentPiece.receiveToNewHolding ? null : piece.holdingId,
          locationId: currentPiece.receiveToNewHolding ? currentPiece.locationId : piece.locationId,
          accessionNumber: currentPiece.accessionNumber || piece.accessionNumber,
          barcode: currentPiece.barcode || piece.barcode,
          callNumber: currentPiece.callNumber || piece.callNumber,
          chronology: currentPiece.chronology || piece.chronology,
          comment: currentPiece.comment || piece.comment,
          copyNumber: currentPiece.copyNumber || piece.copyNumber,
          enumeration: currentPiece.enumeration || piece.enumeration,
          displaySummary: currentPiece.displaySummary || piece.displaySummary,
          displayOnHolding:
            currentPiece.displayOnHolding !== undefined
              ? currentPiece.displayOnHolding
              : piece.displayOnHolding,
          displayToPublic:
            currentPiece.displayToPublic !== undefined
              ? currentPiece.displayToPublic
              : piece.displayToPublic,
          receiptDate: currentPiece.receiptDate || piece.receiptDate,
          sequenceNumber: piece.sequenceNumber,
          supplement:
            currentPiece.supplement !== undefined ? currentPiece.supplement : piece.supplement,
          ...(tenantId || currentPiece.receivingTenantId
            ? { receivingTenantId: tenantId || currentPiece.receivingTenantId }
            : {}),
        };
      });

      return cy.okapiRequest({
        method: 'POST',
        path: 'orders/check-in',
        body: {
          toBeCheckedIn: [{ poLineId, checkedIn: checkInPieces.length, checkInPieces }],
          totalRecords: checkInPieces.length,
        },
        isDefaultSearchParamsRequired: false,
      });
    });
  },

  unreceivePiecesViaApi({ poLineId, pieceIds }) {
    const receivedItems = pieceIds.map((pieceId) => ({
      pieceId,
      itemStatus: ITEM_STATUS_NAMES.ON_ORDER,
    }));

    return cy.okapiRequest({
      method: 'POST',
      path: 'orders/receive',
      body: {
        toBeReceived: [{ poLineId, received: receivedItems.length, receivedItems }],
        totalRecords: receivedItems.length,
      },
      isDefaultSearchParamsRequired: false,
    });
  },

  getTitleByPoLineNumberViaApi(poLineNumber) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: 'orders/titles',
        searchParams: {
          query: `(((poLine.poLineNumber==*${poLineNumber}*)))`,
        },
      })
      .then(({ body }) => body?.titles?.[0]);
  },

  parsePOLformatToPieceFormat(format) {
    switch (format) {
      case 'Physical Resource':
        return 'Physical';
      case 'Electronic Resource':
        return 'Electronic';
      case 'P/E Mix':
        return 'Physical';
      case 'Other':
        return 'Other';
      default:
        return 'Physical';
    }
  },

  addPieceViaApi(
    { poLineId, poLineNumber, format, holdingId, searchParams = {} },
    otherParams = {},
  ) {
    return this.getTitleByPoLineNumberViaApi(poLineNumber).then((titleResponse) => {
      const titleId = titleResponse.id;
      const sequenceNumber = titleResponse.sequenceNumber;
      return cy.okapiRequest({
        method: 'POST',
        path: 'orders/pieces',
        searchParams,
        isDefaultSearchParamsRequired: false,
        body: {
          poLineId,
          titleId,
          format: this.parsePOLformatToPieceFormat(format),
          holdingId: holdingId || null,
          sequenceNumber,
          receiptDate: titleResponse.expectedReceiptDate ? titleResponse.expectedReceiptDate : '',
          ...otherParams,
        },
      });
    });
  },

  clickNewTitleOption() {
    this.expandActionsDropdown();
    cy.do(Button('New').click());
  },

  clickTitleLookUpButton() {
    cy.do(titleLookUpButton.click());
  },

  clickPOLNumberLookUpButton() {
    cy.do(Button(POL_LOOKUP_TRIGGER).click());
  },

  fillTitleLookup(titleName) {
    cy.do(titleLookUpButton.click());
    cy.expect(Modal('Select instance').exists());
    // "Held by" filter is selected by default on ECS member tenants
    InventoryInstanceSelectInstanceModal.clearDefaultHeldbyFilter();
    cy.do([
      Modal('Select instance')
        .find(TextField({ name: 'query' }))
        .fillIn(titleName),
      Modal('Select instance').find(Button('Search')).click(),
    ]);
    cy.wait(2000);
    cy.do(
      Modal('Select instance')
        .find(MultiColumnListRow({ index: 0 }))
        .click(),
    );
  },

  fillPOLNumberLookup(polNumber) {
    cy.do(Button('POL number look-up').click());
    cy.wait(1000);
    SelectOrderLinesModal.searchByName(polNumber);
    cy.wait(2000);
    cy.do(
      Modal('Select order lines')
        .find(MultiColumnListRow({ index: 0 }))
        .click(),
    );
  },

  checkAcquisitionUnitsDropdown(auName, shouldExist = false) {
    cy.do(acquisitionUnitsDropdown.click());
    cy.wait(500);
    if (shouldExist) {
      cy.expect(acquisitionUnitsDropdownItems.find(HTML(including(auName))).exists());
    } else {
      cy.expect(acquisitionUnitsDropdownItems.find(HTML(including(auName))).absent());
    }
    cy.get('body').click(0, 0);
  },

  clickSaveAndCloseInNewTitle(titleName, polNumber) {
    cy.wait(1000);
    cy.do(Button('Save & close').click());
    if (titleName && polNumber) {
      InteractorsTools.checkCalloutMessage(
        `The title ${titleName} has been successfully added for PO line ${polNumber}`,
      );
    }
  },

  expandTitleInformationAccordion() {
    cy.do(Accordion({ id: 'information' }).clickHeader());
  },

  verifyNewTitlePageOpened() {
    cy.expect(Section({ id: 'pane-title-form' }).exists());
  },

  getTitleByPoLineIdViaApi(poLineId) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: 'orders/titles',
        searchParams: {
          query: `poLineId==${poLineId}`,
        },
      })
      .then(({ body }) => (body?.titles?.length > 0 ? body.titles[0] : null));
  },

  updateTitleViaApi(title) {
    return cy.okapiRequest({
      method: 'PUT',
      path: `orders/titles/${title.id}`,
      body: title,
    });
  },

  getExistingInstanceTitle() {
    return cy
      .okapiRequest({
        path: 'inventory/instances',
        searchParams: {
          query: 'title="*" sortby title',
          limit: 100,
        },
      })
      .then((response) => {
        const simpleInstance = response.body.instances.find(
          (inst) => /^[a-zA-Z0-9\s]+$/.test(inst.title) && inst.title.length < 50,
        );
        return simpleInstance?.title || response.body.instances[0]?.title || 'Default Title';
      });
  },
  resetFilters: () => {
    cy.get('[data-testid="reset-button"]')
      .invoke('is', ':enabled')
      .then((state) => {
        if (state) {
          cy.do(resetButton.click());
          cy.wait(500);
          cy.expect(resetButton.is({ disabled: true }));
        }
      });
  },

  /* Request interceptors */
  interceptGetReceivingTitles() {
    cy.intercept('GET', '/orders/titles*').as('waiterForReceivingTitlesQueryCompleted');
  },
  waitForReceivingTitlesQueryCompleted() {
    cy.wait('@waiterForReceivingTitlesQueryCompleted');
  },

  checkPurchaseOrderClosedWarning({ reason, isDisplayed = true } = {}) {
    const message = ReceivingStates.purchaseOrderClosedWarning({ reason });

    if (isDisplayed) {
      cy.expect(rootsection.find(Warning({ message: including(message) })).exists());
    } else {
      cy.expect(rootsection.find(HTML(including(message))).absent());
    }
  },
};
