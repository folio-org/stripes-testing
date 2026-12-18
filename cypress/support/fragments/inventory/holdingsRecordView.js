import { HTML, including } from '@interactors/html';
import {
  Accordion,
  Button,
  Checkbox,
  KeyValue,
  Link,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  MultiSelect,
  PaneHeader,
  Section,
  Spinner,
  ValueChipRoot,
  matching,
  or,
} from '../../../../interactors';
import HoldingsRecordEdit from './holdingsRecordEdit';
import InventoryNewHoldings from './inventoryNewHoldings';
import InventoryViewSource from './inventoryViewSource';
import SelectLocationModal from './modals/selectLocationModal';
import InteractorsTools from '../../utils/interactorsTools';
import Affiliations from '../../dictionary/affiliations';
import { HOLDING_RECEIVING_HISTORY, THE_LIST_CONTAINS_NO_ITEMS } from '../../constants';

const holdingsRecordViewSection = Section({ id: 'view-holdings-record-pane' });
const actionsButton = Button('Actions');
const editInQuickMarcButton = Button({ id: or('clickable-edit-marc-holdings', 'edit-marc') });
const editButton = Button({ id: 'edit-holdings' });
const viewSourceButton = Button({ id: 'clickable-view-source' });
const deleteButton = Button({ id: 'clickable-delete-holdingsrecord' });
const duplicateButton = Button({ id: 'copy-holdings' });
const deleteConfirmationModal = Modal('Confirm deletion of holdings record');
const holdingHrIdKeyValue = KeyValue('Holdings HRID');
const closeButton = Button({ icon: 'times' });
const electronicAccessAccordion = Accordion('Electronic access');
const acquisitionAccordion = Accordion('Acquisition');
const tagsAccordion = Accordion('Tags');
const textFieldTagInput = MultiSelect({ label: 'Tag text area' });
const numberOfItemsKeyValue = KeyValue('Number of items');
const versionHistoryButton = Button({ icon: 'clock' });
const receivingHistorySection = Section({ id: 'receiving-history-accordion' });
const receivingHistoryAccordionButton = Button({
  id: 'accordion-toggle-button-receiving-history-accordion',
});

function waitLoading() {
  cy.expect([holdingsRecordViewSection.exists()]);
}
function checkCopyNumber(number) {
  cy.expect(KeyValue('Copy number').has({ value: number }));
}
function checkCallNumberType(number) {
  cy.expect(KeyValue('Call number type').has({ value: number }));
}
function checkCallNumber(callNumber) {
  cy.expect(KeyValue('Call number').has({ value: callNumber }));
}
function checkCallNumberPrefix(prefix) {
  cy.expect(KeyValue('Call number prefix').has({ value: prefix }));
}
function checkCallNumberSuffix(prefix) {
  cy.expect(KeyValue('Call number suffix').has({ value: prefix }));
}

export const actionsMenuOptions = {
  viewSource: 'View source',
  editMarcBibliographicRecord: 'Edit in quickMARC',
  updateOwnership: 'Update ownership',
};

