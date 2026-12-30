import { recurse } from 'cypress-recurse';
import uuid from 'uuid';
import {
  Accordion,
  Button,
  Callout,
  calloutTypes,
  Checkbox,
  HTML,
  Icon,
  including,
  KeyValue,
  Link,
  ListRow,
  MessageBanner,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListHeader,
  MultiColumnListRow,
  MultiSelect,
  MultiSelectMenu,
  MultiSelectOption,
  not,
  or,
  Pane,
  PaneHeader,
  RadioButton,
  SearchField,
  SelectionList,
  TextArea,
  TextField,
  Tooltip,
  ValueChipRoot,
} from '../../../../interactors';
import ArrayUtils from '../../utils/arrays';
import FileManager from '../../utils/fileManager';
import { formatNumber } from '../../utils/numberTools';
import { poll } from '../../utils/polling';
import getRandomPostfix, { pluralize } from '../../utils/stringTools';
import { embeddedTableHeadersMap, extractValuesForTableType } from '../bulk-edit/query-modal';

const listInformationAccording = Accordion('List information');
const queryAccordion = Accordion({ id: 'results-viewer-accordion' });
const listNameTextField = TextField({ name: 'listName' });
const listDescriptionTextArea = TextArea({ name: 'description' });
const saveButton = Button('Save');
const cancelButton = Button('Cancel');
const deleteButton = Button('Delete');
const cancelRefresh = Button('Cancel refresh');
const buildQueryButton = Button('Build query');
const closeWithoutSavingButton = Button('Close without saving');
const keepEditingButton = Button('Keep editing');
const actions = Button('Actions');
const refreshList = Button('Refresh list');
const cancelRefreshList = Button('Cancel refresh');
const editList = Button('Edit list');
const duplicateList = Button('Duplicate list');
const deleteList = Button('Delete list');
const exportList = Button('Export all columns (CSV)');
const exportListVisibleColumns = Button('Export selected columns (CSV)');
const testQuery = Button('Test query');
const runQueryAndSave = Button('Run query & save');
const filterPane = Pane('Search & filter');
const listsPane = Pane('Lists');
const newLink = Link('New');
const statusAccordion = filterPane.find(Accordion('Status'));
const visibilityAccordion = filterPane.find(Accordion('Visibility'));
const recordTypesAccordion = filterPane.find(Accordion('Record types'));
const sourceAccordion = filterPane.find(Accordion('Source'));
const createdByAccordion = filterPane.find(Accordion('Created by'));
const updatedByAccordion = filterPane.find(Accordion('Updated by'));
const resetAllButton = filterPane.find(Button('Reset all'));
const searchField = SearchField({ id: 'input-record-search' });
const searchButton = filterPane.find(Button('Search'));
const collapseFilterPaneButton = Button({ icon: 'caret-left' });
const expandFilterPaneButton = Button({ icon: 'caret-right' });
const clearSearchButton = Button({ id: 'clickable-input-record-search-clear-field' });
const clearFilterButton = Button({ icon: 'times-circle-solid' });
const editQueryButton = Button('Edit query');
const resultViewerTable = MultiColumnList({ id: 'results-viewer-table' });
const resultViewerTableSelector = '#results-viewer-table';
const listsTable = MultiColumnList();

// The sort affordance of a <MultiColumnList> header is a CSS pseudo-element driven by the
// header's own class name, so the icon shown next to a column is asserted through the
// class + aria-sort pair:
//   "^" (caret up)    -> mclAscending     + aria-sort="ascending"
//   "v" (caret down)  -> mclDescending    + aria-sort="descending"
//   "up-down"         -> mclSortIndicator + aria-sort="none"
//   no icon           -> none of them     + aria-sort="none"
const sortIconClasses = {
  ascending: 'mclAscending',
  descending: 'mclDescending',
  unsorted: 'mclSortIndicator',
};
const listsTableRowSelector = 'div[class^="mclRowContainer--"] [data-row-index]';
const rowIndexOf = (row) => Number(row.getAttribute('data-row-index').replace('row-', ''));
const displayedListNames = ($rows) => {
  return [...$rows]
    .sort((a, b) => rowIndexOf(a) - rowIndexOf(b))
    .map((row) => row.querySelector('[role=gridcell]').innerText.trim());
};

const activeCheckbox = Checkbox({ id: 'clickable-filter-status-active' });
const inactiveCheckbox = Checkbox({ id: 'clickable-filter-status-inactive' });
const sharedCheckbox = Checkbox({ id: 'clickable-filter-visibility-shared' });
const privateCheckbox = Checkbox({ id: 'clickable-filter-visibility-private' });

const deleteConfirmationModal = Modal('Delete list');
const cancelConfirmationModal = Modal('Are you sure?');
const buildQueryModal = Modal('Build query');
const selectUserModal = Modal('Select User');
const selectUserSearchField = selectUserModal.find(TextField({ name: 'query' }));
const selectUserSearchButton = selectUserModal.find(Button('Search'));
const selectUserResetAllButton = selectUserModal.find(Button('Reset all'));

const cancelQueryButton = buildQueryModal.find(Button('Cancel'));

const constants = {
  cannedListInactivePatronsWithOpenLoans: 'Inactive patrons with open loans',
  recordTypes: {
    authority: 'Authority',
    users: 'Users',
    instances: 'Instances',
    holdings: 'Holdings',
    transactions: 'Transactions',
    items: 'Items',
    organizations: 'Organizations',
    purchaseOrderLines: 'Purchase order lines',
    budgets: 'Budgets',
    fundWithLedger: 'Fund with ledger',
    invoiceLines: 'Invoice lines',
    invoices: 'Invoices',
    purchaseOrderLinesWithTitles: 'Purchase order lines with titles',
    purchaseOrders: 'Purchase orders',
    voucherLinesWithFund: 'Voucher lines with fund',
    voucherLinesWithInvoiceFundOrganization: 'Voucher lines with invoice, fund, organization',
    vouchers: 'Vouchers',
    instancesWithMarcBibliographic: 'Instances with MARC bibliographic',
    receivingPieces: 'Receiving pieces',
    receivingTitles: 'Receiving titles',
    feeFineAccountsWithUsers: 'Fee/Fine accounts with users',
    usersWithFeeFineLoans: 'Users with fees/fines, loans',
    usersWithManualBlocks: 'Users with manual blocks',
    lostItemsRequiringActualCost: 'Lost items requiring actual cost',
    loans: 'Loans',
    orderInvoiceAnalysis: 'Order — Invoice Analysis',
    agreementsInvoicesOrders: 'Agreements - Invoices - Orders',
  },
  userColumns: [
    'User — Active',
    'User — Address',
    'User — Barcode',
    'User — Created by user UUID',
    'User — Date of birth',
    'User — Department names',
    'User — Department UUIDs',
    'User — Email',
    'User — Enrollment date',
    'User — Expiration date',
    'User — External system ID',
    'User — First name',
    'User — Last name',
    'User — Last name, first name',
    'User — Middle name',
    'User — Mobile phone',
    'User — Phone',
    'User — Preferred contact type',
    'User — Preferred first name',
    'User — Pronouns',
    'User — Tags',
    'User — Type',
    'User — Updated by user UUID',
    'User — User created date',
    'User — User updated date',
    'User — User UUID',
    'User — Username',
    'Patron group — Name',
    'User created by — Email',
    'User created by — Last name, first name',
    'User created by — Username',
    'User updated by — Email',
    'User updated by — Last name, first name',
    'User updated by — Username',
  ],
};

