# `cypress/support/fragments/orders/orders.js`

Encapsulates the main Orders list, search/filter pane, order-creation flows, CSV export, and version history (very large file; grouped by area below).
Functions:

Search & navigation:
- `searchByParameter(parameter, value)` selects a search index and submits a search value
- `clearSearchField()` clears the search input via raw selector
- `waitLoading(ms)` waits for the filters and results panes
- `verifyOrdersResultsPaneContentExists(ms)` asserts the results-pane content exists
- `waitSettingsPageLoading()` waits for the settings nav panes
- `selectOrderByPONumber(orderNumber)` searches by PO number, opens the row, returns `OrderDetails`
- `selectFromResultsList(number)` opens an order row by PO-number link
- `selectOrderLines()` clicks the "Order lines" tab button
- `selectOrdersPane({waitMs})` clicks the "Orders" tab button
- `selectOrdersNavigation()` clicks the orders-navigation element via raw selector
- `backToPO()` clicks the "back to PO" button
- `waitOrdersListLoading()` asserts the results spinner is gone and the list exists

Order actions (via the Actions dropdown on an open order):
- `openOrder()` Actions > Open > Submit
- `editOrder()` Actions > Edit
- `approveOrder()` checks "Approved" and saves
- `approveOrderbyActions()` Actions > Approve
- `duplicateOrder({verifyModal=false})` Actions > Duplicate, optionally verifying the duplicate-confirmation modal, then confirms it
- `closeOrder(reason, isSuccess=true, note)` Actions > Close order, chooses a reason, optionally fills notes, submits, optionally asserts the closed callout
- `reOpenOrder(orderNumber)` Actions > Reopen, asserts the reopened callout
- `cancelOrder()` Actions > Cancel > Submit, asserts the closed callout
- `editOrderToManual(orderNumber)` Actions > Edit, checks "manualPo", saves, asserts the saved callout
- `unOpenOrder({orderNumber, checkinItems=false, confirm=true})` Actions > Unopen, optionally verifying/confirming the unopen-confirmation modal
- `unOpenOrderAndDeleteItems()` Actions > Unopen > confirm-keep-holdings
- `receiveOrderViaActions()` Actions > Receive, asserts the Receiving pane header
- `deleteOrderViaActions({poNumber, checkDeleteSuccessMessage=false})` Actions > Delete, optionally asserting the `Delete <poNumber>?` modal, confirms, optionally asserts the deleted callout
- `deleteButtonInOrderIsAbsent()` asserts the Delete action is absent
- `newInvoiceFromOrder()` Actions > New invoice > Submit
- `cancelCreateNewInvoiceFromOrder()` Actions > New invoice > Cancel
- `editOrderNumber(poNumber)` fills the PO-number field and saves
- `assignOrderToAdmin(rowNumber=0)` opens the find-user plugin, searches for the admin user, selects a row
- `saveEditingOrder()` clicks "Save & close"
- `selectOngoingOrderType()` / `selectOngoingOrderTypeInPOForm()` choose "Ongoing" in the order-type select
- `fillOngoingInformation(newDate)` checks subscription, fills interval and renewal date
- `selectFundIDFromthelist()` strips `target` from and clicks a fund-distribution link
- `newInvoiceFromOrder`, `cancelCreateNewInvoiceFromOrder` — see above
- `selectInvoiceInRelatedInvoicesList(invoiceNumber)` / `selectInvoiceInRelatedInvoices(invoiceNumber)` click the linked invoice next to a matching cell (duplicate raw-selector implementations)

Order creation (UI):
- `clickCreateNewOrder()` Actions > New, waits for and returns `OrderEditForm`
- `createOrder(order, isApproved=false, isManual=false)` opens New, selects vendor, order type, optional approved/manual checkboxes, saves, returns the created order id from the intercepted POST
- `createOrderWithPONumber(poNumber, order, isManual=false)` same, with an explicit PO number
- `createOrderWithPreffixSuffix(poPreffix, poSuffix, order, isManual=false)` same, choosing prefix/suffix selects, returns the response body
- `createOrderByTemplate(templateName)` New > order-template button, selects a template, saves
- `createOrderByTemplateAndCapture(templateName)` same, intercepting the POST and asserting the saved callout, returns the response body
- `createOrderForRollover(order, isApproved=false)` creates an order via vendor/type (+approved), returns the response body
- `createApprovedOrderForRollover(order, isApproved=false, reEncumber=false)` same, with an optional "reEncumber" checkbox
- `createOrderWithAU(order, AUName, isApproved=false)` creates an order and assigns an acquisition unit
- `selectVendorOnUi(organizationName)` opens organization look-up, searches, selects from results
- `createOrderViaApi(order)` POST `orders/composite-orders`
- `createOrderWithOrderLineViaApi(order, orderLine)` creates an order via API then an order line for it (resolving acquisition method if not given)
- `updateOrderViaApi(order, deleteHoldings=false, failOnStatusCode=true)` PUT updates an order
- `getOrdersApi(searchParams)` GET returns matching purchase orders
- `getOrderByIdViaApi(orderId)` GET returns one order
- `deleteOrderViaApi(orderId, failOnStatusCode)` DELETE removes an order
- `deleteOrderByOrderNumberViaApi(orderNumber)` looks up an order by PO number then deletes it via API

