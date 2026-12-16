import {
  Badge,
  Button,
  Section,
  KeyValue,
  including,
  not,
  MultiColumnListCell,
  MultiColumnListRow,
  Link,
  PaneHeader,
  MultiColumnList,
  Checkbox,
  DropdownMenu,
  MetaSection,
  Spinner,
  TextField,
} from '../../../../interactors';
import {
  COMMON_BUTTON_LABELS,
  DEFAULT_WAIT_TIME,
  EXPECTED_TABLE_COLUMN_HEADERS,
  RECEIVED_TABLE_COLUMN_HEADERS,
  RECEIVING_BOUND_ITEMS_COLUMN_LABELS,
  THE_LIST_CONTAINS_NO_ITEMS,
  UNRECEIVABLE_TABLE_COLUMN_HEADERS,
  RECEIVING_TITLE_ACCORDION_NAMES,
} from '../../constants';
import { ItemRecordView } from '../inventory';
import InventoryInstance from '../inventory/inventoryInstance';
import MultiColumnListHelper from '../multiColumnList';
import OrderLineDetails from '../orders/orderLineDetails';
import EditPieceModal from './modals/editPieceModal';
import ReceivingEditForm from './receivingEditForm';
import ReceivingsListEditForm from './receivingsListEditForm';

const receivingDetailsSection = Section({ id: 'pane-title-details' });
const receinvingDetailsHeader = PaneHeader({ id: 'paneHeaderpane-title-details' });
const instanceDetailsLink = receivingDetailsSection.find(
  Link({ href: including('/inventory/view/') }),
);
const titleInformationSection = receivingDetailsSection.find(Section({ id: 'information' }));
const orderLineDetailsSection = receivingDetailsSection.find(Section({ id: 'polDetails' }));
const expectedSection = receivingDetailsSection.find(Section({ id: 'expected' }));
const expectedActionsButton = expectedSection.find(Button('Actions'));
const receivedSection = receivingDetailsSection.find(Section({ id: 'received' }));
const unreceivableSection = receivingDetailsSection.find(Section({ id: 'unreceivable' }));
const routingListSection = receivingDetailsSection.find(Section({ id: 'routing-list' }));
const routingListAccordionButton = Button({ id: 'accordion-toggle-button-routing-list' });
const expectedRowsSelector = '#expected [class*="mclRowFormatterContainer"]';
const receivedRowsSelector = '#received [class*="mclRowFormatterContainer"]';
const unreceivableRowsSelector = '#unreceivable [class*="mclRowFormatterContainer"]';

const boundItemsAccordion = Section({ id: 'boundItems' });
const boundItemsList = MultiColumnList({ id: 'bound-items-list' });
const expectedPiecesList = expectedSection.find(MultiColumnList());
const receivedPiecesList = receivedSection.find(MultiColumnList());

const piecesAccordions = {
  [RECEIVING_TITLE_ACCORDION_NAMES.EXPECTED]: {
    section: expectedSection,
    showColumnsMenuSection: Section({ id: 'expected-pieces-columns-menu-section' }),
  },
  [RECEIVING_TITLE_ACCORDION_NAMES.RECEIVED]: {
    section: receivedSection,
    showColumnsMenuSection: Section({ id: 'received-pieces-columns-menu-section' }),
  },
  [RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE]: {
    section: unreceivableSection,
    showColumnsMenuSection: Section({
      id: 'column-manager-unreceivable-pieces-list-columns-menu-section',
    }),
  },
};

const ADD_PIECE_BUTTON_LABEL = 'Add piece';

const buttons = {
  Actions: receinvingDetailsHeader.find(Button('Actions')),
  Edit: Button('Edit'),
  'Remove from package': Button('Remove from package'),
  'Collapse all': receivingDetailsSection.find(Button('Collapse all')),
};