export default {
  checkCopyNumber,
  checkCallNumberType,
  checkCallNumber,
  checkCallNumberPrefix,
  checkCallNumberSuffix,
  waitLoading,
  newHolding: {
    rowsCountInQuickMarcEditor: 6,
  },

  // actions
  close: () => {
    cy.do(holdingsRecordViewSection.find(closeButton).click());
    cy.expect(holdingsRecordViewSection.absent());
  },
  editInQuickMarc: () => {
    cy.wait(1000);
    cy.do(actionsButton.click());
    cy.wait(2000);
    cy.do(editInQuickMarcButton.click());
  },
  viewSource: () => {
    cy.wait(1000);
    cy.do(actionsButton.click());
    cy.wait(2000);
    cy.do(viewSourceButton.click());
    InventoryViewSource.waitHoldingLoading();
  },
  tryToDelete: ({ deleteButtonShown = true } = {}) => {
    cy.do([actionsButton.click(), deleteButton.click()]);
    cy.expect(deleteConfirmationModal.exists());
    if (!deleteButtonShown) cy.expect(deleteConfirmationModal.find(Button('Delete')).absent());
    else cy.expect(deleteConfirmationModal.find(Button('Delete')).exists());
    cy.do(deleteConfirmationModal.find(Button('Cancel')).click());
    cy.expect(deleteConfirmationModal.absent());
  },
  duplicate: () => {
    cy.do([actionsButton.click(), duplicateButton.click()]);
    InventoryNewHoldings.waitLoading();
  },
  delete: () => {
    cy.do([actionsButton.click(), deleteButton.click()]);
    cy.expect(deleteConfirmationModal.exists());
    cy.do(deleteConfirmationModal.find(Button('Delete')).click());
  },
  edit: () => {
    cy.do([actionsButton.click(), editButton.click()]);

    HoldingsRecordEdit.waitLoading();

    return HoldingsRecordEdit;
  },
  updateOwnership: (secondMember, action, holdingsHrid, firstMember, locationName) => {
    cy.do(actionsButton.click());
    cy.wait(1000);
    cy.do(Button('Update ownership').click());
    SelectLocationModal.validateSelectLocationModalView(secondMember);
    SelectLocationModal.selectLocation(
      action,
      holdingsHrid,
      firstMember,
      secondMember,
      locationName,
    );
  },

  openAccordion: (name) => {
    cy.do(Accordion(name).click());
  },

  toggleTagsAccordion: (isOpened = true) => {
    cy.do(tagsAccordion.clickHeader());
    cy.expect(tagsAccordion.is({ open: isOpened }));
  },

  // Selects an existing tag in the Tags accordion
  addTag: (tagName) => {
    cy.expect(tagsAccordion.find(Spinner()).absent());
    cy.do(tagsAccordion.find(textFieldTagInput).choose(tagName));
  },

  checkTagSelectedInDropdown: (tag, isShown = true) => {
    cy.expect(isShown ? ValueChipRoot(tag).exists() : ValueChipRoot(tag).absent());
  },

  // checks
  checkSource: (sourceValue) => cy.expect(KeyValue('Source', { value: sourceValue }).exists()),
  checkHrId: (expectedHrId) => cy.expect(holdingHrIdKeyValue.has({ value: expectedHrId })),
  checkPermanentLocation: (expectedLocation) =>
    cy.expect(KeyValue('Permanent', { value: including(expectedLocation) }).exists()),
  checkTemporaryLocation: (expectedLocation) =>
    cy.expect(KeyValue('Temporary', { value: including(expectedLocation) }).exists()),
  checkEffectiveLocation: (expectedLocation) =>
    cy.expect(
      KeyValue('Effective location for holdings', { value: including(expectedLocation) }).exists(),
    ),
  checkReadOnlyFields: () => {},
  checkHoldingsType: (type) => cy.expect(KeyValue('Holdings type').has({ value: type })),
  checkFormerHoldingsId: (value) => cy.expect(KeyValue('Former holdings ID', { value }).exists()),
  checkIllPolicy: (value) => cy.expect(KeyValue('ILL policy', { value }).exists()),
  checkDigitizationPolicy: (expectedPolicy) =>
    cy.expect(KeyValue('Digitization policy', { value: expectedPolicy }).exists()),
  checkRetentionPolicy: (expectedPolicy) =>
    cy.expect(KeyValue('Retention policy', { value: expectedPolicy }).exists()),
  checkAcquisitionMethod: (expectedMethod) =>
    cy.expect(KeyValue('Acquisition method', { value: expectedMethod }).exists()),
  checkOrderFormat: (expectedFormat) =>
    cy.expect(KeyValue('Order format', { value: expectedFormat }).exists()),
  checkReceiptStatus: (expectedStatus) =>
    cy.expect(KeyValue('Receipt status', { value: expectedStatus }).exists()),

  checkURIIsNotEmpty: () =>
    cy.expect(
      electronicAccessAccordion
        .find(MultiColumnListCell({ row: 0, columnIndex: 1, content: '-' }))
        .absent(),
    ),
  checkAdministrativeNote: (note) =>
    cy.expect(
      MultiColumnList({ id: 'administrative-note-list' })
        .find(HTML(including(note)))
        .exists(),
    ),
  checkExactContentInAdministrativeNote: (note, row = 0) =>
    cy.expect(
      MultiColumnList({ id: 'administrative-note-list' })
        .find(MultiColumnListCell({ row, content: note }))
        .exists(),
    ),
  checkHoldingsStatement: (statement) =>
    cy.expect(
      MultiColumnList({ id: 'list-holdingsStatement' })
        .find(HTML(including(statement)))
        .exists(),
    ),
  checkHoldingsStatementForSupplements: (statement) =>
    cy.expect(
      MultiColumnList({ id: 'list-holdingsStatementForSupplements' })
        .find(HTML(including(statement)))
        .exists(),
    ),
  checkHoldingsStatementForIndexes: (statement) =>
    cy.expect(
      MultiColumnList({ id: 'list-holdingsStatementForIndexes' })
        .find(HTML(including(statement)))
        .exists(),
    ),
  checkStatisticalCode: (code) =>
    cy.expect(
      MultiColumnList({ id: 'list-statistical-codes' })
        .find(MultiColumnListCell({ content: code }))
        .exists(),
    ),
  // The type and the name are in their own columns of the statistical codes table
  checkStatisticalCodeTypeAndName: (type, name) =>
    cy.expect([
      MultiColumnList({ id: 'list-statistical-codes' })
        .find(MultiColumnListCell({ column: 'Statistical code type', content: type }))
        .exists(),
      MultiColumnList({ id: 'list-statistical-codes' })
        .find(MultiColumnListCell({ column: 'Statistical code name', content: name }))
        .exists(),
    ]),
  checkHoldingsNote: (value, row = 0) =>
    cy.expect(
      MultiColumnList({ id: `list-holdings-notes-${row}` })
        .find(MultiColumnListCell({ content: value }))
        .exists(),
    ),
  checkHoldingsNoteByRow: (value = [], row = 0) =>
    value.forEach((text) => {
      cy.expect(
        MultiColumnList({ id: 'list-holdings-notes-0' })
          .find(MultiColumnListRow({ index: row }))
          .find(MultiColumnListCell({ content: text }))
          .exists(),
      );
    }),
  checkHoldingsNoteByRowForDifferentNoteTypes: (value = [], row = 0) =>
    value.forEach((text) => {
      cy.expect(
        MultiColumnList({ id: `list-holdings-notes-${row}` })
          .find(MultiColumnListRow({ index: 0 }))
          .find(MultiColumnListCell({ content: text }))
          .exists(),
      );
    }),
  checkMarkAsSuppressedFromDiscovery: () =>
    cy.expect(
      holdingsRecordViewSection
        .find(HTML(including('Warning: Holdings is marked suppressed from discovery')))
        .exists(),
    ),
  checkMarkAsSuppressedFromDiscoveryAbsent: () =>
    cy.expect(
      holdingsRecordViewSection
        .find(HTML(including('Warning: Holdings is marked suppressed from discovery')))
        .absent(),
    ),
  checkElectronicAccess: (
    relationshipValue,
    uriValue,
    linkText = '-',
    materialsSpecified = '-',
    urlPublicNote = '-',
    rowIndex = 0,
  ) => {
    cy.expect(
      electronicAccessAccordion
        .find(MultiColumnListCell({ row: rowIndex, columnIndex: 0, content: relationshipValue }))
        .exists(),
    );
    cy.expect(
      electronicAccessAccordion
        .find(MultiColumnListCell({ row: rowIndex, columnIndex: 1, content: uriValue }))
        .exists(),
    );
    cy.expect(
      electronicAccessAccordion
        .find(MultiColumnListCell({ row: rowIndex, columnIndex: 2, content: linkText }))
        .exists(),
    );
    cy.expect(
      electronicAccessAccordion
        .find(MultiColumnListCell({ row: rowIndex, columnIndex: 3, content: materialsSpecified }))
        .exists(),
    );
    cy.expect(
      electronicAccessAccordion
        .find(MultiColumnListCell({ row: rowIndex, columnIndex: 4, content: urlPublicNote }))
        .exists(),
    );
  },
  checkHoldingRecordViewOpened: () => {
    cy.expect(holdingsRecordViewSection.exists());
  },
  checkHotlinkToPOL: (number) => {
    cy.expect(acquisitionAccordion.find(MultiColumnListCell({ row: 0, content: number })).exists());
    cy.expect(acquisitionAccordion.find(Link({ href: including('/orders/lines/view') })).exists());
  },
  openHotlinkToPOL: (number) => {
    cy.do(
      acquisitionAccordion
        .find(MultiColumnListCell({ row: 0, content: number }))
        .find(Link())
        .click(),
    );
  },
  verifyElectronicAccess: (uri) => {
    cy.expect(electronicAccessAccordion.find(HTML(uri)).exists());
  },
  verifyElectronicAccessByElementIndex: (columnIndex, content, electronicAccessIndex = 0) => {
    cy.expect(
      electronicAccessAccordion
        .find(MultiColumnListRow({ index: electronicAccessIndex }))
        .find(MultiColumnListCell({ columnIndex, content }))
        .exists(),
    );
  },
  getHoldingsHrId: () => cy.then(() => holdingHrIdKeyValue.value()),
  getRecordLastUpdatedDate: () =>
    cy.then(() => {
      return cy
        .get('div[class^="metaHeaderLabel-"]')
        .invoke('text')
        .then((text) => {
          // extract only date and time
          const colonIndex = text.indexOf(':');
          const lastUpdatedDate = text.substring(colonIndex + 2).trim();
          return lastUpdatedDate;
        });
    }),
  getId: () => {
    // parse hodling record id from current url
    cy.url().then((url) => cy.wrap(url.split('?')[0].split('/').at(-1)).as('holdingsRecorId'));
    return cy.get('@holdingsRecorId');
  },
  getHoldingsIDInDetailView() {
    cy.url().then((url) => {
      const holdingsID = url.split('/')[6].split('?')[0];
      cy.wrap(holdingsID).as('holdingsID');
    });
    return cy.get('@holdingsID');
  },
  closeSourceView() {
    cy.do(PaneHeader().find(closeButton).click());
    cy.expect(holdingsRecordViewSection.exists());
    this.waitLoading();
  },
  checkHoldingsStatementAbsent: (statement) =>
    cy.expect(
      MultiColumnList({ id: 'list-holdingsStatement' })
        .find(HTML(including(statement)))
        .absent(),
    ),
  checkInstanceTitle: (title) => {
    cy.expect(HTML(including(`Instance: ${title}`)).exists());
  },
  checkLastUpdatedDate: (userName) => {
    cy.do(Button(including('Record last updated:')).click());
    cy.expect(HTML(including(`Source: ${userName}`)).exists());
  },
  checkHoldingsCallNumber: ({
    copyNumber,
    callNumberType,
    callNumberPrefix,
    callNumber,
    callNumberSuffix,
  }) => {
    checkCopyNumber(copyNumber);
    checkCallNumberType(callNumberType);
    checkCallNumber(callNumber);
    checkCallNumberPrefix(callNumberPrefix);
    checkCallNumberSuffix(callNumberSuffix);
  },
  checkAdditionalHoldingsCallNumber: ({
    callNumber,
    callNumberType,
    callNumberPrefix,
    callNumberSuffix,
  }) => {
    cy.get('h3:contains("Additional holdings call numbers")')
      .parent()
      .within(() => {
        const checkField = (label, value) => {
          if (value) {
            cy.get('[class^="kvLabel"]')
              .filter((index, el) => el.innerText.trim() === label)
              .parent()
              .find('[data-test-kv-value="true"]')
              .should('contain', value);
          }
        };
        checkField('Call number type', callNumberType);
        checkField('Call number prefix', callNumberPrefix);
        checkField('Call number', callNumber);
        checkField('Call number suffix', callNumberSuffix);
      });
  },
  checkTitle: (title) => {
    cy.expect(holdingsRecordViewSection.find(HTML(including(title))).exists());
  },
  checkPublicDisplayCheckboxState(expectedState) {
    const accordionSection = document.querySelector('#receiving-history-accordion');
    if (!accordionSection) {
      return false;
    }

    const checkboxElement = accordionSection.querySelector(
      'div[data-test-checkbox="true"] input[type="checkbox"]',
    );
    if (!checkboxElement) {
      return false;
    }

    return checkboxElement.checked === expectedState;
  },

  checkAbsentRecordInReceivingHistory() {
    cy.expect(receivingHistorySection.find(HTML(THE_LIST_CONTAINS_NO_ITEMS)).exists());
  },

  checkReceivingHistoryForTenant(tenantName, receiptDate, source) {
    const accordionConfigs = {
      member: {
        sectionId: 'receiving-history-accordion',
        listId: `${Affiliations.College}-receiving-history-list`,
      },
      central: {
        sectionId: 'central-receivings-accordion',
        listId: `${Affiliations.Consortia}-receiving-history-list`,
      },
    };

    const config = accordionConfigs[tenantName];
    const receivingHistoryList = Section({ id: config.sectionId }).find(
      MultiColumnList({ id: config.listId }),
    );

    cy.expect(
      receivingHistoryList
        .find(MultiColumnListCell({ column: 'Receipt date', content: receiptDate }))
        .exists(),
    );
    cy.expect(
      receivingHistoryList
        .find(MultiColumnListCell({ column: 'Source', content: source }))
        .exists(),
    );
  },

  checkReceivingHistoryAccordionForMemberTenant(receiptDate, source) {
    this.checkReceivingHistoryForTenant('member', receiptDate, source);
  },

  checkReceivingHistoryAccordionForCentralTenant(receiptDate, source) {
    this.checkReceivingHistoryForTenant('central', receiptDate, source);
  },

  expandReceivingHistoryAccordion() {
    cy.do(receivingHistoryAccordionButton.click());
  },

  checkReceivingHistoryValues: ({
    enumeration,
    chronology,
    displaySummary,
    copyNumber,
    receiptDate,
    comment,
    publicDisplay,
    source,
  }) => {
    const list = receivingHistorySection.find(MultiColumnList());

    const cellValuesByColumn = {
      [HOLDING_RECEIVING_HISTORY.DISPLAY_SUMMARY]: displaySummary,
      [HOLDING_RECEIVING_HISTORY.COPY_NUMBER]: copyNumber,
      [HOLDING_RECEIVING_HISTORY.ENUMERATION]: enumeration,
      [HOLDING_RECEIVING_HISTORY.CHRONOLOGY]: chronology,
      [HOLDING_RECEIVING_HISTORY.RECEIPT_DATE]: receiptDate,
      [HOLDING_RECEIVING_HISTORY.COMMENT]: comment,
      [HOLDING_RECEIVING_HISTORY.SOURCE]: source,
    };

    Object.entries(cellValuesByColumn).forEach(([column, content]) => {
      if (content) {
        cy.expect(list.find(MultiColumnListCell({ column, content })).exists());
      }
    });

    if (publicDisplay !== undefined) {
      cy.expect(
        list
          .find(MultiColumnListCell({ column: HOLDING_RECEIVING_HISTORY.PUBLIC_DISPLAY }))
          .find(Checkbox())
          .has({ checked: publicDisplay, disabled: true }),
      );
    }
  },

  checkReceivingHistoryCount(count) {
    cy.expect(receivingHistorySection.find(MultiColumnList()).has({ rowCount: count }));
  },

  checkNotesByType(
    noteTypeRowIndex,
    columnHeader,
    noteValue,
    staffOnlyValue = 'No',
    noteRecordRowIndexInNoteType = 0,
  ) {
    cy.expect(
      MultiColumnList({ id: `list-holdings-notes-${noteTypeRowIndex}` })
        .find(
          MultiColumnListCell({
            column: 'Staff only',
            content: staffOnlyValue,
            row: noteRecordRowIndexInNoteType,
          }),
        )
        .exists(),
    );
    cy.expect(
      MultiColumnList({ id: `list-holdings-notes-${noteTypeRowIndex}` })
        .find(
          MultiColumnListCell({
            column: columnHeader,
            content: noteValue,
            row: noteRecordRowIndexInNoteType,
          }),
        )
        .exists(),
    );
  },

  checkHoldingNoteTypeAbsent(columnHeader, noteValue) {
    cy.expect(
      Accordion({ label: 'Holdings notes' })
        .find(
          MultiColumnListCell({
            column: columnHeader,
            content: noteValue,
          }),
        )
        .absent(),
    );
  },

  validateOptionInActionsMenu(options) {
    cy.do(actionsButton.click());
    options.forEach(({ optionName, shouldExist }) => {
      if (shouldExist) {
        cy.expect(Button(optionName).exists());
      } else {
        cy.expect(Button(optionName).absent());
      }
    });
    cy.do(actionsButton.click());
  },

  checkActionsButtonShown(isShown = true) {
    if (isShown) cy.expect(actionsButton.exists());
    else cy.expect(actionsButton.absent());
  },

  checkNumberOfItems: (numberOfItems) =>
    cy.expect(numberOfItemsKeyValue.has({ value: numberOfItems })),

  copyHoldingsHrid() {
    cy.do(holdingHrIdKeyValue.find(Button({ icon: 'clipboard' })).click());
    InteractorsTools.checkCalloutMessage(matching(/Successfully copied ".*" to clipboard./));
  },

  verifyTextAbsent(text) {
    cy.expect(HTML(including(text)).absent());
  },

  clickVersionHistoryButton() {
    cy.do(versionHistoryButton.click());
  },
};