Assertions on order/PO-line detail:
- `checkOrderDetails(order)` asserts the PO-details pane exists and each value appears in the purchase-order section
- `checkCreatedOrder(order)` / `checkCreatedOngoingOrder(order)` / `checkDuplicatedOrder(organization, user)` / `checkCreatedOrderFromTemplate(organization)` / `checkCreatedOrderWithOrderNumber(organization, orderNumber)` convenience wrappers around `checkOrderDetails`/`checkOrderStatus`
- `checkOrderNumberContainsPrefixSuffix(poPrefix, poSuffix)` asserts the PO number field includes both
- `checkEditedOngoingOrder(orderNumber, organizationName)` asserts PO number, organization, and "Ongoing" type on the details pane
- `checkOrderStatus(orderStatus)` asserts the PO-summary workflow-status value
- `checkReviewDateOnOngoingOrder()` asserts the review-date field shows "No value set-"
- `checkAbsentExportDetails()` asserts the "Export details" accordion is absent
- `checkModalDifferentAccountNumbers(uniqueAccountCount)` asserts and closes the "Different account numbers" modal
- `checkDeletedErrorMassage()` / `checkOrderIsNotOpened(fundCode)` / `checkInvalidLocationErrorMessage(polNumber)` assert specific error callouts
- `checkOneOfCalloutsContainsErrorMessage(text)` finds any error callout containing `text` and asserts on it
- `errorMessage(modalName, errorContent)` asserts a named modal's content
- `checkPurchaseOrderLineLimitReachedModal()` asserts the POL-limit-reached modal's header/content/buttons
- `clickOkinPOLLimitModal()` / `clickCreateNewOrderInPOLLimitModal()` dismiss that modal via its OK / "Create new purchase order" buttons
- `checkIsOrderCreated(orderNumber)` filters to Pending and asserts the order appears in the list
- `checkExistingPOInOrdersList(POL)` asserts a POL cell exists in the results pane

Version history:
- `openVersionHistory()` opens the version-history side pane, asserting listing/invoices panes are hidden
- `checkVersionHistoryButtonTooltip()` hovers the version-history button and asserts its tooltip text
- `checkHighlightedFieldsInVersionView(labels=[], {exactMatch=false})` asserts which labels are `<mark>`-highlighted in the version view
- `checkFieldsInVersionHistoryView(fields=[])` asserts field values in the version-view pane
- `checkVersionHistoryCard(eventDate, {changedFields, isCurrent, source})` delegates to `AcqVersionHistory.assertVersionHistoryCard('order', ...)`
- `selectVersionHistoryCard(eventDate)` delegates to `AcqVersionHistory.selectVersionHistoryCard('order', ...)`
- `closeVersionHistory()` delegates to `AcqVersionHistory.closeVersionHistory('order')` and asserts listing/invoices panes are restored

