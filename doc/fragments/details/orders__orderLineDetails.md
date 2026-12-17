# `cypress/support/fragments/orders/orderLineDetails.js`

Encapsulates the Order Line (POL) details view pane — item/PO-line/vendor/cost/location/physical-resource sections, fund distributions, payment terms, export details, linked instances, routing lists, related invoice lines, tags, metadata, and version view (very large file).
Functions:
- `waitLoading(ms)` waits for the POL details pane
- `backToOrderDetails()` clicks the "back to PO" button
- `checkPOLinePaneAbsent()` asserts both the normal and version-view POL panes are absent
- `checkFieldsConditions(fields=[])` asserts multiple `KeyValue` field conditions
- `checkFieldsHasCopyIcon(fields=[])` asserts given fields show a clipboard-copy icon
- `checkOrderLineDetails({itemDetails, poLineInformation, vendorDetails, costDetails, locationDetails, physicalResourceDetails, linkedInstances})` dispatches to the section-specific checkers below for whichever groups are given
- `copyOrderNumber(poNumber)` clicks the POL-number clipboard icon and asserts the copy callout
- `verifyLinesDetailTitle(title)` asserts the pane header text includes the title

Actions dropdown:
- `expandActionsDropdown()` opens the pane header's Actions menu
- `checActionsMenuContent(actions=[], {shouldExist=true})` asserts Actions menu items exist or are absent (method name has a typo in source)
- `cancelOrderLine({orderLineNumber, confirm=true})` Actions > Cancel, optionally verifying the cancel-confirmation modal with the POL number and confirming it
- `changeInstanceConnection({expand=true})` Actions > Change instance connection, waits for and returns `SelectInstanceModal`
- `openOrderLineEditForm()` Actions > Edit, waits for and returns `OrderLineEditForm`

Item details / inventory:
- `openInventoryItem()` clicks the item-details Title link, waits for and returns `InventoryInstance`
- `checkItemDetailsSection(itemDetails=[])` asserts item-details-section fields
- `checkProductIdentifiers(productIds=[])` asserts product-ID/qualifier cells by row
- `checkContributorsSectionContent(contributors=[])` asserts contributor name/type rows
- `checkTitleIsLink(title, {rowIndex=0, isVersionView=false})` / `checkTitleIsNotLink(title)` assert the Title field is/isn't a link

PO line / ongoing / vendor / cost / physical / location sections:
- `checkPoLineInformationSection(poLineInformation=[])` / `checkOngoingOrderInformationSection(ongoingOrderInformation=[])` / `checkVendorDetailsSection(vendorDetails=[])` / `checkCostDetailsSection(costDetails=[])` / `checkPhysicalResourceDetails(physicalResourceDetails=[])` assert fields within their respective section, via `checkSectionData`
- `checkSectionData({details, section})` shared field/checkbox assertion helper used by the section checkers
- `checkCostDetailsFieldsAbsent(labels=[])` asserts given cost-details labels are absent
- `checkLocationsSection({locations=[], checkByIndex=true, isExactCount=false})` asserts location-detail rows by index (or by key/value lookup), optionally asserting an exact row count
- `checkLocationsSectionInAnyOrder({locations=[], isExactCount=false})` same, matching rows by an anchor key (holding/location name) regardless of order
- `verifyLocationPresentInSection(locationName)` / `verifyLocationAbsentInSection(locationName)` assert a location name text is present/absent

Fund distributions / payment terms:
- `openEncumbrancePane(fundName)` clicks the fund's encumbrance link, waits for and returns `TransactionDetails`
- `clickTheLinkInFundDetailsSection({fundName, columnIndex=0})` clicks a link cell in the fund-distribution table, by fund name or row 0
- `checkFundDistibutionTableContent(records=[])` asserts fund/expense-class/value/amount/initial/current-encumbrance cells, or the empty-list message (note: "Distibution" typo in method name)
- `checkFundDistributionTable({rows=[], absentColumns=[]})` asserts arbitrary column values per row and asserts given column headers are absent
- `assertFundDistributionAccordionBlank()` asserts the fund-distribution section shows the empty-list message
- `assertPaymentTerms({totalPrice, prepaymentTerm, startingFiscalYear, distributions=[]})` asserts payment-terms summary fields and per-fiscal-year distribution cards/rows
- `assertPaymentTermsSectionAbsent()` asserts the payment-terms section is absent
- `assertMultiYearPrepaymentChecked()` / `assertMultiYearPrepaymentUnchecked()` / `assertMultiYearPrepaymentAbsent()` assert the "Multi-year prepayment" checkbox's checked/disabled state or its absence

