# `cypress/support/fragments/orders/orderDetails.js`

Encapsulates the Order details view pane (purchase order / ongoing / summary sections, PO-line listing, related invoices, export details, tags, metadata, version view).
Functions:
- `waitLoading(ms)` waits for the order-details pane
- `checkPurchaseOrderPaneAbsent()` asserts both the normal and version-view details panes are absent
- `checkOrderStatus(orderStatus)` asserts the "Workflow status" value in the PO summary section
- `checkFieldsConditions(fields=[])` asserts multiple `KeyValue` field conditions at once
- `checkFieldsHasCopyIcon(fields=[])` asserts given fields show a clipboard-copy icon
- `checkOrderDetails({orderInformation, ongoingInformation, summary, fieldsNotDisplayed})` asserts groups of fields/checkboxes across the PO info, ongoing info, and PO summary sections, and asserts `fieldsNotDisplayed` are absent
- `verifyOrderTitle(title)` asserts the pane header text includes the title
- `verifyValuesInCustomFieldsAccordion(customFieldName, customFieldValue, isCheckBox)` asserts a custom field's value (or checked/disabled state)
- `selectFiscalYear(fiscalYearCode)` chooses a fiscal year in the PO summary dropdown
- `checkFiscalYearDropdownOptions({current, previous})` asserts the fiscal-year dropdown's "Current"/"Previous" option groups

Actions dropdown / workflow:
- `expandActionsDropdown()` opens the pane header's Actions menu
- `checkActionsMenuContent(actions=[], {shouldExist=true})` asserts Actions menu items exist or are absent
- `copyOrderNumber(poNumber)` clicks the PO-number clipboard icon and asserts the copy callout
- `openOrderEditForm()` Actions > Edit, waits for and returns `OrderEditForm`
- `closeOrder({orderNumber, confirm=true, checkSuccess=true})` Actions > Cancel, optionally verifying/confirming the close-confirmation modal
- `openOrder({orderNumber, confirm=true})` Actions > Open, optionally verifying/confirming the open-confirmation modal
- `unOpenOrder({orderNumber, checkinItems=false, confirm=true, submit=false, hasRelations})` Actions > Unopen, optionally verifying/confirming the unopen-confirmation modal
- `reOpenOrder({orderNumber, checkMessage=true})` Actions > Reopen, optionally asserting the reopened callout
- `openReceivingsPage()` Actions > Receive, waits for and returns `Receivings`
- `createNewInvoice({confirm=true})` Actions > New invoice, optionally confirming the create-invoice modal
- `updateEncumbrances()` Actions > Update encumbrances

Export details / PO-line listing:
- `openExportJobDetails({rowIndex=0, columnIndex=0})` opens an export-details row link, waits for and returns `ExportDetails`
- `checkExportDetailsTableContent(records=[])` asserts date/fileName/configName per export-details row
- `openPolDetails(title)` clicks a PO-line row by title, waits for and returns `OrderLineDetails`
- `checkOrderLinesTableContent(records=[])` asserts POL number/title per row, or the empty-list message when `records` is empty
- `checkOrderLineInTableByIdentifier(identifier, columns=[{columnName:'POL number'}])` asserts column values (or absence) for the row matching `identifier`
- `selectAddPOLine()` PO-listing Actions > Add PO line, waits for and returns `OrderLineEditForm`
- `expandPoLinesActionsDropdown()` opens the PO-listing Actions menu if not already expanded
- `checkPoLinesActionsMenuContent(columnNames=[])` asserts "Add PO line" and given column-toggle checkboxes exist in that menu
- `togglePoLinesColumns(columnNames=[])` clicks given column-toggle checkboxes in that menu
- `verifyPOLCount(ordersCount)` asserts the PO-listing row count (or that the list is absent when 0)
- `selectPOLInOrder(index=0)` clicks a PO-listing row by index
- `checkIsItemsInInventoryCreated(title, location)` opens a POL by title, opens its instance, and asserts the instance/location exist in Inventory

Related invoices:
- `assertRelatedInvoicesSortDirection(columnName, direction)` / `assertRelatedInvoicesSorted(columnName, direction)` / `sortRelatedInvoicesBy(columnName)` sort-state assertions/action on the related-invoices table
- `checkRelatedInvoiceColumnItem(rowIndex, columnName, value)` asserts one cell's content
- `checkRelatedInvoicesTableContent(records=[])` asserts the table's column headers and, per record, invoice number/fiscal year/date/vendor code/vendor invoice number/status/amount
- `openInvoice(number)` clicks an invoice link in the invoices list by number

Tags pane:
- `openTagsPane()` / `closeTagsPane()` open/close the Tags pane
- `verifyTagsCount(count)` asserts the tags badge value
- `verifyTagsPaneElements(count=0, tags=[])` asserts the pane subtitle, selected count, and given tag chips
- `fillInTagName(tagName)` opens and filters the tag MultiSelect
- `verifyAddTagOptionDisplayed(tagName)` asserts the filter value and the "Add tag for:" option
- `clickAddTagOption(tagName)` clicks that "Add tag for:" option
- `selectExistingTag(tagName)` selects an existing tag option from the open MultiSelect menu
- `verifyTagOptionSelected(tagName)` asserts a tag option is marked selected
- `closeTagsDropdown()` closes the tag MultiSelect menu

Metadata / misc:
- `toggleMetadataAccordion(isOpen=true)` clicks the metadata section header and asserts its open state
- `verifyMetadataContent({updated, updatedBy, created, createdBy})` asserts metadata section text
- `closeOrderDetails({isVersionView=false})` closes the details pane (or version-view pane) via its close icon
- `verifyAccordionExists(name, isExists=true)` asserts an accordion labeled (including) `name` exists/is absent
- `checkApiErrorResponse(interception, {expectedStatus, expectedErrorCode, expectedErrorMessage})` asserts an intercepted response's status code and, optionally, its error code/message

