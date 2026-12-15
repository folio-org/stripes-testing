# `cypress/support/fragments/invoices/invoiceLineDetails.js`

Encapsulates the Invoice Line detail pane in the FOLIO Invoices UI, including fund distributions, related invoice lines, receiving history, and API helpers.
Functions:
- waitLoading(ms)
- openInvoiceLineEditForm()
- deleteInvoiceLine(invoiceLineNumber)
- openPOLineFromInvoiceLine()
- checkInvoiceLineDetails({ title, subtitle, invoiceLineInformation, checkboxes } = {})
- checkAdjustmentColumnItem(rowIndex, columnName, value)
- checkAdjustmentsTableContent(records = [])
- checkRelatedInvoiceLineColumnItem(rowIndex, columnName, value)
- checkRelatedInvoiceLinesTableContent(records = [])
- checkFundDistibutionTableContent(records = [])
- openFundDetailsPane(fundName, rowIndex = 0)
- openEncumbrancePane(fundName, rowIndex = 0)
- clickTheLinkInFundDetailsSection({ fundName, columnIndex, rowIndex } = {})
- getInvoiceLinesViaApi(searchParams)
- updateInvoiceLineViaApi(invoiceLine)
- deleteInvoiceLineViaApi(invoiceLineId, { failOnStatusCode = true } = {})
- deleteInvoiceLinesByInvoiceIdViaApi(invoiceId)
- checkFundListIsEmpty()
- closeInvoiceLineDetailsPane()
- checkReceivingHistoryPaginationButtons({ nextDisabled, previousDisabled } = {})
- clickReceivingHistoryNextButton()
- clickReceivingHistoryPreviousButton()
- checkReceivingHistoryTableContent({ startRange, endRange, records } = {})
- scrollToBottomOfReceivingHistory()
- clickReceiptDateLink(rowIndex = 0)
- toggleMetadataAccordion(isOpen = true)
- verifyMetadataContent({ updated, updatedBy, created, createdBy })
- assertPOLineLink(poLineNumber)
- `checkAdjustmentsCount(count)` assert adjustments table row count
- `checkVersionHistoryModeControls()` in version history mode assert Actions is absent and Version history button is disabled
- `openTagsPane()` open the Tags pane from the invoice line details pane
- `verifyTagsCount(count)` assert the tags count
- `openVersionHistory()` click Version history, wait, and assert the version history pane exists