export default {
  waitLoading(ms = DEFAULT_WAIT_TIME) {
    cy.wait(ms);
    cy.expect(receivingDetailsSection.exists());
  },
  checkTitlePaneIsDisplayed(title) {
    cy.expect(receivingDetailsSection.exists());
    if (title) {
      cy.expect(receinvingDetailsHeader.has({ text: including(title) }));
    }
  },
  checkButtonsConditions(fields = []) {
    fields.forEach(({ label, conditions }) => {
      cy.expect(buttons[label].has(conditions));
    });
  },
  checkReceivingDetails({ information = [], orderLineDetails = [], expected, received } = {}) {
    cy.expect(titleInformationSection.exists());
    information.forEach(({ key, value }) => {
      cy.expect(titleInformationSection.find(KeyValue(key)).has({ value: including(value) }));
    });

    cy.expect(orderLineDetailsSection.exists());
    orderLineDetails.forEach(({ key, value }) => {
      cy.expect(orderLineDetailsSection.find(KeyValue(key)).has({ value: including(value) }));
    });

    cy.expect(expectedSection.exists());
    if (expected) {
      this.checkExpectedTableContent(expected);
    }

    cy.expect(receivedSection.exists());
    if (received) {
      this.checkReceivedTableContent(received);
    }
  },
  expandTitleInformationAccordion() {
    cy.do(
      titleInformationSection.find(Button({ id: 'accordion-toggle-button-information' })).click(),
    );
  },
  verifyTitleInformationAccordionExpanded(isExpanded = true) {
    cy.expect(
      Button({ id: 'accordion-toggle-button-information' }).has({
        ariaExpanded: isExpanded ? 'true' : 'false',
      }),
    );
  },
  verifyTitleInformationClaimingDetails({ claimingActive, claimingInterval } = {}) {
    if (claimingActive !== undefined) {
      cy.expect(
        titleInformationSection
          .find(Checkbox({ disabled: true }))
          .has({ checked: claimingActive, disabled: true }),
      );
    }
    if (claimingInterval !== undefined) {
      cy.expect(
        titleInformationSection
          .find(KeyValue('Claiming interval'))
          .has({ value: including(claimingInterval) }),
      );
    }
  },
  toggleMetadataAccordion(isOpen = true) {
    const metaSection = titleInformationSection.find(MetaSection());

    cy.do(metaSection.clickHeader());
    cy.expect(metaSection.has({ open: isOpen }));
  },
  verifyMetadataContent(metadata = {}) {
    Object.entries(metadata).forEach(([key, value]) => {
      if (value) {
        cy.expect(titleInformationSection.find(MetaSection({ [key]: including(value) })).exists());
      }
    });
  },
  verifyAcquisitionUnitInTitleInformation(acquisitionUnitName, shouldExist = true) {
    cy.do(
      titleInformationSection.find(Button({ id: 'accordion-toggle-button-information' })).click(),
    );
    cy.wait(1000);
    if (shouldExist) {
      cy.expect(
        titleInformationSection
          .find(KeyValue('Acquisition units'))
          .has({ value: including(acquisitionUnitName) }),
      );
    } else {
      cy.expect(
        titleInformationSection
          .find(KeyValue('Acquisition units'))
          .has({ value: not(including(acquisitionUnitName)) }),
      );
    }
  },
  verifyAcquisitionUnitNotSpecified() {
    cy.expect(
      titleInformationSection.find(KeyValue('Acquisition units')).has({ value: 'No value set-' }),
    );
  },
  closeDetailsPane() {
    cy.do(receinvingDetailsHeader.find(Button({ icon: 'times' })).click());
  },
  verifyExpectedRecordsCount(expectedCount) {
    if (expectedCount === 0) {
      cy.expect(expectedSection.has({ text: including(THE_LIST_CONTAINS_NO_ITEMS) }));
    } else {
      cy.get(expectedRowsSelector).should('have.length', expectedCount);
    }
  },
  verifyReceivedRecordsCount(receivedCount) {
    if (receivedCount === 0) {
      cy.expect(receivedSection.has({ text: including(THE_LIST_CONTAINS_NO_ITEMS) }));
    } else {
      cy.get(receivedRowsSelector).should('have.length', receivedCount);
    }
  },
  verifyUnreceivableRecordsCount(unreceivableCount) {
    if (unreceivableCount === 0) {
      cy.expect(unreceivableSection.has({ text: including(THE_LIST_CONTAINS_NO_ITEMS) }));
    } else {
      cy.get(unreceivableRowsSelector).should('have.length', unreceivableCount);
    }
  },
  checkApiErrorResponse(
    interception,
    { expectedStatus, expectedErrorCode, expectedErrorMessage } = {},
  ) {
    expect(interception.response.statusCode).to.equal(expectedStatus);

    if (expectedErrorCode) {
      expect(interception.response.body.errors[0].code).to.equal(expectedErrorCode);
    }
    if (expectedErrorMessage) {
      expect(interception.response.body.errors[0].message).to.equal(expectedErrorMessage);
    }
  },

  assertExpectedPiecesTotalCount(totalCount) {
    cy.expect(expectedPiecesList.has({ totalCount }));
  },

  assertReceivedPiecesTotalCount(totalCount) {
    cy.expect(receivedPiecesList.has({ totalCount }));
  },

  // record.rowIndex - optional row to check (e.g. from getExpectedRowIndexByContent), defaults to array position
  checkExpectedTableContent(records = []) {
    records.forEach((record, index) => {
      if (record.sequence) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.SEQUENCE,
              }),
            )
            .has({ content: including(record.sequence) }),
        );
      }
      if (record.holdingsLocation) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.HOLDINGS_LOCATION,
              }),
            )
            .has({ content: including(record.holdingsLocation) }),
        );
      }
      if (record.displayToPublic !== undefined) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.DISPLAY_TO_PUBLIC,
              }),
            )
            .find(Checkbox({ disabled: true }))
            .has({ checked: record.displayToPublic, disabled: true }),
        );
      }
      if (record.status) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.STATUS,
              }),
            )
            .has({ content: including(record.status) }),
        );
      }
      if (record.copyNumber) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.COPY_NUMBER,
              }),
            )
            .has({ content: including(record.copyNumber) }),
        );
      }
      if (record.displaySummary) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.DISPLAY_SUMMARY,
              }),
            )
            .has({ content: including(record.displaySummary) }),
        );
      }
      if (record.enumeration) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.ENUMERATION,
              }),
            )
            .has({ content: including(record.enumeration) }),
        );
      }
      if (record.chronology) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.CHRONOLOGY,
              }),
            )
            .has({ content: including(record.chronology) }),
        );
      }
      if (record.comment) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.COMMENT,
              }),
            )
            .has({ content: including(record.comment) }),
        );
      }
      if (record.format) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.PIECE_FORMAT,
              }),
            )
            .has({ content: including(record.format) }),
        );
      }
      if (record.expectedReceiptDate) {
        cy.expect(
          expectedSection
            .find(
              MultiColumnListCell({
                row: record.rowIndex ?? index,
                column: EXPECTED_TABLE_COLUMN_HEADERS.EXPECTED_RECEIPT_DATE,
              }),
            )
            .has({ content: record.expectedReceiptDate }),
        );
      }
    });

    if (!records.length) {
      cy.expect(expectedSection.has({ text: including(THE_LIST_CONTAINS_NO_ITEMS) }));
    }
  },
  // rowContent - any text of the piece row, e.g. piece format
  getExpectedRowIndexByContent(rowContent) {
    return cy
      .then(() =>
        expectedSection
          .find(MultiColumnListRow({ isContainer: true, content: including(rowContent) }))
          .rowIndexInParent(),
      )
      .then((rowIndex) => Number(rowIndex.replace('row-', '')));
  },
  checkExpectedPieceStatus(displaySummary, status) {
    cy.expect(
      expectedSection
        .find(MultiColumnListRow({ content: including(displaySummary), isContainer: false }))
        .find(MultiColumnListCell({ column: EXPECTED_TABLE_COLUMN_HEADERS.STATUS }))
        .has({ content: status }),
    );
  },
  checkReceivedPiecesPresent(barcodes = []) {
    barcodes.forEach((barcode) => {
      cy.expect(
        receivedPiecesList
          .find(MultiColumnListRow({ content: including(barcode), isContainer: false }))
          .exists(),
      );
    });
  },
  checkReceivedTableContent(records = []) {
    records.forEach((record, index) => {
      if (record.sequence) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.SEQUENCE,
              }),
            )
            .has({ content: including(record.sequence) }),
        );
      }
      if (record.barcode) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({ row: index, column: RECEIVED_TABLE_COLUMN_HEADERS.BARCODE }),
            )
            .has({ content: including(record.barcode) }),
        );
      }
      if (record.format) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.PIECE_FORMAT,
              }),
            )
            .has({ content: including(record.format) }),
        );
      }
      if (record.displaySummary) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.DISPLAY_SUMMARY,
              }),
            )
            .has({ content: including(record.displaySummary) }),
        );
      }
      if (record.copyNumber) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.COPY_NUMBER,
              }),
            )
            .has({ content: including(record.copyNumber) }),
        );
      }
      if (record.enumeration) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.ENUMERATION,
              }),
            )
            .has({ content: including(record.enumeration) }),
        );
      }
      if (record.chronology) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({ row: index, column: RECEIVED_TABLE_COLUMN_HEADERS.CHRONOLOGY }),
            )
            .has({ content: including(record.chronology) }),
        );
      }
      if (record.comment) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({ row: index, column: RECEIVED_TABLE_COLUMN_HEADERS.COMMENT }),
            )
            .has({ content: including(record.comment) }),
        );
      }
      if (record.receivedDate) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.RECEIVED_DATE,
              }),
            )
            .has({ content: including(record.receivedDate) }),
        );
      }
      if (record.holdingsLocation) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.HOLDINGS_LOCATION,
              }),
            )
            .has({ content: including(record.holdingsLocation) }),
        );
      }
      if (record.displayToPublic !== undefined) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.DISPLAY_TO_PUBLIC,
              }),
            )
            .find(Checkbox({ disabled: true }))
            .has({ checked: record.displayToPublic, disabled: true }),
        );
      }
      if (record.request) {
        cy.expect(
          receivedSection
            .find(
              MultiColumnListCell({
                row: index,
                column: RECEIVED_TABLE_COLUMN_HEADERS.REQUEST,
              }),
            )
            .has({ content: including(record.request) }),
        );
      }
    });

    if (!records.length) {
      cy.expect(receivedSection.has({ text: including(THE_LIST_CONTAINS_NO_ITEMS) }));
    }
  },
  checkUnreceivableTableContent(records = []) {
    records.forEach((record, index) => {
      if (record.sequence) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.SEQUENCE,
              }),
            )
            .has({ content: including(record.sequence) }),
        );
      }
      if (record.holdingsLocation) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.HOLDINGS_LOCATION,
              }),
            )
            .has({ content: including(record.holdingsLocation) }),
        );
      }
      if (record.displayToPublic !== undefined) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.DISPLAY_TO_PUBLIC,
              }),
            )
            .find(Checkbox({ disabled: true }))
            .has({ checked: record.displayToPublic, disabled: true }),
        );
      }
      if (record.barcode) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.BARCODE,
              }),
            )
            .has({ content: including(record.barcode) }),
        );
      }
      if (record.displaySummary) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.DISPLAY_SUMMARY,
              }),
            )
            .has({ content: including(record.displaySummary) }),
        );
      }
      if (record.copyNumber) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.COPY_NUMBER,
              }),
            )
            .has({ content: including(record.copyNumber) }),
        );
      }
      if (record.enumeration) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.ENUMERATION,
              }),
            )
            .has({ content: including(record.enumeration) }),
        );
      }
      if (record.chronology) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.CHRONOLOGY,
              }),
            )
            .has({ content: including(record.chronology) }),
        );
      }
      if (record.comment) {
        cy.expect(
          unreceivableSection
            .find(
              MultiColumnListCell({
                row: index,
                column: UNRECEIVABLE_TABLE_COLUMN_HEADERS.COMMENT,
              }),
            )
            .has({ content: including(record.comment) }),
        );
      }
    });

    if (!records.length) {
      cy.expect(unreceivableSection.has({ text: including(THE_LIST_CONTAINS_NO_ITEMS) }));
    }
  },
  openEditPieceModal({ row = 0, section = 'Expected', displaySummary, barcode } = {}) {
    const isExpected = section === 'Expected';
    const pieceSection =
      { Expected: expectedSection, Unreceivable: unreceivableSection }[section] || receivedSection;
    let itemEdit = pieceSection.find(
      MultiColumnListCell({ row, column: isExpected ? 'Display summary' : 'Barcode' }),
    );

    if (displaySummary) {
      itemEdit = pieceSection.find(
        MultiColumnListCell({ column: 'Display summary', content: displaySummary }),
      );
    }

    if (barcode) {
      itemEdit = pieceSection.find(MultiColumnListCell({ column: 'Barcode', content: barcode }));
    }

    cy.do(itemEdit.click());

    return EditPieceModal;
  },
  openEditPieceModalByFormat(pieceFormat) {
    cy.do(
      expectedSection
        .find(
          MultiColumnListCell({
            column: EXPECTED_TABLE_COLUMN_HEADERS.PIECE_FORMAT,
            content: pieceFormat,
          }),
        )
        .click(),
    );
    EditPieceModal.waitLoading();

    return EditPieceModal;
  },
  openReceivingEditForm() {
    cy.do([buttons.Actions.click(), buttons.Edit.click()]);
    ReceivingEditForm.waitLoading();

    return ReceivingEditForm;
  },
  clickRemoveFromPackageOption() {
    cy.do([buttons.Actions.click(), buttons['Remove from package'].click()]);
  },
  verifyRemoveFromPackageOptionDisplayed(isDisplayed = true) {
    cy.do(buttons.Actions.click());
    cy.expect(buttons['Remove from package'][isDisplayed ? 'exists' : 'absent']());
  },
  editReceivingItem() {
    cy.do([buttons.Edit.click()]);
    ReceivingEditForm.waitLoading();
  },
  verifyEditButtonState({ disabled = true } = {}) {
    cy.do(buttons.Actions.click());
    cy.expect(buttons.Edit.has({ disabled }));
    cy.do(buttons.Actions.click());
  },
  verifyEditButtonAbsent() {
    cy.get('#paneHeaderpane-title-details').then(($header) => {
      if ($header.find('button:contains("Actions")').length) {
        cy.do(buttons.Actions.click());
      }
    });
    cy.expect(buttons.Edit.absent());
  },
  verifyAddPieceButtonAbsent() {
    cy.do(expectedActionsButton.click());
    cy.expect(Button(ADD_PIECE_BUTTON_LABEL).absent());
  },
  openReceiveListEditForm({ isOrderClosed = false } = {}) {
    cy.do([expectedActionsButton.click(), Button('Receive').click()]);

    // For a closed order the "Order closed" modal appears before the form
    if (!isOrderClosed) {
      ReceivingsListEditForm.waitLoading();
    }

    return ReceivingsListEditForm;
  },
  openInstanceDetails() {
    cy.do(instanceDetailsLink.click());
    InventoryInstance.waitInventoryLoading();

    return InventoryInstance;
  },
  openInstanceDetailsByTitle(instanceTitle) {
    cy.do(receivingDetailsSection.find(Link(instanceTitle)).click());
    InventoryInstance.waitInventoryLoading();
  },
  openOrderLineDetails() {
    cy.do(orderLineDetailsSection.find(KeyValue('POL number')).find(Link()).click());
    OrderLineDetails.waitLoading();

    return OrderLineDetails;
  },

  checkRoutingListSectionExpanded(isExpanded = true) {
    cy.expect(routingListAccordionButton.has({ ariaExpanded: isExpanded ? 'true' : 'false' }));
  },

  expandRoutingListAccordion() {
    cy.do(routingListAccordionButton.click());
  },
  checkRoutingListSectionCounter(count) {
    cy.expect(routingListSection.find(Badge()).has({ text: count }));
  },

  checkAccordionPosition({ previousAccordionLabel, targetAccordionLabel, nextAccordionLabel }) {
    cy.get('#pane-title-details [id^="accordion-toggle-button-"]').then((accordions) => {
      const labels = [...accordions].map((accordionButton) => accordionButton.textContent.trim());
      const prevIndex = labels.findIndex((label) => label.includes(previousAccordionLabel));
      const targetIndex = labels.findIndex((label) => label.includes(targetAccordionLabel));
      const nextIndex = labels.findIndex((label) => label.includes(nextAccordionLabel));

      expect(targetIndex).to.equal(prevIndex + 1);
      expect(targetIndex).to.equal(nextIndex - 1);
    });
  },

  checkRoutingListTableContent(records = []) {
    records.forEach((record, index) => {
      if (record.name) {
        cy.expect(
          routingListSection
            .find(MultiColumnListCell({ row: index, column: 'Name' }))
            .has({ content: including(record.name) }),
        );
      }
      if (record.notes) {
        cy.expect(
          routingListSection
            .find(MultiColumnListCell({ row: index, column: 'Notes' }))
            .has({ content: including(record.notes) }),
        );
      }
      if (record.users) {
        const users = Array.isArray(record.users) ? record.users.join(', ') : record.users;
        cy.expect(
          routingListSection
            .find(MultiColumnListCell({ row: index, column: 'Users' }))
            .has({ content: including(users) }),
        );
      }
    });
  },

  assertBoundItemsListCount(expectedCount) {
    cy.expect(boundItemsList.has({ rowCount: expectedCount }));
  },

  assertBoundItemsListColumns() {
    const { BARCODE, STATUS, DISPLAY_SUMMARY, CALL_NUMBER } = RECEIVING_BOUND_ITEMS_COLUMN_LABELS;

    cy.expect(boundItemsList.has({ columns: [BARCODE, STATUS, DISPLAY_SUMMARY, CALL_NUMBER] }));
    cy.expect(
      boundItemsList
        .find(MultiColumnListCell({ column: BARCODE, row: 0 }))
        .find(Link())
        .exists(),
    );
  },

  checkBoundItemsTableContent(records = []) {
    const { BARCODE, STATUS, DISPLAY_SUMMARY, CALL_NUMBER } = RECEIVING_BOUND_ITEMS_COLUMN_LABELS;

    records.forEach(({ barcode, status, displaySummary, callNumber }, row) => {
      // Rows order is not defined, so a row with barcode is found by its barcode link
      if (barcode) {
        const boundItemRow = boundItemsList.find(
          MultiColumnListRow({ content: including(barcode), isContainer: false }),
        );

        cy.expect(boundItemRow.find(Link(barcode)).exists());
        [status, displaySummary, callNumber]
          .filter((content) => content !== undefined)
          .forEach((content) => {
            cy.expect(boundItemRow.has({ content: including(content) }));
          });
        return;
      }

      const cells = {
        [BARCODE]: barcode,
        [STATUS]: status,
        [DISPLAY_SUMMARY]: displaySummary,
        [CALL_NUMBER]: callNumber,
      };

      Object.entries(cells).forEach(([column, content]) => {
        if (content !== undefined) {
          cy.expect(
            boundItemsList
              .find(MultiColumnListCell({ column, row }))
              .has({ content: including(content) }),
          );
        }
      });
    });
  },

  assertBoundItemsPaginationControlsDisabled({ previous = true, next = true } = {}) {
    MultiColumnListHelper.assertPaginationControlsDisabled(boundItemsAccordion, { previous, next });
  },

  filterReceivedPiecesByOptions(
    optionLabels = [],
    { checked = true, accordion = RECEIVING_TITLE_ACCORDION_NAMES.RECEIVED } = {},
  ) {
    const actionsBtn = piecesAccordions[accordion].section.find(
      Button(COMMON_BUTTON_LABELS.ACTIONS),
    );

    cy.do(actionsBtn.click());
    optionLabels.forEach((label) => {
      const checkbox = DropdownMenu().find(Checkbox(label));

      cy.do(checkbox.click());
      cy.expect(checkbox.has({ checked, disabled: false }));
      // Wait for the filter to be applied, otherwise the table still shows the previous rows
      cy.wait(1000);
      cy.expect(Spinner().absent());
    });
    cy.do(actionsBtn.click());
  },

  // Fills the filter field of the pieces accordion and presses Enter, empty value clears the filter
  filterPiecesByText({ accordion, value }) {
    const filterField = piecesAccordions[accordion].section.find(
      TextField({ placeholder: 'Filter' }),
    );

    cy.do(filterField.fillIn(value));
    cy.get(`#${accordion.toLowerCase()} input[placeholder="Filter"]`).type('{enter}');
    cy.wait(1000);
    cy.expect(Spinner().absent());
  },

  assertReceivedPiecesFilterOptions(options = []) {
    const actionsBtn = receivedSection.find(Button(COMMON_BUTTON_LABELS.ACTIONS));

    cy.do(actionsBtn.click());
    options.forEach(({ label, checked }) => {
      cy.expect(DropdownMenu().find(Checkbox(label)).has({ checked }));
    });
    cy.do(actionsBtn.click());
  },

  checkReceivedAccordionActionsMenuOptions(optionLabels = [], { shouldExist = true } = {}) {
    cy.do(receivedSection.find(Button(COMMON_BUTTON_LABELS.ACTIONS)).click());
    optionLabels.forEach((label) => {
      const option = DropdownMenu().find(Button(label));

      cy.expect(shouldExist ? option.exists() : option.absent());
    });
  },

  clickReceivedAccordionActionsMenuOption(optionLabel) {
    cy.do([
      receivedSection.find(Button(COMMON_BUTTON_LABELS.ACTIONS)).click(),
      DropdownMenu().find(Button(optionLabel)).click(),
    ]);
  },

  setAccordionColumnsVisibility({ accordion, columns = [], checked }) {
    const { section, showColumnsMenuSection } = piecesAccordions[accordion];
    const actionsButton = section.find(Button(COMMON_BUTTON_LABELS.ACTIONS));

    cy.do(actionsButton.click());
    columns.forEach((column) => {
      const checkbox = showColumnsMenuSection.find(Checkbox(column));

      cy.expect(checkbox.has({ checked: !checked }));
      cy.do(checkbox.click());
      cy.expect(checkbox.has({ checked }));
    });
    cy.do(actionsButton.click());
  },

  checkAccordionColumnsDisplayed({ accordion, columns = [], displayed = true }) {
    const piecesList = piecesAccordions[accordion].section.find(MultiColumnList());

    columns.forEach((column) => {
      cy.expect(
        piecesList.has({ columns: displayed ? including(column) : not(including(column)) }),
      );
    });
  },

  clickNextPageButtonInBoundItemsAccordion() {
    cy.do(boundItemsAccordion.find(Button(COMMON_BUTTON_LABELS.NEXT)).click());
  },

  clickPreviousPageButtonInBoundItemsAccordion() {
    cy.do(boundItemsAccordion.find(Button(COMMON_BUTTON_LABELS.PREVIOUS)).click());
  },

  clickBoundItemBarcodeLink(barcode) {
    cy.contains('#bound-items-list a', barcode)
      .invoke('removeAttr', 'target') // to open the link in the same tab
      .click();

    ItemRecordView.waitLoading();
  },
};