Search results / filters:
- `checkZeroSearchResultsHeader()` / `assertResultsCount(expectedCount)` assert the results-count header text
- `assertNoResultsFound(searchValue)` asserts the no-results message, with or without a search term
- `assertOrdersResults(rowsConfig)` asserts result-row cell content via `MultiColumnListHelper`, then the row count
- `assertNoFiltersApplied()` asserts "Reset all" is disabled and the choose-a-filter message is shown
- `checkSearchResults(orderNumber)` / `checkSearchResultsWithClosedOrder(orderNumber)` / `checkOrderlineSearchResults(orderLineNumber)` / `checkOrderlineFilterInList(orderLineNumber)` / `assertOrderLineAbsent(orderLineNumber)` assert result-list row content/presence
- `closeThirdPane()` collapses all and closes the order-details pane
- `getSearchParamsMap(orderNumber, currentDate)` builds a Map of search-field/value pairs for PO number/keyword/date-created
- `checkPoSearch(searchParamsMap, orderNumber)` iterates that map, searching each and asserting results, resetting filters between
- `verifyActiveBtnOrdersFilters(btnName)` asserts the active (primary-styled) Orders/Order-lines tab button
- `expandFilterAccordion(filterLabel)` / `collapseFilterAccordion(filterLabel)` / `clearFilter(filterLabel)` delegate to `FiltersPaneHelper` on the orders filters pane
- `assertMultiSelectFilterValues` / `assertMultiSelectFilterOptions` bound `FiltersPaneHelper` builder functions
- `assertCheckboxFilterValues(filterLabel, values, options)` / `assertFundCodeFilterValues(expectedValues, options)` / `assertFundCodeFilterOptions(expectedOptions, options)` / `assertResetAllButtonState({disabled})` / `resetAllFilters()` filter-state assertions/actions via `FiltersPaneHelper`
- `filterByMultiSelectOptions(filterLabel, options)` / `filterByCheckboxes(filterLabel, values, options)` / `filterByTextField(filterLabel, value, options)` / `filterByFundCodes(codes)` / `filterByTags(tags)` generic + convenience filter actions via `FiltersPaneHelper`
- `filterByCreatedBy(userName)` / `filterByUpdatedBy(userName)` expand the respective accordion, open the find-user plugin, select a user
- `removeMultiSelectChips(filterLabel, values=[])` removes chips from a multi-select filter
- `clickVendorLookUp()` expands the vendor filter and opens organization look-up
- `verifyVendorFilterValue(value)` asserts the vendor filter's text field value
- `resetFilters()` / `resetFiltersIfActive()` click "Reset all" via raw selector when enabled (duplicate implementations)
- `selectStatusInSearch(orderStatus)` opens the workflow-status accordion and checks Closed/Open/Pending
- `selectOpenStatusFilter()` / `selectClosedStatusFilter()` / `selectApprovedFilter()` / `selectOrderTypeFilter()` / `selectReasonForClosureFilter()` / `selectReEncumberFilter()` / `selectBillToFilter()` / `selectPendingStatusFilter()` click specific filter-accordion checkboxes/options
- `selectPrefixFilter(prefix)` opens the prefix accordion/selection and picks an option
- `selectAssignedToFilter(rowNumber=0)` opens the assigned-to accordion, searches admin, selects a row
- `selectVendorFilter(invoice)` / `selectFilterVendorPOL(invoice)` open the vendor/organization look-up filter modal and search/select by vendor name
- `selectRenewalDateFilter(newDate)` / `selectFilterSubscriptionFromPOL(newDate)` fill a From/To date range filter and apply
- `openVendorFilterModal()` expands the vendor filter and opens the look-up modal
- `searchVendorbyindex(index, searchParameter, organization)` / `searchAbsentVendorbyindex(index, searchParameter, organization)` search the vendor modal by index and assert presence/absence
- `selectLocationInFilters(locationName)` opens the POL-location filter, searches, selects all, saves
- `createPOLineViaActions({waitMs=6000})` PO-listing Actions > Add PO line
- `selectFilterMainLibraryLocationsPOL()` / `selectFilterFundCodeUSHISTPOL()` / `selectFilterOrderFormatPhysicalResourcePOL()` / `selectFilterNoInRushPOL()` fixed-value POL filter shortcuts (Main Library location, USHIST fund, physical-resource format, rush=false)
- `selectFilterAcquisitionMethod(AUmethod)` opens the acquisition-method filter and selects a method

CSV export:
- `clickExportResultsToCsvButton()` Actions > Export results (CSV), waits for and returns `ExportSettingsModal`
- `exportResultsToCsv({confirm=true})` same, optionally clicking Export in the modal
- `verifyHeaderAndValuesInCsvFileByIdentifier(exportedFileName, identifierHeader, identifierValue, targetValues)` finds a CSV row by an identifier column and asserts given header/value pairs
- `verifyColumnHeaderExistsInCsvFile(fileName, columnHeaders, isExist=true)` asserts given CSV headers are present/absent
- `verifyCSVFileRecordsNumber(fileName, recordsNumber)` asserts the CSV row count
- `verifySaveCSVQueryFileName(actualName)` asserts the exported file name matches the `order-export-<date>-<time>.csv` pattern and its date
- `verifySaveCSVQuery(actualQuery, kw='*', lang='eng')` asserts the saved-query string built from the current URL's filter params