const UI = {
  waitLoading() {
    cy.expect([HTML(including('Lists')).exists(), filterPane.exists(), listsPane.exists()]);
    cy.wait(5000);
    // wait for Lists landing page to be loaded (main pane and filter pane). Do NOT wait for every list to complete compiling (if any)
    cy.xpath(
      '//div[starts-with(@class, "paneContent---")]/div/div[contains(@class, "spinner---")]',
      { timeout: 120000 },
    ).should('not.exist');
  },

  filtersWaitLoading() {
    cy.expect(activeCheckbox.exists());
    cy.expect(inactiveCheckbox.exists());
    cy.expect(sharedCheckbox.exists());
    cy.expect(privateCheckbox.exists());
  },

  waitForSpinnerToDisappear() {
    cy.get('[class^="spinner"]', { timeout: 120000 }).should('not.exist');
  },

  waitForCompilingToComplete(delay = 2000) {
    cy.wait(delay);
    cy.get('[class^=compilerWrapper]', { timeout: 120000 }).should('not.exist');
    cy.wait(1000);
    cy.get('body').then(($body) => {
      if ($body.find('div[data-test-message-banner]').length > 0) {
        this.viewUpdatedList();
      } else {
        cy.log('"View updated list" didn\'t appear');
      }
    });
  },

  clickOnListInformationAccordion() {
    cy.do(listInformationAccording.clickHeader());
    cy.wait(500);
  },

  expandListInformationAccordion() {
    cy.do(listInformationAccording.open());
    cy.wait(1000);
  },

  verifyListInformationAccordionIsExpanded(isExpanded = true) {
    cy.expect(listInformationAccording.has({ open: isExpanded }));
  },

  verifyCollapseAllButtonAbsent() {
    cy.expect(HTML('Collapse all').absent());
  },

  clickOnQueryAccordion() {
    cy.do(queryAccordion.click());
    cy.wait(500);
  },

  expandQueryAccordion() {
    cy.do(queryAccordion.open());
    cy.wait(500);
  },

  collapseQueryAccordion() {
    cy.do(queryAccordion.close());
  },

  openActions() {
    cy.wait(500);
    cy.do(actions.click());
    cy.wait(500);
  },

  verifyActionsButtonDoesNotExist() {
    cy.expect(actions.absent());
  },

  verifyCheckboxInShowColumnsChecked(columnName, isChecked = true) {
    cy.do(Checkbox(columnName).has({ checked: isChecked }));
  },

  refreshList() {
    cy.do(refreshList.click());
    cy.wait(2000);
  },

  cancelRefreshList() {
    cy.do(cancelRefreshList.click());
    cy.wait(1000);
  },

  verifyRefreshListButtonIsActive() {
    cy.expect(refreshList.exists());
    cy.expect(refreshList.has({ disabled: false }));
  },

  verifyRefreshListButtonIsDisabled() {
    cy.expect(refreshList.has({ disabled: true }));
  },

  verifyRefreshListButtonDoesNotExist() {
    cy.expect(refreshList.absent());
  },

  editQuery() {
    cy.do(editQueryButton.click());
    cy.wait(1000);
  },

  verifyEditorContainsQuery(query) {
    cy.get('[id^=selected-field-option]').contains(query.field);
    cy.get('[data-testid="operator-option-0"]').contains(query.operator);
    // Check the selected value in the Selection component by looking at the button text
    cy.get('[data-testid="data-input-select-boolType"]')
      .find('button')
      .should('contain', query.value);
  },

  closeQueryEditor() {
    cy.wait(500);
    cy.do(cancelQueryButton.click());
    cy.wait(1000);
  },

  cancelRefresh() {
    cy.do(cancelRefresh.click());
    cy.wait(1000);
  },

  saveList() {
    cy.do(saveButton.click());
    cy.wait(1500);
  },

  buildQuery() {
    cy.do(buildQueryButton.click());
    cy.wait(1000);
  },

  verifyBuildQueryButtonIsDisabled() {
    cy.expect(buildQueryButton.has({ disabled: true }));
  },

  editList() {
    cy.do(editList.click());
    cy.wait(2000);
  },

  verifyEditListButtonIsDisabled() {
    cy.expect(editList.has({ disabled: true }));
  },

  verifyEditListButtonDoesNotExist() {
    cy.expect(editList.absent());
  },

  verifyEditListButtonIsActive() {
    cy.expect(editList.exists());
    cy.expect(editList.has({ disabled: false }));
  },

  duplicateList() {
    cy.do(duplicateList.click());
    cy.expect(Pane({ titleLabel: including('Duplicate List: ') }).exists());
    cy.wait(1000);
  },

  verifyListsPaneTitle(title) {
    cy.expect(Pane({ title }).exists());
  },

  verifyListsPaneSubTitle(subtitle) {
    cy.expect(Pane({ subtitle }).exists());
  },

  verifyDuplicateListButtonIsActive() {
    cy.expect(duplicateList.exists());
    cy.expect(duplicateList.has({ disabled: false }));
  },

  verifyDuplicateListButtonIsDisabled() {
    cy.expect(duplicateList.has({ disabled: true }));
  },

  verifyDuplicateListButtonDoesNotExist() {
    cy.expect(duplicateList.absent());
  },

  deleteList() {
    cy.do(deleteList.click());
    cy.wait(1000);
  },

  verifyDeleteListButtonIsActive() {
    cy.expect(deleteList.exists());
    cy.expect(deleteList.has({ disabled: false }));
  },

  verifyDeleteListButtonIsDisabled() {
    cy.expect(deleteList.has({ disabled: true }));
  },

  verifyDeleteListButtonDoesNotExist() {
    cy.expect(deleteList.absent());
  },

  confirmDelete() {
    cy.wait(1000);
    cy.do(deleteConfirmationModal.find(deleteButton).click());
    cy.wait(2000);
  },

  cancelDelete() {
    cy.wait(1000);
    cy.do(deleteConfirmationModal.find(cancelButton).click());
    cy.wait(1000);
  },

  exportList() {
    cy.do(exportList.click());
    cy.wait(1000);
  },

  exportListVisibleColumns() {
    cy.do(exportListVisibleColumns.click());
    cy.wait(1000);
  },

  verifyExportListVisibleColumnsButtonIsActive() {
    cy.expect(exportListVisibleColumns.exists());
    cy.expect(exportListVisibleColumns.has({ disabled: false }));
  },

  verifyExportListVisibleColumnsButtonIsDisabled() {
    cy.expect(exportListVisibleColumns.has({ disabled: true }));
  },

  verifyExportListButtonIsDisabled() {
    cy.expect(exportList.has({ disabled: true }));
  },

  verifyExportListButtonDoesNotExist() {
    cy.expect(exportList.absent());
  },

  verifyExportListButtonIsActive() {
    cy.expect(exportList.exists());
    cy.expect(exportList.has({ disabled: false }));
  },

  cancelList() {
    cy.wait(500);
    cy.do(cancelButton.click());
    cy.wait(500);
  },

  verifyCancelButtonIsActive() {
    cy.expect(cancelButton.exists());
    cy.expect(cancelButton.has({ disabled: false }));
  },

  verifySaveButtonIsActive() {
    cy.expect(saveButton.exists());
    cy.expect(saveButton.has({ disabled: false }));
  },

  verifySaveButtonIsDisabled() {
    cy.expect(saveButton.has({ disabled: true }));
  },

  verifyCancellationModal() {
    cy.expect(cancelConfirmationModal.exists());
    cy.expect(cancelConfirmationModal.find(HTML('There are unsaved changes')).exists());
    cy.expect(cancelConfirmationModal.find(Button('Close without saving')).exists());
    cy.expect(cancelConfirmationModal.find(Button('Keep editing')).exists());
  },

  verifyCancellationModalAbsent() {
    cy.expect(cancelConfirmationModal.absent());
  },

  closeWithoutSaving() {
    cy.wait(500);
    cy.do(cancelConfirmationModal.find(closeWithoutSavingButton).click());
    cy.wait(1000);
  },

  keepEditing() {
    cy.wait(500);
    cy.do(cancelConfirmationModal.find(keepEditingButton).click());
    cy.wait(1000);
  },

  openNewListPane() {
    cy.do(newLink.click());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
    cy.expect(listNameTextField.exists());
  },

  verifyNewButtonIsEnabled() {
    cy.expect(newLink.exists());
  },

  verifyNewButtonIsDisabled() {
    cy.expect(newLink.has({ disabled: true }));
  },

  verifyNewButtonDoesNotExist() {
    cy.expect(newLink.absent());
  },

  openExpiredPatronLoanList() {
    cy.do(Link(constants.cannedListInactivePatronsWithOpenLoans).click());
  },

  openMissingItemsList() {
    cy.do(Link('Missing items').click());
  },

  setName(value) {
    cy.do(listNameTextField.fillIn(value));
    cy.wait(500);
  },

  clearName() {
    cy.do(listNameTextField.clear());
    cy.wait(500);
  },

  verifyListName(value) {
    cy.expect(listNameTextField.has({ value }));
  },

  verifyEmptyListNameErrorMessage() {
    cy.contains('Please fill this in to continue').should('be.visible');
  },

  setDescription(value) {
    cy.do(listDescriptionTextArea.fillIn(value));
    cy.wait(500);
  },

  verifyListDescription(value) {
    cy.expect(listDescriptionTextArea.has({ value }));
  },

  selectRecordTypeOld(type) {
    cy.get('select[name=recordType]').select(type);
    cy.wait(500);
  },

  verifyRecordTypes(options) {
    const optionsFromUI = [];
    cy.get('button[name=recordType]')
      .click()
      .then(() => {
        cy.wait(500);
        cy.get('li[role=option]')
          .each((element) => {
            optionsFromUI.push(element.text());
          })
          .then(() => {
            cy.expect(ArrayUtils.arrayContainsArray(optionsFromUI, options)).to.equal(true);
          });
      });
    cy.get('button[name=recordType]').click();
    cy.wait(500);
  },

  selectRecordType(type) {
    cy.get('button[name=recordType]').click();
    cy.do([SelectionList().filter(type), SelectionList().select(type)]);
    cy.wait(1000);
  },

  selectRecordTypeByKeywords(searchTerm, keywords) {
    cy.get('button[name=recordType]').click();
    cy.do(SelectionList().filter(searchTerm));
    cy.do(
      SelectionList().perform((element) => {
        // Highlight markup and punctuation can differ between FQM/UI releases. Matching all
        // supplied words against textContent keeps the choice semantic and release-tolerant.
        const option = [...element.querySelectorAll('li')].find(({ textContent }) => {
          return keywords.every((keyword) => textContent.includes(keyword));
        });

        if (!option) {
          throw new Error(`No record type contains all keywords: ${keywords.join(', ')}`);
        }

        option.click();
      }),
    );
    cy.wait(1000);
  },

  verifySelectedOptionsInRecordTypeDropdown(type) {
    cy.get('[data-test-selection-option-segment=true]').contains(type).should('be.visible');
  },

  openRecordTypeDropdown() {
    cy.get('button[name=recordType]').click();
    cy.wait(1000);
  },

  searchOptionInRecordTypeDropdown(type) {
    cy.do(new SelectionList().filter(type));
    cy.wait(1000);
  },

  selectOptionInRecordTypeDropdown(type) {
    cy.get('li[role=option]').contains(type).click();
    cy.wait(1000);
  },

  openRecordTypeDropdownAndSearchOption(type) {
    this.openRecordTypeDropdown();
    this.searchOptionInRecordTypeDropdown(type);
  },

  searchOptionInRecordTypeDropdownAndSelectIt(type) {
    this.searchOptionInRecordTypeDropdown(type);
    this.selectOptionInRecordTypeDropdown(type);
  },

  openRecordTypeDropdownSearchOptionAndSelectIt(type) {
    this.openRecordTypeDropdown();
    this.searchOptionInRecordTypeDropdownAndSelectIt(type);
  },

  verifyRecordTypeDropdownOptions(type) {
    cy.then(() => new SelectionList().optionList()).then((options) => {
      cy.expect(options).to.include(type);
    });
  },

  verifyAllOptionsInRecordTypeDropdown(arrayOfTypes) {
    cy.then(() => SelectionList().optionList()).then((options) => {
      cy.expect(options).to.deep.equal(arrayOfTypes);
    });
  },

  verifyRecordTypeAbsentInDropdownOptions() {
    this.verifyRecordTypeDropdownOptions('-List is empty-');
  },

  checkKeyValue(label, value) {
    cy.expect(KeyValue(label, { value }).exists());
  },

  verifyListNameLabel(value) {
    this.checkKeyValue('List name', value);
  },

  verifyListDescriptionLabel(value) {
    this.checkKeyValue('Description', value);
  },

  verifyVisibilityLabel(value) {
    this.checkKeyValue('Visibility', value);
  },

  verifyRecordType(recordType) {
    this.checkKeyValue('Record type', recordType);
  },

  verifyStatusLabel(value) {
    this.checkKeyValue('Status', value);
  },

  selectVisibility(visibility) {
    cy.do(RadioButton(visibility).click());
    cy.wait(500);
    // this.waitForSpinnerToDisappear();
    cy.wait(500);
  },

  verifyVisibility(visibility, selected) {
    cy.expect(RadioButton(visibility).has({ checked: selected }));
  },

  selectStatus(status) {
    cy.do(RadioButton(status).click());
    // this.waitForSpinnerToDisappear();
    cy.wait(500);
  },

  verifyStatus(status, selected) {
    cy.expect(RadioButton(status).has({ checked: selected }));
  },

  verifySuccessCalloutMessage(message) {
    cy.wait(500);
    cy.expect(Callout({ type: calloutTypes.success }).is({ textContent: message }));
  },

  verifyListSavedCalloutMessage(listName) {
    this.verifySuccessCalloutMessage(`List ${listName} saved.`);
  },

  verifyListExportGeneratedCalloutMessage(listName) {
    this.verifySuccessCalloutMessage(
      `Export of ${listName} is being generated. This may take some time for larger lists.`,
    );
  },

  verifyListExportedCalloutMessage(listName) {
    this.verifySuccessCalloutMessage(`List ${listName} was successfully exported to CSV.`);
  },

  verifyCalloutMessage(message) {
    cy.expect(Callout(including(message)).exists());
  },

  verifyMultipleTenantsMessageBanner() {
    cy.expect(
      MessageBanner({
        textContent: 'This list may contain records from multiple tenants.',
      }).exists(),
    );
  },

  closeListDetailsPane() {
    cy.wait(5000);
    cy.get('div[class^=paneMenu] > button[icon=times]').realClick();
    cy.wait(1000);
  },

  verifyListIsNotPresent(listName) {
    cy.wait(5000);
    cy.get('#OverlayContainer').contains(listName).should('not.exist');
  },

  verifyListIsPresent(listName) {
    cy.wait(5000);
    return cy.get('*[class^="mclRowContainer"]').contains(listName).should('be.visible');
  },

  verifyRecordsNumber(number, isVerifyPaneHeader = true) {
    // UI renders counts with thousands separators, e.g. 1841 -> "1,841".
    // Non-numeric values (e.g. 'No') are used as is.
    const rawNumber = String(number).replace(/,/g, '');
    const recordsFoundText = `${rawNumber.trim() && !Number.isNaN(Number(rawNumber)) ? formatNumber(Number(rawNumber)) : number} records found`;
    if (isVerifyPaneHeader) {
      cy.get('[class^=paneHeader-]').contains(recordsFoundText).should('be.visible');
    }
    cy.get('#results-viewer-accordion').contains(recordsFoundText).should('be.visible');
  },

  verifySingleRecordNumber(isVerifyPaneHeader = true) {
    if (isVerifyPaneHeader) {
      cy.get('[class^=paneHeader-]').contains('1 record found').should('be.visible');
    }
    cy.get('#results-viewer-accordion').contains('1 record found').should('be.visible');
  },

  verifyLandingPageRecordsCount(number) {
    cy.expect(listsPane.has({ subtitle: including(`${number} records found`) }));
  },

  verifyListDetailsHeaderWithIcon(listName) {
    cy.expect(PaneHeader(including(listName)).exists());
    cy.get('[class^=paneHeader-]')
      .contains(listName)
      .parents('[class^=paneHeader-]')
      .find('[class*="appIcon"]')
      .should('be.visible');
  },

  verifyQuery(query) {
    cy.get('#results-viewer-accordion').contains(`Query: (${query})`).should('be.visible');
  },

  getQueryText() {
    return cy.get('#results-viewer-accordion').contains('Query:').invoke('text');
  },

  verifyRecordWithContent(content) {
    cy.expect(MultiColumnListCell({ content }).exists());
  },

  selectResultColumn(columnName) {
    cy.do(Checkbox(columnName).checkIfNotSelected());
  },

  uncheckSelectedColumn(columnName) {
    cy.do(Checkbox(columnName).uncheckIfSelected());
  },

  uncheckAllSelectedColumns() {
    cy.wait(2000);
    cy.get('[role=columnheader]').then((headers) => {
      headers.each((_index, header) => {
        cy.do(Checkbox(header.innerText).uncheckIfSelected());
      });
    });
  },

  verifyResultColumnDisplayed(columnName) {
    cy.do(resultViewerTable.scrollHeaderIntoView(columnName));
    cy.expect(resultViewerTable.find(MultiColumnListHeader(columnName)).exists());
  },

  verifyNoRecordsInListDetails() {
    cy.contains('No records found').should('be.visible');
    cy.get(`${resultViewerTableSelector} [data-row-index]`).should('not.exist');
  },

  verifyRecordValueAbsentInResultTable(value, timeout = 2000) {
    cy.wait(timeout);
    cy.expect(resultViewerTable.find(MultiColumnListCell(value)).absent());
  },

  verifyLandingPageTableColumns(expectedColumns) {
    cy.get('[role=columnheader]').then((headers) => {
      const columnNames = [...headers].map((header) => header.innerText.trim());
      expect(columnNames).to.include.members(expectedColumns);
    });
  },

  verifyListDetailsInRecordsTable(expectedDetails) {
    cy.then(() => MultiColumnListCell({ content: expectedDetails.name }).row()).then((index) => {
      const targetRow = MultiColumnListRow({ indexRow: `row-${index}` });

      if (expectedDetails.name) {
        cy.expect(
          targetRow
            .find(MultiColumnListCell({ column: 'List name', content: expectedDetails.name }))
            .exists(),
        );
      }
      if (expectedDetails.recordType) {
        cy.expect(
          targetRow
            .find(
              MultiColumnListCell({ column: 'Record type', content: expectedDetails.recordType }),
            )
            .exists(),
        );
      }
      if (expectedDetails.records !== undefined) {
        cy.expect(
          targetRow
            .find(MultiColumnListCell({ column: 'Records', content: expectedDetails.records }))
            .exists(),
        );
      }
      if (expectedDetails.status) {
        cy.expect(
          targetRow
            .find(MultiColumnListCell({ column: 'Status', content: expectedDetails.status }))
            .exists(),
        );
      }
      if (expectedDetails.source) {
        cy.expect(
          targetRow
            .find(MultiColumnListCell({ column: 'Source', content: expectedDetails.source }))
            .exists(),
        );
      }
      if (expectedDetails.lastUpdated === '') {
        cy.do(targetRow.find(MultiColumnListCell({ column: 'Last updated', content: '' })));
      } else if (expectedDetails.lastUpdated) {
        cy.expect(
          targetRow
            .find(
              MultiColumnListCell({
                column: 'Last updated',
                content: expectedDetails.lastUpdated,
              }),
            )
            .exists(),
        );
      }
      if (expectedDetails.visibility) {
        cy.expect(
          targetRow
            .find(
              MultiColumnListCell({ column: 'Visibility', content: expectedDetails.visibility }),
            )
            .exists(),
        );
      }
    });
  },

  verifyLandingPagePaginationButtonsState({ previous, next }) {
    cy.expect(listsTable.find(Button('Previous')).has({ disabled: previous }));
    cy.expect(listsTable.find(Button('Next')).has({ disabled: next }));
  },

  clickLandingPageNextButton() {
    cy.do(listsTable.find(Button('Next')).click());
    cy.wait(1000);
  },

  clickLandingPagePreviousButton() {
    cy.do(listsTable.find(Button('Previous')).click());
    cy.wait(1000);
  },

  getLandingPageColumnHeader(columnName) {
    return cy
      .get('[role=columnheader]')
      .filter((_, header) => header.innerText.trim() === columnName);
  },

  clickLandingPageColumnHeader(columnName) {
    cy.do(listsTable.find(MultiColumnListHeader(columnName)).click());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
  },

  // iconType is one of 'ascending', 'descending', 'unsorted' (the "up-down" icon) or 'none'
  verifyLandingPageColumnSortIcon(columnName, iconType) {
    const expectedClass = sortIconClasses[iconType];
    const expectedAriaSort = expectedClass && iconType !== 'unsorted' ? iconType : 'none';
    this.getLandingPageColumnHeader(columnName).should(($header) => {
      expect($header.attr('aria-sort'), `"${columnName}" column aria-sort`).to.equal(
        expectedAriaSort,
      );
      Object.entries(sortIconClasses).forEach(([icon, className]) => {
        const assertion = expect($header.attr('class'), `"${columnName}" column "${icon}" icon`);
        if (className === expectedClass) assertion.to.contain(className);
        else assertion.to.not.contain(className);
      });
    });
  },

  verifyLandingPageColumnIsNotSortable(columnName) {
    this.verifyLandingPageColumnSortIcon(columnName, 'none');
    this.getLandingPageColumnHeader(columnName)
      .find('[data-test-clickable-header]')
      .should('not.exist');
  },

  verifyDisplayedListsOrder(expectedListNames) {
    cy.get(listsTableRowSelector).should(($rows) => {
      expect(displayedListNames($rows)).to.deep.equal(expectedListNames);
    });
  },

  // The next two pin a result set down without asserting an exact records count, which a search
  // on a common word cannot do: it also matches lists left behind by other tests.
  verifyListsArePresent(listNames) {
    cy.get(listsTableRowSelector).should(($rows) => {
      const displayed = displayedListNames($rows);
      listNames.forEach((name) => {
        expect(displayed, `"${name}" is displayed`).to.include(name);
      });
    });
  },

  verifyListsAreNotPresent(listNames) {
    cy.get(listsTableRowSelector).should(($rows) => {
      const displayed = displayedListNames($rows);
      listNames.forEach((name) => {
        expect(displayed, `"${name}" is not displayed`).to.not.include(name);
      });
    });
  },

  // Checks the order of the expected lists relative to each other, ignoring any other row.
  // Use it when the table also holds a list whose position cannot be predicted, e.g. a system
  // generated list whose records count is environment data.
  verifyDisplayedListsRelativeOrder(expectedListNames) {
    cy.get(listsTableRowSelector).should(($rows) => {
      const isExpected = (name) => expectedListNames.includes(name);
      expect(displayedListNames($rows).filter(isExpected)).to.deep.equal(expectedListNames);
    });
  },

  // Only the top rows are checked, so this works on a page holding more lists than the
  // expected ones (a <MultiColumnList> renders only the rows around the viewport).
  verifyFirstDisplayedListsOrder(expectedListNames) {
    cy.get(listsTableRowSelector).should(($rows) => {
      expect(displayedListNames($rows).slice(0, expectedListNames.length)).to.deep.equal(
        expectedListNames,
      );
    });
  },

  verifyResultCellContains(rowIndex, columnName, content) {
    this.verifyResultColumnDisplayed(columnName);
    cy.expect(
      resultViewerTable
        .find(MultiColumnListRow({ indexRow: `row-${rowIndex}` }))
        .find(MultiColumnListCell({ column: columnName, content: including(content) }))
        .exists(),
    );
  },

  verifyResultCellByIdentifier(identifier, columnName, value) {
    cy.then(() => resultViewerTable.find(MultiColumnListCell(identifier)).row()).then((index) => {
      cy.expect(
        resultViewerTable
          .find(MultiColumnListRow({ indexRow: `row-${index}` }))
          .find(MultiColumnListCell({ column: columnName, content: value }))
          .exists(),
      );
    });
  },

  verifyNoValueInResultCell(rowIndex, columnName) {
    this.verifyResultColumnDisplayed(columnName);
    cy.do(
      resultViewerTable
        .find(MultiColumnListRow({ indexRow: `row-${rowIndex}` }))
        .find(MultiColumnListCell({ column: columnName }))
        .perform((element) => {
          expect(element.innerText.trim()).to.be.oneOf(['—', '-']);
        }),
    );
  },

  verifyDeletedRecordTooltip(rowIndex, tooltipText) {
    cy.do(
      resultViewerTable
        .find(MultiColumnListRow({ indexRow: `row-${rowIndex}` }))
        .find(MultiColumnListCell({ column: 'User — Active', content: including('Deleted') }))
        .find(Icon())
        .hoverMouse(),
    );
    cy.expect(Tooltip({ text: tooltipText }).exists());
  },

  waitForCompilingAnimationToDisappear() {
    cy.get('[class^=compilerWrapper]', { timeout: 120000 }).should('not.exist');
  },

  verifyRefreshCompleteCallout(recordsCount) {
    cy.contains(`Refresh complete with ${recordsCount} records: View updated list`, {
      timeout: 90000,
    }).should('be.visible');
  },

  openList(listName) {
    cy.do(
      ListRow(including(listName))
        .find(MultiColumnListCell({ content: listName }))
        .find(Button(listName))
        .click(),
    );
    cy.wait(1000);
    this.waitForCompilingToComplete();
  },

  verifyListsPaneIsEmpty() {
    cy.expect(HTML('The list contains no items').exists());
  },

  findResultRowIndexByContent(content) {
    return cy
      .get('*[class^="mclCell"]', { timeout: 120000 })
      .contains(content)
      .parent()
      .invoke('attr', 'data-row-inner');
  },

  checkResultSearch(searchResults, rowIndex = 0) {
    cy.wrap(true)
      .then(() => {
        if (searchResults.description) {
          delete searchResults.description;
        }
      })
      .then(() => {
        cy.wrap(Object.values(searchResults)).each((contentToCheck) => {
          cy.expect(
            MultiColumnListRow({ indexRow: `row-${rowIndex}` })
              .find(MultiColumnListCell({ content: including(contentToCheck) }))
              .exists(),
          );
        });
      });
  },

  clickOnAccordionInFilter(accordionName) {
    cy.do(filterPane.find(Accordion(accordionName)).clickHeader());
    cy.wait(500);
  },

  verifyAccordionExpandedInFilter(accordionName) {
    cy.expect(filterPane.find(Accordion(accordionName)).has({ open: true }));
  },

  verifyAccordionCollapsedInFilter(accordionName) {
    cy.expect(filterPane.find(Accordion(accordionName)).has({ open: false }));
  },

  verifyStatusAccordionDefaultContent() {
    cy.expect([
      statusAccordion.find(Checkbox('Active')).has({ checked: true }),
      statusAccordion.find(Checkbox('Inactive')).has({ checked: false }),
      statusAccordion.find(clearFilterButton).exists(),
    ]);
  },

  verifyVisibilityAccordionDefaultContent() {
    cy.expect([
      visibilityAccordion.find(Checkbox('Shared')).has({ checked: false }),
      visibilityAccordion.find(Checkbox('Private')).has({ checked: false }),
    ]);
  },

  verifySourceAccordionDefaultContent() {
    cy.expect([
      sourceAccordion.find(Checkbox('System')).has({ checked: false }),
      sourceAccordion.find(Checkbox('User generated')).has({ checked: false }),
    ]);
  },

  verifyUserFilterAccordionDefaultContent(accordionName) {
    const accordion = filterPane.find(Accordion(accordionName));
    cy.expect([
      accordion.find(MultiSelect({ selectedCount: 0 })).exists(),
      accordion.find(clearFilterButton).absent(),
    ]);
  },

  verifyRecordTypesAccordionDefaultContent() {
    cy.expect([
      recordTypesAccordion.find(MultiSelect({ selectedCount: 0 })).exists(),
      recordTypesAccordion.find(clearFilterButton).absent(),
    ]);
  },

  collapseFilterPane() {
    cy.do(collapseFilterPaneButton.click());
    cy.wait(1000);
  },

  expandFilterPane() {
    cy.do(expandFilterPaneButton.click());
    cy.wait(1000);
  },

  verifyCollapseFilterPaneTooltip(tooltipText = 'Collapse Search & filter pane') {
    cy.do(collapseFilterPaneButton.hoverMouse());
    cy.expect(Tooltip({ text: tooltipText }).exists());
  },

  verifyExpandFilterPaneTooltip(tooltipText = 'Expand Search & filter pane') {
    cy.do(expandFilterPaneButton.hoverMouse());
    cy.expect(Tooltip({ text: tooltipText }).exists());
  },

  selectActiveLists() {
    cy.wait(1000);
    cy.do(activeCheckbox.checkIfNotSelected());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
    cy.wait(1000);
  },

  unselectActiveLists() {
    cy.wait(1000);
    cy.do(activeCheckbox.uncheckIfSelected());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
    cy.wait(1000);
  },

  selectInactiveLists() {
    cy.wait(1000);
    cy.do(inactiveCheckbox.checkIfNotSelected());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
    cy.wait(1000);
  },

  selectSharedLists() {
    cy.wait(1000);
    cy.do(sharedCheckbox.checkIfNotSelected());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
    cy.wait(1000);
  },

  selectPrivateLists() {
    cy.wait(1000);
    cy.do(privateCheckbox.checkIfNotSelected());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
    cy.wait(1000);
  },

  selectSystemSource() {
    cy.wait(1000);
    cy.do(sourceAccordion.find(Checkbox('System')).checkIfNotSelected());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
    cy.wait(1000);
  },

  selectUserGeneratedSource() {
    cy.wait(1000);
    cy.do(sourceAccordion.find(Checkbox('User generated')).checkIfNotSelected());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
    cy.wait(1000);
  },

  clickOnCheckbox(name) {
    cy.do(filterPane.find(Checkbox(name)).click());
    cy.wait(1000);
  },

  verifyRecordTypeMultiSelectDropdownDisplayed() {
    cy.expect(recordTypesAccordion.find(MultiSelect()).exists());
  },

  openRecordTypeFilter() {
    cy.do(recordTypesAccordion.find(MultiSelect()).open());
    cy.wait(1000);
  },

  searchRecordTypeFilterInDropdown(type) {
    cy.do(recordTypesAccordion.find(MultiSelect()).filter(type));
    cy.wait(1000);
  },

  selectRecordTypeFilter(type) {
    cy.do(recordTypesAccordion.find(MultiSelect()).choose(type));
    cy.wait(1000);
  },

  deselectRecordTypeFilter(type) {
    cy.do(recordTypesAccordion.find(MultiSelect()).remove(type));
    cy.wait(1000);
  },

  verifyRecordTypeSelectedinFilter(type) {
    cy.expect(recordTypesAccordion.find(MultiSelect()).has({ selected: type }));
  },

  verifyUserSelectedinFilter(accordionName, userName) {
    const accordion = accordionName === 'Created by' ? createdByAccordion : updatedByAccordion;
    const selected = Array.isArray(userName) ? userName : [userName];
    cy.expect(accordion.find(MultiSelect()).has({ selected }));
  },

  verifyRecordTypeFilterDropdownContainsOptions(options) {
    options.forEach((option) => {
      cy.expect(MultiSelectOption(including(option)).exists());
    });
  },

  verifyRecordTypeFilterDropdownNoMatchingItem() {
    cy.get('[class^=multiSelectEmptyMessage-]')
      .contains('No matching items found!')
      .should('be.visible');
  },

  verifyUserFilterMultiSelectDropdownDisplayed(accordionName) {
    const multiSelect = filterPane.find(Accordion(accordionName)).find(MultiSelect());
    cy.expect([multiSelect.exists(), multiSelect.has({ placeholder: '' })]);
  },

  openUserFilterDropdown(accordionName) {
    cy.do(filterPane.find(Accordion(accordionName)).find(MultiSelect()).open());
    cy.wait(1000);
  },

  searchUserInFilterDropdown(accordionName, searchTerm) {
    cy.do(filterPane.find(Accordion(accordionName)).find(MultiSelect()).filter(searchTerm));
    cy.wait(1000);
  },

  verifyUserFilterDropdownContainsUser(userName) {
    cy.expect(MultiSelectOption(including(userName)).exists());
  },

  verifyUserFilterDropdownDoesNotContainUser(userName) {
    cy.expect(MultiSelectOption(including(userName)).absent());
  },

  verifyUserFilterDropdownOptionsSortedAlphabetically() {
    cy.then(() => MultiSelectMenu().optionList()).then((options) => {
      const sortedOptions = [...options].sort((a, b) => a.localeCompare(b));
      expect(options, 'user filter dropdown options sorted alphabetically').to.deep.equal(
        sortedOptions,
      );
    });
  },

  selectUsersInFilter(accordionName, userNames) {
    const names = Array.isArray(userNames) ? userNames : [userNames];
    cy.do(
      filterPane
        .find(Accordion(accordionName))
        .find(MultiSelect())
        .choose(names.map((name) => including(name))),
    );
    cy.wait(1000);
  },

  selectUserInFilterByTypingAndEnter(accordionName, userName) {
    this.openUserFilterDropdown(accordionName);
    // Scoped by the accordion's own DOM id (e.g. "created-by-filter") because the generic
    // "input[class*=multiSelectFilterField]" selector matches every multiselect filter on the
    // pane (Record types, Created by, Updated by), not just the one that is currently open.
    const accordionId = `${accordionName.toLowerCase().replace(/\s+/g, '-')}-filter`;
    cy.get(`#${accordionId} input[class*="multiSelectFilterField"]`).type(`${userName}{enter}`);
    cy.wait(1000);
  },

  removeUserFromFilter(accordionName, userName) {
    cy.do(
      filterPane
        .find(Accordion(accordionName))
        .find(ValueChipRoot(including(userName)))
        .find(Button({ icon: 'times' }))
        .click(),
    );
    cy.wait(1000);
  },

  verifyUserChipDisplayed(accordionName, userName) {
    const chip = filterPane.find(Accordion(accordionName)).find(ValueChipRoot(including(userName)));
    cy.expect([chip.exists(), chip.find(Button({ icon: 'times' })).has({ disabled: false })]);
  },

  verifyUserChipAbsent(accordionName, userName) {
    cy.expect(
      filterPane
        .find(Accordion(accordionName))
        .find(ValueChipRoot(including(userName)))
        .absent(),
    );
  },

  verifyCheckboxChecked(name) {
    cy.expect(filterPane.find(Checkbox(name)).has({ checked: true }));
  },

  verifyCheckboxUnchecked(name) {
    cy.expect(filterPane.find(Checkbox(name)).has({ checked: false }));
  },

  clickOnClearFilterButton(accordionName) {
    cy.do(
      filterPane
        .find(Accordion(accordionName))
        .find(Button({ icon: 'times-circle-solid' }))
        .click(),
    );
  },

  verifyClearFilterButton(accordionName) {
    cy.wait(200);
    cy.expect(
      filterPane
        .find(Accordion(accordionName))
        .find(Button({ icon: 'times-circle-solid' }))
        .exists(),
    );
  },

  verifyClearFilterButtonAbsent(accordionName) {
    cy.expect(
      filterPane
        .find(Accordion(accordionName))
        .find(Button({ icon: 'times-circle-solid' }))
        .absent(),
    );
  },

  clickOnFindUserButton(accordionName) {
    cy.do(filterPane.find(Accordion(accordionName)).find(Button('Find User')).click());
  },

  verifySelectUserModalDefaultContent() {
    cy.expect([
      selectUserModal.exists(),
      selectUserModal.find(HTML(including('User search'))).exists(),
      selectUserSearchButton.has({ disabled: true }),
      selectUserResetAllButton.has({ disabled: true }),
      selectUserModal.find(Accordion('Status')).exists(),
      selectUserModal.find(Accordion('Patron group')).exists(),
      selectUserModal.find(Accordion('User type')).exists(),
      selectUserModal.find(HTML(including('User Search Results'))).exists(),
      selectUserModal.find(HTML(including('Enter search criteria to start'))).exists(),
      selectUserModal.find(HTML(including('Choose a filter or enter a search'))).exists(),
    ]);
  },

  findAndSelectUserInModal(userName) {
    cy.do([selectUserSearchField.fillIn(userName), selectUserSearchButton.click()]);
    cy.expect(selectUserModal.find(MultiColumnListCell(including(userName))).exists());
    cy.do(selectUserModal.find(MultiColumnListRow({ index: 0 })).click());
    cy.expect(selectUserModal.absent());
  },

  verifyFindUserFieldDisplaysUser(accordionName, userName) {
    cy.expect(
      filterPane
        .find(Accordion(accordionName))
        .find(TextField())
        .has({ value: including(userName) }),
    );
  },

  verifyNoResultsFoundMessage() {
    cy.expect(
      HTML(including('No results found. Please check your spelling and filters.')).exists(),
    );
  },

  verifyNumberOfListsDisplayed(count) {
    cy.get('div[class^="mclRowContainer--"]').find('[data-row-index]').should('have.length', count);
  },

  verifyAtLeastOneListDisplayed() {
    cy.get('div[class^="mclRowContainer--"]')
      .find('[data-row-index]')
      .should('have.length.at.least', 1);
  },

  resetAllFilters() {
    cy.wait(1000);
    cy.get('button[id="clickable-reset-all"]').then((element) => {
      const disabled = element.attr('disabled');
      if (!disabled) {
        cy.do(resetAllButton.click());
        cy.wait(2000);
      }
    });
    cy.expect([
      resetAllButton.has({ disabled: true }),
      statusAccordion.find(Checkbox('Active')).has({ checked: true }),
      statusAccordion.find(clearFilterButton).exists(),
    ]);
    cy.wait(2000);
  },

  verifyResetAllButtonEnabled() {
    cy.expect(resetAllButton.has({ disabled: false }));
  },

  verifyResetAllButtonDisabled() {
    cy.expect(resetAllButton.has({ disabled: true }));
  },

  fillInSearchField(searchTerm) {
    cy.do(searchField.fillIn(searchTerm));
  },

  pressEnterInSearchField() {
    cy.get('#input-record-search').type('{enter}');
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
  },

  clickOnSearchButton() {
    cy.do(searchButton.click());
    cy.wait(1000);
    this.waitForSpinnerToDisappear();
  },

  verifyListsPaneRecordsCount(count) {
    let text;
    if (count === 0) {
      text = 'No records found';
    } else if (count === 1) {
      text = '1 record found';
    } else {
      text = `${count} records found`;
    }
    cy.get('[class^=paneHeader-]').contains(text).should('be.visible');
  },

  getListsPaneRecordsCount() {
    const pattern = /([\d,]+) records? found/;
    return cy
      .get('[class^=paneHeader-]')
      .contains(pattern)
      .invoke('text')
      .then((text) => Number(text.match(pattern)[1].replace(/,/g, '')));
  },

  // Use on searches broad enough to also match lists left behind by other tests, where the
  // exact number of results is not this test's to predict.
  verifyListsPaneRecordsCountAtLeast(count) {
    const pattern = /([\d,]+) records? found/;
    cy.get('[class^=paneHeader-]')
      .contains(pattern)
      .invoke('text')
      .then((text) => {
        const displayedCount = Number(text.match(pattern)[1].replace(/,/g, ''));
        expect(displayedCount, 'lists found, shown under the "Lists" pane label').to.be.at.least(
          count,
        );
      });
  },

  verifyNoResultsFoundForSearchTerm(searchTerm) {
    cy.contains(
      `No results found for "${searchTerm}". Please check your spelling and filters.`,
    ).should('be.visible');
  },

  verifySearchFieldDisplayed() {
    cy.expect(searchField.exists());
  },

  verifySearchFieldValue(value) {
    cy.expect(searchField.has({ value }));
  },

  verifySearchFieldEmpty() {
    cy.expect(searchField.has({ value: '' }));
  },

  verifySearchButtonEnabled() {
    cy.expect(searchButton.has({ disabled: false }));
  },

  verifySearchButtonDisabled() {
    cy.expect(searchButton.has({ disabled: true }));
  },

  verifyClearSearchButtonDisplayed() {
    cy.expect(clearSearchButton.exists());
  },

  verifyClearSearchButtonAbsent() {
    cy.expect(clearSearchButton.absent());
  },

  clickOnClearSearchButton() {
    cy.do(clearSearchButton.click());
  },

  selectCreatedByFilter(userName) {
    cy.do(Button({ id: 'accordion-toggle-button-created-by-filter' }).click());
    cy.do(createdByAccordion.find(MultiSelect()).filter(userName));
    cy.wait(1000);
    cy.do(createdByAccordion.find(MultiSelect()).choose(including(userName)));
    cy.wait(1000);
  },

  selectUpdatedByFilter(userName) {
    cy.do(Button({ id: 'accordion-toggle-button-updated-by-filter' }).click());
    cy.do(updatedByAccordion.find(MultiSelect()).filter(userName));
    cy.wait(1000);
    cy.do(updatedByAccordion.find(MultiSelect()).choose(including(userName)));
    cy.wait(1000);
  },

  selectList(listName) {
    cy.contains(listName).click();
  },

  verifyListIsSaved(listName) {
    cy.contains(`List ${listName} saved.`);
  },

  viewUpdatedList() {
    cy.wait(1000);
    cy.contains('View updated list', { timeout: 90000 }).click();
    cy.wait(1000);
  },

  verifyYouDoNotHavePermissionsToViewThisListIsShown() {
    cy.wait(1000);
    cy.contains('You do not have permission to view this list', { timeout: 15000 }).should(
      'be.visible',
    );
  },

  verifyNoPermissionWarning() {
    cy.expect(HTML("You don't have permission to view this app/record").exists());
  },

  verifyNoEntityTypePermissionsWarning() {
    cy.expect(
      HTML(including('You do not have the required permissions to use the Lists app')).exists(),
    );
  },

  verifyListsFilteredByStatus: (filters) => {
    const cells = [];
    cy.get('div[class^="mclRowContainer--"]')
      .find('[data-row-index]')
      .each(($row) => {
        cy.get('[class*="mclCell-"]:nth-child(4)', { withinSubject: $row })
          .invoke('text')
          .then((cellValue) => {
            cells.push(cellValue);
          });
      })
      .then(() => {
        cy.expect(ArrayUtils.compareArrays(cells, filters)).to.equal(true);
      });
  },

  verifyListsFilteredByRecordType: (filter) => {
    cy.wait(500);
    const filters = Array.isArray(filter) ? filter : [filter];
    cy.get('div[class^="mclRowContainer--"]')
      .find('[data-row-index]')
      .each(($row) => {
        cy.get('[class*="mclCell-"]:nth-child(2)', { withinSubject: $row })
          .invoke('text')
          .then((cellValue) => {
            cy.expect(cellValue).to.be.oneOf(filters);
          });
      });
  },

  verifyListsFilteredByVisibility: (filters) => {
    const cells = [];
    cy.get('div[class^="mclRowContainer--"]')
      .find('[data-row-index]')
      .each(($row) => {
        cy.get('[class*="mclCell-"]:nth-child(7)', { withinSubject: $row })
          .invoke('text')
          .then((cellValue) => {
            cells.push(cellValue);
          });
      })
      .then(() => {
        cells.forEach((cell) => {
          cy.expect(cell).to.be.oneOf(filters);
        });
      });
  },

  verifyListsFilteredByUser: (filter) => {
    const filters = Array.isArray(filter) ? filter : [filter];
    const cells = [];
    cy.get('div[class^="mclRowContainer--"]')
      .find('[data-row-index]')
      .each(($row) => {
        cy.get('[class*="mclCell-"]:nth-child(5)', { withinSubject: $row })
          .invoke('text')
          .then((cellValue) => {
            cells.push(cellValue);
          });
      })
      .then(() => {
        cells.forEach((cell) => {
          cy.expect(filters.some((user) => cell.includes(user))).to.equal(true);
        });
      });
  },

  verifyListsFilteredBySource: (filters) => {
    const cells = [];
    cy.get('[role=columnheader]').then((headers) => {
      const columnIndex =
        [...headers].findIndex((header) => header.innerText.trim() === 'Source') + 1;

      cy.get('div[class^="mclRowContainer--"]')
        .find('[data-row-index]')
        .each(($row) => {
          cy.get(`[class*="mclCell-"]:nth-child(${columnIndex})`, { withinSubject: $row })
            .invoke('text')
            .then((cellValue) => {
              cells.push(cellValue);
            });
        })
        .then(() => {
          const expectSystem = filters.includes('System');
          const expectUserGenerated = filters.includes('User generated');

          cells.forEach((cell) => {
            if (expectSystem && !expectUserGenerated) {
              cy.expect(cell).to.equal('System');
            } else if (expectUserGenerated && !expectSystem) {
              cy.expect(cell).to.not.equal('System');
              cy.expect(cell).to.not.equal('');
            } else {
              cy.expect(cell).to.not.equal('');
            }
          });
        });
    });
  },

  verifySourceColumnCellDisplaysOnSingleLine() {
    cy.get('div[class^="mclRowContainer--"]')
      .find('[data-row-index]')
      .first()
      .find('[class*="mclCell-"]:nth-child(3)')
      .then(($cell) => {
        expect($cell[0].scrollHeight).to.be.at.most($cell[0].clientHeight + 1);
      });
  },

  verifyListNameCellDisplaysOnSingleLine(listName) {
    cy.contains('[class*="mclCell-"]:nth-child(1)', listName).then(($cell) => {
      expect($cell[0].scrollHeight).to.be.at.most($cell[0].clientHeight + 1);
    });
  },

  checkDownloadedFile(fileName, header = '"Fee/fine owner","Fee/fine type"') {
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(3000); // wait for the file to load
    cy.readFile(`cypress/downloads/${fileName}.csv`).then((fileContent) => {
      // Split the contents of a file into lines
      const fileRows = fileContent.split('\n');

      expect(fileRows[0].trim()).to.contain(header);
    });
  },

  checkDownloadedFileArray(fileName, headers) {
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(3000); // wait for the file to load
    cy.readFile(`cypress/downloads/${fileName}.csv`).then((fileContent) => {
      // Split the contents of a file into lines
      const fileRows = fileContent.split('\n');
      const fileHeaders = fileRows[0].trim();

      headers.forEach((header) => {
        expect(fileHeaders).to.contain(header);
      });
    });
  },

  deleteDownloadedFile(fileName) {
    const filePath = `cypress\\downloads\\${fileName}.csv`;
    cy.exec(`del "${filePath}"`, { failOnNonZeroExit: false });
  },
};