Export details / linked instances:
- `checkExportJobDetailsPresent(present=true)` asserts the export-details section exists/is absent
- `expandExportJobDetails()` clicks the "Export details" accordion button
- `openExportJobDetails({rowIndex=0, columnIndex=0})` opens an export-details row link, waits for and returns `ExportDetails`
- `checkExportDetailsTableContent(records=[])` asserts date/fileName/configName per export-details row
- `checkLinkedInstancesTableContent(records=[], shouldExpand=true)` optionally expands the linked-instances accordion, then asserts title/contributors/publisher/relation per row, or the empty-list message

Warnings / version history:
- `checkWarningMessage(message)` asserts the pane's warning message text
- `checkPurchaseOrderClosedWarning({reason})` asserts the PO-closed warning text via `OrderStates.purchaseOrderClosedWarning`
- `checkVersionHistoryButtonTooltip()` hovers the version-history button and asserts its tooltip text
- `openVersionHistory()` opens the version-history pane, waits for and returns `VersionHistory`
- `checkFieldIsHighlighted(label)` asserts a label is marked (`<mark>`) in the version view
- `checkHighlightedFieldsInVersionHistoryView(labels=[], {exactMatch=false})` asserts which labels are `<mark>`-highlighted in the version view
- `checkFieldsInVersionHistoryView(fields=[])` asserts field values in the version-view pane
- `checkAccordionPosition({previousAccordionLabel, targetAccordionLabel, nextAccordionLabel})` asserts accordion ordering by comparing header-label indexes

Routing lists:
- `checkRoutingListSectionPresence(shouldBePresent=true)` asserts the routing-list section exists/is absent
- `checkRoutingListSectionCollapsed()` / `checkRoutingListSectionExpanded()` assert the accordion's `aria-expanded` state
- `expandRoutingListSection()` / `openRoutingListsAccordion()` expand the routing-list accordion (two implementations)
- `checkRoutingListSectionCounter(count)` asserts the accordion badge count
- `checkNoRoutingListsText()` asserts the "No routing lists" placeholder text
- `addRoutingListButtonExist()` asserts the "Add routing list" button exists
- `addRoutingList()` clicks "Add routing list" directly; `addRoutingListByActions()` clicks it via the section's Actions menu
- `clickActionsButtonInRoutingList()` opens the routing-list section's Actions menu
- `verifyAddRoutingListIsDisabled()` / `verifyAddRoutingListInactive()` assert the "Add routing list" action is disabled (two implementations, the first also re-toggling the menu closed)
- `verifyAddingRoutingList(name)` asserts a routing-list cell with the given name exists
- `openRoutingList(name)` clicks a routing list's name link to open it
- `checkRoutingListTableContent(records=[])` asserts name/notes/users cells per row
- `verifyRoutingListTableColumns()` asserts the Name/Notes/Users column headers exist
- `verifyRoutingListAccordionRecordCount(expectedCount)` asserts the number of rendered routing-list rows
- `verifyRoutingListNamesClickable()` asserts each routing-list row contains a link
- `checkAssignedUsersInRoutingList(usernames, options)` asserts the Users cell content for 0, 1, or multiple usernames
- `createRoutingListViaApi(userIds, routingListName, polId)` POST `orders/routing-lists`, returns the created list's id

Related invoice lines:
- `assertRelatedInvoiceLinesRowCount(rowCount)` / `assertRelatedInvoiceLinesSortDirection(columnName, direction)` / `assertRelatedInvoiceLinesSorted(columnName, direction)` / `sortRelatedInvoiceLinesBy(columnName)` row-count/sort-state assertions/action via `MCLHelper`
- `checkRelatedInvoiceLineColumnItem(rowIndex, columnName, value)` asserts one cell's content
- `checkRelatedInvoiceLinesTableContent(records=[])` asserts the table's column headers and, per record, vendor invoice no./invoice line number/fiscal year/date/vendor code/subscription start-end-info/status/quantity/amount/comment

Custom fields / tags / metadata:
- `verifyValuesInCustomFieldsAccordion(customFieldName, customFieldValue, isCheckBox=false)` asserts a custom field's value (or checked/disabled state)
- `openTagsPane()` / `closeTagsPane()` open/close the Tags pane
- `verifyTagsCount(count)` asserts the tags badge value
- `verifyTagsPaneElements(count=0, tags=[])` asserts the pane subtitle, selected count, and given tag chips
- `fillInTagName(tagName)` opens and filters the tag MultiSelect
- `verifyAddTagOptionDisplayed(tagName)` asserts the filter value and the "Add tag for:" option
- `clickAddTagOption(tagName)` clicks that "Add tag for:" option
- `selectExistingTag(tagName)` selects an existing tag option from the open MultiSelect menu
- `verifyTagOptionSelected(tagName)` asserts a tag option is marked selected
- `closeTagsDropdown()` closes the tag MultiSelect menu
- `toggleMetadataAccordion(isOpen=true)` clicks the metadata section header and asserts its open state
- `verifyMetadataContent({updated, updatedBy, created, createdBy})` asserts metadata section text

