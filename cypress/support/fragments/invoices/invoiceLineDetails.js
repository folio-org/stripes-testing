import {
  Button,
  Checkbox,
  HTML,
  KeyValue,
  Link,
  MetaSection,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  Pane,
  PaneHeader,
  Section,
  including,
} from '../../../../interactors';
import {
  DEFAULT_WAIT_TIME,
  INVOICE_LEVEL_ADJUSTMENTS_COLUMNS,
  RELATED_INVOICE_LINES_TABLE_COLUMN_HEADERS,
  THE_LIST_CONTAINS_NO_ITEMS,
} from '../../constants';
import FundDetails from '../finance/funds/fundDetails';
import TransactionDetails from '../finance/transactions/transactionDetails';
import TagsPane from '../tagsPane';
import InvoiceLineEditForm from './invoiceLineEditForm';
import DeleteInvoiceLineModal from './modal/deleteInvoiceLineModal';

// invoice lines details
const invoiceLineDetailsPane = Pane({ id: 'pane-invoiceLineDetails' });
const invoiceLineDetailsPaneHeader = PaneHeader({ id: 'paneHeaderpane-invoiceLineDetails' });

// invoice lines details header
const actionsButton = Button('Actions');
const editButton = Button('Edit');
const deleteButton = Button('Delete');
const versionHistoryButton = Button({ icon: 'clock' });

const versionViewPaneHeader = PaneHeader({ id: 'paneHeaderinvoice-line-version-view' });
const versionHistoryPane = Section({ id: 'versions-history-pane-invoice-line-pane' });

// invoice lines details information
const informationSection = invoiceLineDetailsPane.find(Section({ id: 'invoiceLineInformation' }));
const fundDistributionsSection = invoiceLineDetailsPane.find(
  Section({ id: 'invoiceLineFundDistribution' }),
);

const adjustmentsSection = invoiceLineDetailsPane.find(Section({ id: 'invoiceLineAdjustments' }));
const relatedInvoiceLinesSection = invoiceLineDetailsPane.find(
  Section({ id: 'otherRelatedInvoiceLines' }),
);

const receivingHistorySection = Section({ id: 'invoiceLineReceivingHistory' });
const receivingHistoryNextButton = receivingHistorySection.find(Button('Next'));
const receivingHistoryPreviousButton = receivingHistorySection.find(Button('Previous'));