const QueryBuilder = {
  queryBuilderActions() {
    this.queryBuilderActionsWithParameters('User — Active', '==', 'True');
  },

  queryBuilderActionsWithParameters(parameter, operator, value) {
    cy.get('#field-option-0').click();
    cy.contains(parameter).click();
    cy.get('[data-testid="operator-option-0"]').select(operator);
    cy.get('[data-testid="data-input-select-boolType"]').find('button').click();
    cy.do(SelectionList().select(value));
    cy.do(testQuery.click());
    cy.wait(2000);
    cy.do(runQueryAndSave.click());
    cy.wait(2000);
  },

  testQuery() {
    cy.do(testQuery.click());
    cy.wait(1000);
  },

  runQueryAndSave() {
    cy.do(runQueryAndSave.click());
    cy.wait(2000);
  },

  changeQueryBoolValue(value) {
    let valueToSet = 'False';
    if (value === true) {
      valueToSet = 'True';
    }
    cy.wait(1000);
    // Click the button to open the selection dropdown
    cy.get('[data-testid="data-input-select-boolType"]').find('button').click();
    // Select the value from the now-open SelectionList
    cy.do(SelectionList().select(valueToSet));
    cy.wait(500);
  },

  verifyQueryHeader(header) {
    cy.get('[class^="mclContainer"] [class^="mclScrollable"]').scrollTo('right', {
      ensureScrollable: false,
    });
    // cy.xpath(`//div[contains(@id, 'list-column-pol') and contains(., '${header}')]`).scrollIntoView();
    cy.expect(MultiColumnListHeader(header).exists());
  },

  cancelQueryBuilder() {
    cy.wait(500);
    cy.xpath(
      './/*[contains(@class, "LayerRoot") and @aria-label="Build query"]//button[.="Cancel"]',
    ).click();
    cy.wait(500);
  },

  verifyQueryValue(value, condition, locator, valueInColumn = '') {
    let columnNumber = 0;
    cy.wrap(true)
      .then(() => {
        cy.wait(1000);
        if (locator) {
          cy.xpath(`count(//div[@id="${locator}"]/preceding-sibling::div)`).should('exist');
          cy.xpath(`count(//div[@id="${locator}"]/preceding-sibling::div)`)
            .then(($index) => {
              columnNumber = $index;
            })
            .then(() => {
              cy.log(`Column number is: ${columnNumber}`);
            });
        }
      })
      .then(() => {
        cy.get('div[class^="mclRowContainer--"]')
          .find('[data-row-index]')
          .each(($el, index) => {
            cy.log(`Index is: ${index}, column number is: ${columnNumber}`);
            switch (condition) {
              case 'equals':
                if (locator) {
                  cy.expect(
                    MultiColumnListCell({
                      row: index,
                      columnIndex: columnNumber,
                      content: value,
                    }).exists(),
                  );
                } else {
                  cy.expect(MultiColumnListCell({ row: index, content: value }).exists());
                }
                break;
              case 'contains':
                if (locator) {
                  cy.expect(
                    MultiColumnListCell({
                      row: index,
                      columnIndex: columnNumber,
                      content: including(value),
                    }).exists(),
                  );
                } else {
                  cy.expect(
                    MultiColumnListCell({ row: index, content: including(value) }).exists(),
                  );
                }
                break;
              case 'in':
                if (locator) {
                  cy.expect(
                    MultiColumnListCell({
                      row: index,
                      columnIndex: columnNumber,
                      content: Array.isArray(valueInColumn)
                        ? or(...valueInColumn.map((v) => including(v)))
                        : including(valueInColumn),
                    }).exists(),
                  );
                } else {
                  cy.expect(
                    MultiColumnListCell({
                      row: index,
                      content: Array.isArray(valueInColumn)
                        ? or(...valueInColumn.map((v) => including(v)))
                        : including(valueInColumn),
                    }).exists(),
                  );
                }
                break;
              case 'not in':
              case 'not equal to':
                if (locator) {
                  cy.expect(
                    MultiColumnListCell({
                      row: index,
                      columnIndex: columnNumber,
                      content: not(including(value)),
                    }).exists(),
                  );
                } else {
                  cy.expect(
                    MultiColumnListCell({ row: index, content: not(including(value)) }).exists(),
                  );
                }
                break;
              case 'is null/empty':
                if (locator) {
                  if (Array.isArray(valueInColumn)) {
                    cy.expect(
                      MultiColumnListCell({
                        row: index,
                        columnIndex: columnNumber,
                        content: or(...valueInColumn),
                      }).exists(),
                    );
                  } else {
                    cy.expect(
                      MultiColumnListCell({
                        row: index,
                        columnIndex: columnNumber,
                        content: valueInColumn,
                      }).exists(),
                    );
                  }
                } else {
                  cy.expect(MultiColumnListCell({ row: index, content: '' }).exists());
                }
                break;
              default:
                // cy.log('not implemented yet');
                break;
            }
          });
      });
  },

  verifyPreviewOfRecordsMatched() {
    cy.xpath('.//h3[starts-with(., "Query returns")]').then(($element) => {
      const text = $element.text();
      const [totalRecordsStr, previewRecordsStr] = text.match(/[\d,]+/g);
      const [totalRecords, previewRecords] = [totalRecordsStr, previewRecordsStr].map((value) => {
        return Number(value.replace(/,/g, ''));
      });
      const totalRecordText = pluralize(totalRecords, 'record');
      const previewCount = Math.min(previewRecords, 100);
      const previewRecordText = pluralize(previewCount, 'record');

      expect(text.startsWith(`Query returns ${totalRecordsStr} ${totalRecordText}.`)).to.equal(
        true,
      );
      expect(text).to.include(`${previewCount} ${previewRecordText}`);
    });
  },

  getNumberOfRows() {
    const searchTerm = 'Query returns ';
    cy.contains(searchTerm).should('be.visible');
    return cy.xpath(`.//h3[starts-with(., "${searchTerm}")]`).then(($element) => {
      cy.wrap(true).then(() => {
        const text = $element.text().replace(`${searchTerm}`, '').replace(' records', '');
        return text.replace(text.substr(text.indexOf('.')), '');
      });
    });
  },

  getNumberOfFoundRecordsFromPaneHeader(listName) {
    return cy
      .get('[class^=paneHeader-]')
      .contains(listName)
      .closest('[class^=paneHeader-]')
      .contains(/records? found/)
      .invoke('text')
      .then((text) => {
        const match = text.match(/(\d+) records? found/);
        return match ? Number(match[1]) : 0;
      });
  },

  verifyEmbeddedTableInResultsRow(tableType, identifier, expectedData, tableIndex = 0) {
    const headers = embeddedTableHeadersMap[tableType];
    if (!headers) {
      throw new Error(
        `Unknown table type: ${tableType}. Available types: ${Object.keys(embeddedTableHeadersMap).join(', ')}`,
      );
    }

    // Normalize input to always be an array
    const dataToVerify = Array.isArray(expectedData) ? expectedData : [expectedData];

    cy.then(() => resultViewerTable.find(MultiColumnListCell(identifier)).row()).then(
      (rowIndex) => {
        // Find the DynamicTable specifically within this row
        cy.get(`[data-row-index="row-${rowIndex}"]`).within(() => {
          // Verify table headers
          cy.get('[class^="DynamicTable-"]')
            .eq(tableIndex)
            .find('tr')
            .eq(0)
            .then((headerRow) => {
              const headerCells = headerRow.find('th');

              headers.forEach((header, index) => {
                cy.wrap(headerCells.eq(index)).should('have.text', header);
              });
            });

          // Verify each expected row exists
          dataToVerify.forEach((dataObj) => {
            const expectedValues = extractValuesForTableType(tableType, dataObj);

            cy.get('[class^="DynamicTable-"]')
              .find('tbody tr')
              .should(($rows) => {
                const matchingRow = Array.from($rows).find((row) => {
                  const rowText = Cypress.$(row).text().trim();
                  const expectedRowText = expectedValues.join('').trim();
                  return rowText === expectedRowText;
                });

                if (!matchingRow) {
                  throw new Error(
                    `Could not find a row in table "${tableType}" containing all values: [${expectedValues.join(', ')}] for entity with identifier "${identifier}"`,
                  );
                }
              });
          });
        });
      },
    );
  },
};

const API = {
  buildQueryOnActiveUsers() {
    return this.getAllEntityTypesViaApi().then((response) => {
      const filteredEntityTypeId = response.body.entityTypes.find(
        (entityType) => entityType.label === 'Users',
      ).id;
      return {
        query: {
          entityTypeId: filteredEntityTypeId,
          fqlQuery: '{"users.active":{"$eq":"true"}}',
        },
        fields: ['users.active', 'user.id'],
        uiQuery: 'users.active == True',
      };
    });
  },

  buildQueryOnActiveUsersWithZeroRecords() {
    return this.getAllEntityTypesViaApi().then((response) => {
      const filteredEntityTypeId = response.body.entityTypes.find(
        (entityType) => entityType.label === 'Users',
      ).id;
      return {
        query: {
          entityTypeId: filteredEntityTypeId,
          fqlQuery: '{"users.id":{"$eq":"1234567890"}}',
        },
        fields: ['users.active', 'user.id'],
        uiQuery: 'users.id == 1234567890',
      };
    });
  },

  buildQueryOnSingleUserById(userId) {
    return this.getAllEntityTypesViaApi().then((response) => {
      const filteredEntityTypeId = response.body.entityTypes.find(
        (entityType) => entityType.label === 'Users',
      ).id;
      return {
        query: {
          entityTypeId: filteredEntityTypeId,
          fqlQuery: `{"users.id":{"$eq":"${userId}"}}`,
        },
        fields: ['users.active', 'users.id'],
        uiQuery: `users.id == ${userId}`,
      };
    });
  },

  buildQueryOnActiveUsersWithUsernames() {
    return this.getAllEntityTypesViaApi().then((response) => {
      const filteredEntityTypeId = response.body.entityTypes.find(
        (entityType) => entityType.label === 'Users',
      ).id;
      return {
        query: {
          entityTypeId: filteredEntityTypeId,
          fqlQuery:
            '{"$and":[{"users.active":{"$eq":"true"}},{"users.username":{"$empty":false}}]}',
        },
        fields: ['users.active', 'users.id', 'users.username'],
      };
    });
  },

  // supposed to contain big amount of data (on cypress env it approximately contains 6000+ records)
  buildQueryOnAllInstances() {
    return this.getAllEntityTypesViaApi().then((response) => {
      const filteredEntityTypeId = response.body.entityTypes.find(
        (entityType) => entityType.label === 'Instances',
      ).id;
      return {
        query: {
          entityTypeId: filteredEntityTypeId,
          fqlQuery: '{"instance.source":{"$ne":"LINKED_DATA"}}',
        },
        fields: [
          'instance.hrid',
          'instance.title',
          'instance.instance_type_name',
          'instance.source',
        ],
      };
    });
  },

  createQueryViaApi(query) {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'query',
        body: query,
        isDefaultSearchParamsRequired: false,
      })
      .then((response) => {
        return {
          queryId: response.body.queryId,
          fqlQuery: query.fqlQuery,
        };
      });
  },

  getQueryViaApi(queryId, searchParameters) {
    return cy.okapiRequest({
      method: 'GET',
      path: `query/${queryId}`,
      isDefaultSearchParamsRequired: false,
      searchParams: searchParameters,
    });
  },

  createViaApi(list) {
    function createList(listToCreate) {
      return cy
        .okapiRequest({
          method: 'POST',
          path: 'lists',
          body: listToCreate,
          isDefaultSearchParamsRequired: false,
        })
        .then((newListResponse) => {
          return newListResponse.body;
        });
    }

    const newList = JSON.parse(JSON.stringify(list));
    if (newList.entityTypeId) {
      return createList(newList);
    } else {
      return this.getAllEntityTypesViaApi().then((response) => {
        newList.entityTypeId = response.body.entityTypes.find(
          (entityType) => entityType.label === newList.recordType,
        ).id;
        delete newList.recordType;
        return createList(newList);
      });
    }
  },

  getViaApi() {
    return cy.okapiRequest({
      method: 'GET',
      path: 'lists',
    });
  },

  getTotalRecordsViaApi() {
    return this.getViaApi().then((response) => {
      return response.body.totalRecords;
    });
  },

  getListByIdViaApi(listId) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: `lists/${listId}`,
        isDefaultSearchParamsRequired: false,
      })
      .then((response) => {
        return response.body;
      });
  },

  waitForListToCompleteRefreshViaApi(listId) {
    cy.wait(1000);
    return recurse(
      () => this.getListByIdViaApi(listId),
      (body) => {
        if (body.inProgressRefresh) {
          return false;
        } else if (!body.successRefresh || body.successRefresh.status === 'SUCCESS') {
          return true;
        } else {
          throw new Error('Unknown status of list refresh!');
        }
      },
      {
        limit: 12,
        timeout: 60 * 1000,
        delay: 5000,
      },
    );
  },

  getVersionApi() {
    if (!Cypress.env('LISTS_VERSION_API')) {
      return cy
        .okapiRequest({
          method: 'GET',
          path: 'fqm/version',
          isDefaultSearchParamsRequired: false,
        })
        .then((response) => {
          Cypress.env('LISTS_VERSION_API', response.body);
          return response.body;
        });
    } else {
      return cy.wrap(Cypress.env('LISTS_VERSION_API'));
    }
  },

  getAllEntityTypesViaApi() {
    return cy.okapiRequest({
      method: 'GET',
      path: 'entity-types',
    });
  },

  getAllEntityTypesIncludeAllViaApi() {
    return cy.okapiRequest({
      method: 'GET',
      path: 'entity-types',
      isDefaultSearchParamsRequired: false,
      searchParams: { includeAll: true },
    });
  },

  getEntityTypeIdByNameViaApi(type) {
    return this.getAllEntityTypesViaApi().then((response) => {
      return response.body.entityTypes.find((entityType) => entityType.label === type).id;
    });
  },

  getEntityTypeByIdViaApi(id, { failOnStatusCode = true } = {}) {
    return cy.okapiRequest({
      method: 'GET',
      path: `entity-types/${id}`,
      isDefaultSearchParamsRequired: false,
      failOnStatusCode,
    });
  },

  waitForCustomFieldToBeQueryable(fieldLabel, recordType) {
    return this.getEntityTypeIdByNameViaApi(recordType).then((entityTypeId) => {
      return poll(
        () => this.getEntityTypeByIdViaApi(entityTypeId, { failOnStatusCode: false }),
        ({ body }) => {
          return body.columns?.some(
            ({ labelAlias, queryable }) => labelAlias === fieldLabel && queryable,
          );
        },
        {
          timeout: 360000,
          delay: 15000,
          errorMessage: `"${fieldLabel}" custom field did not become queryable for ${recordType}`,
        },
      );
    });
  },

  waitForFieldLabelToBeAbsent(fieldLabel, recordType) {
    return this.getEntityTypeIdByNameViaApi(recordType).then((entityTypeId) => {
      return poll(
        () => this.getEntityTypeByIdViaApi(entityTypeId, { failOnStatusCode: false }),
        ({ body }) => !body.columns?.some(({ labelAlias }) => labelAlias === fieldLabel),
        {
          timeout: 360000,
          delay: 15000,
          errorMessage: `"${fieldLabel}" custom field did not disappear from ${recordType}`,
        },
      );
    });
  },

  getEntityTypeByIdIncludeAllViaApi(id) {
    return cy.okapiRequest({
      method: 'GET',
      path: `entity-types/${id}`,
      isDefaultSearchParamsRequired: false,
      searchParams: { includeAll: true },
    });
  },

  getEntityTypeDetailsViaApi(id) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: `entity-types/${id}`,
        isDefaultSearchParamsRequired: false,
      })
      .then((response) => {
        return response.body;
      });
  },

  getEntityTypeFieldValuesViaApi(id, fieldName) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: `entity-types/${id}/field-values`,
        isDefaultSearchParamsRequired: false,
        searchParams: {
          field: `${fieldName}`,
          search: '',
        },
      })
      .then((response) => {
        return response.body;
      });
  },

  generateCustomEntityTypeBodyWithoutSources(entityTypeName = '', privateEntityType = true) {
    return {
      id: uuid(),
      name: entityTypeName || `Custom entity type ${getRandomPostfix()}`,
      private: privateEntityType,
    };
  },

  generateCustomEntityTypeBodyWithSources(
    entityTypeName = '',
    entityTypeSources,
    privateEntityType = true,
  ) {
    return {
      ...this.generateCustomEntityTypeBodyWithoutSources(entityTypeName, privateEntityType),
      sources: [...entityTypeSources],
    };
  },

  getSimpleUsersEntityTypeSourceTargetId() {
    return cy.wrap(true).then(() => {
      return 'f2615ea6-450b-425d-804d-6a495afd9308';
    });
  },

  generateSimpleUsersEntityTypeSource() {
    return this.getSimpleUsersEntityTypeSourceTargetId().then((targetSourceId) => {
      return {
        alias: 'simple_users',
        name: 'users',
        type: 'entity-type',
        targetId: targetSourceId,
        essentialOnly: false,
        useIdColumns: true,
      };
    });
  },

  getCustomEntityTypes() {
    return cy.okapiRequest({
      method: 'GET',
      path: 'entity-types/custom',
      failOnStatusCode: false,
    });
  },

  getCustomEntityTypeById(id) {
    return cy.okapiRequest({
      method: 'GET',
      path: `entity-types/custom/${id}`,
      failOnStatusCode: false,
    });
  },

  createCustomEntityType(customEntityTypeBody) {
    return cy.okapiRequest({
      method: 'POST',
      path: 'entity-types/custom',
      body: customEntityTypeBody,
      failOnStatusCode: false,
    });
  },

  updateCustomEntityTypeById(id, customEntityTypeBody) {
    return cy.okapiRequest({
      method: 'PUT',
      path: `entity-types/custom/${id}`,
      body: customEntityTypeBody,
      failOnStatusCode: false,
    });
  },

  deleteCustomEntityTypeById(id) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `entity-types/custom/${id}`,
      failOnStatusCode: false,
    });
  },

  deleteRecursivelyViaApi(id) {
    recurse(
      () => this.deleteViaApi(id),
      (response) => response.status === 204 || response.body.code === 'delete-list.not.found',
      {
        limit: 3,
        timeout: 30 * 1000,
        delay: 10000,
      },
    );
  },

  editViaApi(id, list) {
    return cy
      .okapiRequest({
        method: 'PUT',
        path: `lists/${id}`,
        body: list,
        isDefaultSearchParamsRequired: false,
        failOnStatusCode: false,
      })
      .then((response) => {
        return response;
      });
  },

  refreshViaApi(id) {
    return cy
      .okapiRequest({
        method: 'POST',
        path: `lists/${id}/refresh`,
        isDefaultSearchParamsRequired: false,
        failOnStatusCode: false,
      })
      .then((response) => {
        return response;
      });
  },

  cancelRefreshViaApi(id) {
    return cy
      .okapiRequest({
        method: 'DELETE',
        path: `lists/${id}/refresh`,
        isDefaultSearchParamsRequired: false,
        failOnStatusCode: false,
      })
      .then((response) => {
        return response;
      });
  },

  // input parameter 'fields' should be an array of field names to export
  // e.g. ['users.active', 'users.id', 'users.username']
  postExportViaApi(id, fields) {
    return cy
      .okapiRequest({
        method: 'POST',
        path: `lists/${id}/exports`,
        body: fields,
        isDefaultSearchParamsRequired: false,
      })
      .then((response) => {
        return response;
      });
  },

  getExportStatusViaApi(listId, exportId) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: `lists/${listId}/exports/${exportId}`,
        isDefaultSearchParamsRequired: false,
      })
      .then((response) => {
        return response;
      });
  },

  downloadViaApi(listId, exportId) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: `lists/${listId}/exports/${exportId}/download`,
        failOnStatusCode: false,
        isDefaultSearchParamsRequired: false,
        contentTypeHeader: 'application/octet-stream',
        encoding: 'binary',
      })
      .then((getDownloadResponse) => {
        return getDownloadResponse;
      });
  },

  // input parameter 'fields' should be an array of field names to export
  // e.g. ['users.active', 'users.id', 'users.username']
  exportViaApiFullFlow(id, fields) {
    return this.postExportViaApi(id, fields).then((postExportResponse) => {
      recurse(
        () => this.getExportStatusViaApi(id, postExportResponse.body.exportId),
        (response) => response.body.status === 'SUCCESS',
        {
          limit: 10,
          timeout: 10 * 1000,
          delay: 1000,
        },
      );
      return this.getExportStatusViaApi(id, postExportResponse.body.exportId).then(
        (getExportResponse) => {
          return this.downloadViaApi(id, getExportResponse.body.exportId);
        },
      );
    });
  },

  deleteViaApi(id) {
    return cy
      .okapiRequest({
        method: 'DELETE',
        path: `lists/${id}`,
        isDefaultSearchParamsRequired: false,
        failOnStatusCode: false,
      })
      .then((response) => {
        return response;
      });
  },

  // Use only with USER token, not ADMIN token!!! Admin doesn't have access to private lists of other users
  deleteListByNameViaApi(listName, recursively = false) {
    this.getViaApi().then((response) => {
      const filteredItem = response.body.content.find((item) => item.name === listName);
      if (filteredItem) {
        if (recursively) {
          this.deleteRecursivelyViaApi(filteredItem.id);
        } else {
          this.deleteViaApi(filteredItem.id);
        }
      }
    });
  },

  getListIdByNameViaApi(listName) {
    return this.getViaApi().then((response) => {
      return response.body.content.find((item) => item.name === listName).id;
    });
  },

  verifyExportCallouts(listName) {
    this.verifyCalloutMessage(
      `Export of ${listName} is being generated. This may take some time for larger lists.`,
    );
    this.verifyCalloutMessage(`List ${listName} was successfully exported to CSV.`);
  },

  // The downloaded CSV of the open list has the columns of the result table on screen and no other, and exactly
  // the given records: { <value of the identifier column>: [<value of columns[0]>, ...] }
  verifyExportedCsvMatchesResultTable(listName, identifierColumn, columns, rowsByIdentifier) {
    // The CSV header has a plain hyphen where the table header has a dash
    const toCsvHeader = (label) => label.replace(/[—–]/g, '-');

    cy.get(`${resultViewerTableSelector} [role=columnheader]`).then(($headers) => {
      const displayedColumns = [...$headers].map((header) => {
        return toCsvHeader(header.textContent.trim());
      });

      recurse(
        () => FileManager.findDownloadedFilesByMask(`${listName}.csv`),
        (files) => !!files,
      ).then((files) => {
        FileManager.readFile(files.sort()[files.length - 1]).then((content) => {
          cy.task('convertCsvToJson', content).then((csvRows) => {
            expect(Object.keys(csvRows[0]), 'columns of the CSV file').to.have.members(
              displayedColumns,
            );
            expect(csvRows, 'number of records in the CSV file').to.have.length(
              Object.keys(rowsByIdentifier).length,
            );

            // The CSV parser turns digit-only values into numbers
            const cellOf = (row, column) => String(row[toCsvHeader(column)] ?? '');
            const actualRows = Object.fromEntries(
              csvRows.map((row) => [
                cellOf(row, identifierColumn),
                columns.map((column) => cellOf(row, column)),
              ]),
            );

            expect(actualRows, `${identifierColumn}: ${columns}`).to.deep.equal(rowsByIdentifier);
          });
        });
      });
    });
  },
};

export const Lists = {
  ...constants,
  ...QueryBuilder,
  ...UI,
  ...API,
};