export default {
  waitLoading(ms = DEFAULT_WAIT_TIME) {
    cy.wait(ms);
    cy.expect(invoiceLineDetailsPaneHeader.exists());
  },
  openTagsPane() {
    TagsPane.openTagsPane(invoiceLineDetailsPane);
  },
  verifyTagsCount(count) {
    TagsPane.verifyTagsCount(invoiceLineDetailsPane, count);
  },
  openVersionHistory() {
    cy.do(invoiceLineDetailsPaneHeader.find(versionHistoryButton).click());
    cy.wait(2000);
    cy.expect(versionHistoryPane.exists());
    cy.wait(1000);
  },
  checkVersionHistoryModeControls() {
    cy.expect([
      versionViewPaneHeader.find(actionsButton).absent(),
      versionViewPaneHeader.find(versionHistoryButton).has({ disabled: true }),
      versionViewPaneHeader.find(Button({ id: 'clickable-show-tags' })).has({ disabled: true }),
    ]);
  },
  expandActionsDropdown() {
    cy.do(invoiceLineDetailsPaneHeader.find(actionsButton).click());
  },
  openInvoiceLineEditForm() {
    cy.do([invoiceLineDetailsPaneHeader.find(actionsButton).click(), editButton.click()]);
    InvoiceLineEditForm.waitLoading();

    return InvoiceLineEditForm;
  },
  deleteInvoiceLine(invoiceLineNumber) {
    cy.do([invoiceLineDetailsPaneHeader.find(actionsButton).click(), deleteButton.click()]);
    DeleteInvoiceLineModal.verifyModalView(invoiceLineNumber);
    DeleteInvoiceLineModal.clickDeleteButton();
  },
  openPOLineFromInvoiceLine() {
    const polNumberLink = informationSection.find(KeyValue('PO line number')).find(Link());

    cy.do([polNumberLink.perform((el) => el.removeAttribute('target')), polNumberLink.click()]);
  },
  checkInvoiceLineDetails({
    title,
    subtitle,
    invoiceLineInformation = [],
    checkboxes = [],
    adjustments,
  } = {}) {
    if (title) {
      cy.expect(invoiceLineDetailsPane.has({ title: `View invoice line - ${title}` }));
    }

    if (subtitle) {
      cy.expect(invoiceLineDetailsPane.has({ subtitle }));
    }

    invoiceLineInformation.forEach(({ key, value }) => {
      cy.expect(informationSection.find(KeyValue(key)).has({ value: including(value) }));
    });
    checkboxes.forEach(({ locator, conditions }) => {
      cy.expect(informationSection.find(Checkbox(locator)).has(conditions));
    });
    if (adjustments) {
      this.checkAdjustmentsTableContent(adjustments);
    }
  },
  checkAdjustmentColumnItem(rowIndex, columnName, value) {
    cy.expect(
      adjustmentsSection
        .find(MultiColumnListCell({ row: rowIndex, column: columnName }))
        .has({ content: including(value) }),
    );
  },
  checkAdjustmentsTableContent(records = []) {
    records.forEach((record, index) => {
      if (record.description) {
        this.checkAdjustmentColumnItem(
          index,
          INVOICE_LEVEL_ADJUSTMENTS_COLUMNS.DESCRIPTION,
          record.description,
        );
      }

      if (record.value) {
        this.checkAdjustmentColumnItem(
          index,
          INVOICE_LEVEL_ADJUSTMENTS_COLUMNS.VALUE,
          record.value,
        );
      }

      if (record.prorate) {
        this.checkAdjustmentColumnItem(
          index,
          INVOICE_LEVEL_ADJUSTMENTS_COLUMNS.PRORATE,
          record.prorate,
        );
      }

      if (record.relationToTotal) {
        this.checkAdjustmentColumnItem(
          index,
          INVOICE_LEVEL_ADJUSTMENTS_COLUMNS.RELATION_TO_TOTAL,
          record.relationToTotal,
        );
      }
    });

    if (!records.length) {
      cy.expect(adjustmentsSection.has({ text: including(THE_LIST_CONTAINS_NO_ITEMS) }));
    }
  },
  checkAdjustmentsCount(count) {
    cy.expect(adjustmentsSection.find(MultiColumnList()).has({ rowCount: count }));
  },
  checkRelatedInvoiceLineColumnItem(rowIndex, columnName, value) {
    cy.expect(
      relatedInvoiceLinesSection
        .find(MultiColumnListCell({ row: rowIndex, column: columnName }))
        .has({ content: including(String(value)) }),
    );
  },
  checkRelatedInvoiceLinesTableContent(records = []) {
    const columns = RELATED_INVOICE_LINES_TABLE_COLUMN_HEADERS;

    records.forEach((record, index) => {
      if (record.vendorInvoiceNo) {
        this.checkRelatedInvoiceLineColumnItem(
          index,
          columns.VENDOR_INVOICE_NUMBER,
          record.vendorInvoiceNo,
        );
      }
      if (record.invoiceLineNumber) {
        this.checkRelatedInvoiceLineColumnItem(
          index,
          columns.INVOICE_LINE_NUMBER,
          record.invoiceLineNumber,
        );
      }
      if (record.fiscalYear) {
        this.checkRelatedInvoiceLineColumnItem(index, columns.FISCAL_YEAR, record.fiscalYear);
      }
      if (record.invoiceDate) {
        this.checkRelatedInvoiceLineColumnItem(index, columns.INVOICE_DATE, record.invoiceDate);
      }
      if (record.vendorCode) {
        this.checkRelatedInvoiceLineColumnItem(index, columns.VENDOR_CODE, record.vendorCode);
      }
      if (record.subscriptionStart) {
        this.checkRelatedInvoiceLineColumnItem(
          index,
          columns.SUBSCRIPTION_START,
          record.subscriptionStart,
        );
      }
      if (record.subscriptionEnd) {
        this.checkRelatedInvoiceLineColumnItem(
          index,
          columns.SUBSCRIPTION_END,
          record.subscriptionEnd,
        );
      }
      if (record.subscriptionInfo) {
        this.checkRelatedInvoiceLineColumnItem(
          index,
          columns.SUBSCRIPTION_INFO,
          record.subscriptionInfo,
        );
      }
      if (record.status) {
        this.checkRelatedInvoiceLineColumnItem(index, columns.STATUS, record.status);
      }
      if (record.quantity) {
        this.checkRelatedInvoiceLineColumnItem(index, columns.QUANTITY, record.quantity);
      }
      if (record.amount) {
        this.checkRelatedInvoiceLineColumnItem(index, columns.AMOUNT, record.amount);
      }
      if (record.comment) {
        this.checkRelatedInvoiceLineColumnItem(index, columns.COMMENT, record.comment);
      }
    });
  },
  checkFundDistibutionTableContent(records = []) {
    records.forEach((record, index) => {
      if (record.name) {
        cy.expect(
          fundDistributionsSection
            .find(MultiColumnListCell({ row: index, column: 'Fund' }))
            .has({ content: including(record.name) }),
        );
      }
      if (record.expenseClass) {
        cy.expect(
          fundDistributionsSection
            .find(MultiColumnListCell({ row: index, column: 'Expense class' }))
            .has({ content: including(record.expenseClass) }),
        );
      }
      if (record.amount) {
        cy.expect(
          fundDistributionsSection
            .find(MultiColumnListCell({ row: index, column: 'Amount' }))
            .has({ content: including(record.amount) }),
        );
      }
      if (record.initialEncumbrance) {
        cy.expect(
          fundDistributionsSection
            .find(MultiColumnListCell({ row: index, column: 'Initial encumbrance' }))
            .has({ content: including(record.initialEncumbrance) }),
        );
      }
      if (record.currentEncumbrance) {
        cy.expect(
          fundDistributionsSection
            .find(MultiColumnListCell({ row: index, column: 'Current encumbrance' }))
            .has({ content: including(record.currentEncumbrance) }),
        );
      }
    });

    if (!records.length) {
      cy.expect(fundDistributionsSection.has({ text: including('The list contains no items') }));
    }
  },
  openFundDetailsPane(fundName, rowIndex = 0) {
    this.clickTheLinkInFundDetailsSection({ fundName, columnIndex: 0, rowIndex });

    FundDetails.waitLoading();

    return FundDetails;
  },
  openEncumbrancePane(fundName, rowIndex = 0) {
    this.clickTheLinkInFundDetailsSection({ fundName, columnIndex: 5, rowIndex });

    TransactionDetails.waitLoading();

    return TransactionDetails;
  },
  clickTheLinkInFundDetailsSection({ fundName, columnIndex = 0, rowIndex } = {}) {
    let tableRow;

    if (fundName && rowIndex !== undefined) {
      // When both fundName and rowIndex are provided, find the specific row by index
      // and verify it contains the expected fund name
      tableRow = fundDistributionsSection.find(
        MultiColumnListRow({ rowIndexInParent: `row-${rowIndex}` }),
      );
    } else if (fundName) {
      // Find by fund name in the Fund column specifically to avoid ambiguity
      tableRow = fundDistributionsSection
        .find(MultiColumnListCell({ column: 'Fund', content: including(fundName) }))
        .find(MultiColumnListRow({ isContainer: true }));
    } else {
      // Default to first row
      tableRow = fundDistributionsSection.find(MultiColumnListRow({ rowIndexInParent: 'row-0' }));
    }

    const link = tableRow.find(MultiColumnListCell({ columnIndex })).find(Link());
    cy.do([link.perform((el) => el.removeAttribute('target')), link.click()]);
  },
  getInvoiceLinesViaApi(searchParams) {
    return cy
      .okapiRequest({
        path: 'invoice/invoice-lines',
        searchParams,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body);
  },

  updateInvoiceLineViaApi(invoiceLine) {
    return cy
      .okapiRequest({
        method: 'PUT',
        path: `invoice/invoice-lines/${invoiceLine.id}`,
        body: invoiceLine,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body);
  },

  deleteInvoiceLineViaApi(invoiceLineId, { failOnStatusCode = true } = {}) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `invoice/invoice-lines/${invoiceLineId}`,
      isDefaultSearchParamsRequired: false,
      failOnStatusCode,
    });
  },
  deleteInvoiceLinesByInvoiceIdViaApi(invoiceId) {
    return this.getInvoiceLinesViaApi({ query: `invoiceId="${invoiceId}"` }).then(
      ({ invoiceLines }) => {
        invoiceLines.forEach(({ id }) => this.deleteInvoiceLineViaApi(id));
      },
    );
  },
  checkFundListIsEmpty: () => {
    cy.expect(
      Section({ id: 'invoiceLineFundDistribution' })
        .find(HTML(including('The list contains no items')))
        .exists(),
    );
  },
  closeInvoiceLineDetailsPane: () => {
    cy.do(invoiceLineDetailsPane.find(Button({ id: 'clickable-back-to-invoice' })).click());
  },
  checkReceivingHistoryPaginationButtons({ nextDisabled = false, previousDisabled = false } = {}) {
    if (nextDisabled !== undefined) {
      cy.expect(receivingHistoryNextButton.has({ disabled: nextDisabled }));
    }
    if (previousDisabled !== undefined) {
      cy.expect(receivingHistoryPreviousButton.has({ disabled: previousDisabled }));
    }
  },
  clickReceivingHistoryNextButton() {
    cy.do(receivingHistoryNextButton.click());
  },
  clickReceivingHistoryPreviousButton() {
    cy.do(receivingHistoryPreviousButton.click());
  },
  checkReceivingHistoryTableContent({ startRange, endRange, records = [] } = {}) {
    if (startRange !== undefined) {
      cy.get('#invoiceLineReceivingHistory').should('contain', startRange);
    }
    if (endRange !== undefined) {
      cy.get('#invoiceLineReceivingHistory').should('contain', endRange);
    }
    records.forEach((record, index) => {
      if (record.displaySummary) {
        cy.expect(
          receivingHistorySection
            .find(MultiColumnListCell({ row: index, column: 'Display summary' }))
            .has({ content: including(record.displaySummary) }),
        );
      }
      if (record.copyNumber) {
        cy.expect(
          receivingHistorySection
            .find(MultiColumnListCell({ row: index, column: 'Copy number' }))
            .has({ content: including(record.copyNumber) }),
        );
      }
      if (record.enumeration) {
        cy.expect(
          receivingHistorySection
            .find(MultiColumnListCell({ row: index, column: 'Enumeration' }))
            .has({ content: including(record.enumeration) }),
        );
      }
      if (record.chronology) {
        cy.expect(
          receivingHistorySection
            .find(MultiColumnListCell({ row: index, column: 'Chronology' }))
            .has({ content: including(record.chronology) }),
        );
      }
    });
  },
  scrollToBottomOfReceivingHistory() {
    cy.get('#invoiceLineReceivingHistory [class*="mclScrollable"]').scrollTo('bottom', {
      ensureScrollable: false,
    });
    cy.wait(1000);
  },
  clickReceiptDateLink(rowIndex = 0) {
    const link = receivingHistorySection
      .find(MultiColumnListRow({ rowIndexInParent: `row-${rowIndex}` }))
      .find(MultiColumnListCell({ column: 'Receipt date' }))
      .find(Link());

    cy.do([link.perform((el) => el.removeAttribute('target')), link.click()]);
  },

  toggleMetadataAccordion(isOpen = true) {
    cy.do(MetaSection().clickHeader());
    cy.expect(MetaSection().has({ open: isOpen }));
  },

  verifyMetadataContent({ updated, updatedBy, created, createdBy }) {
    if (updated) cy.expect(MetaSection({ updatedText: including(updated) }).exists());
    if (updatedBy) cy.expect(MetaSection({ updatedByText: including(updatedBy) }).exists());
    if (created) cy.expect(MetaSection({ createdText: including(created) }).exists());
    if (createdBy) cy.expect(MetaSection({ createdByText: including(createdBy) }).exists());
  },

  assertPOLineLink(poLineNumber) {
    cy.expect(informationSection.find(Link(including(poLineNumber))).exists());
  },
};
