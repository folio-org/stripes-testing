# `cypress/support/fragments/requests/requests.js`

Encapsulates the main Requests app: list/search/filter, tags, columns/sorting/pagination, CSV export, and full API-level request creation/lookup/deletion.
Functions, grouped thematically:

**Pane loading**:
- `waitContentLoading()` waits for the filter pane and the "choose a filter" empty-state message
- `waitLoading()` waits for the Requests pane
- `waitLoadingRequests()` waits for the `@getRequests` intercept plus a UI-update wait
- `waitLoadingTags()` waits for the Tags pane and its `@getTags` intercept
- `waitForMCLLoading()` waits for the results MultiColumnList to finish loading
- `verifyPageTitle(title)` asserts the browser document title
- `verifyRequestsPage()` asserts the "Requests" page heading

**API: create/get/delete requests**:
- `createRequestApi(itemStatus, requestType, requestLevel, namePrefix)` creates a full scenario (user, instance/holding/item, request) via API; returns `{createdUser, createdRequest, instanceRecordData, cancellationReasonId}`
- `createRequestsForPagination(count, barcodePrefix, requesterId)` creates `count` PAGE requests spread across new pickup service points/locations for pagination testing
- `getRequestApi(searchParams)` GETs requests matching `searchParams`, returns the `requests` array
- `getRequestIdViaApi(searchParams)` GETs requests matching `searchParams`, returns the first result's `id`
- `deleteRequestViaApi(requestId)` DELETEs a request via Okapi
- `deleteRequestPolicyApi(policyId)` DELETEs a request policy via Okapi
- `createNewRequestViaApi(requestBody)` POSTs a new request (`circulation/requests`)
- `createNewEcsRequestViaApi(requestBody)` POSTs a new ECS request (`circulation-bff/requests`)
- `verifyMovedRequestAtEndOfQueue(itemId, requesterId)` asserts a requester's request is last in the item's queue via API

**Filters (status/type/level/tags)**:
- `resetAllFilters()` / `clickResetAllButton()` clicks Reset all and (for the latter) asserts the empty-state message
- `selectAwaitingDeliveryRequest()`, `selectAwaitingPickupRequest()`, `selectInTransitRequest()`, `selectNotYetFilledRequest()`, `selectClosedCancelledRequest()` check the corresponding status filter checkbox
- `selectAllOpenRequests()` checks all four open-status filter checkboxes
- `verifyOpenRequestStatusesChecked()` asserts all four open-status checkboxes are checked
- `selectItemRequestLevel()` / `selectTitleRequestLevel()` check the Item/Title request-level filter checkbox
- `selectHoldsRequestType()`, `selectPagesRequestType()`, `selectRecallsRequestType()` check the corresponding request-type filter checkbox
- `checkRequestType(requestType)` checks the filter checkbox matching a `REQUEST_TYPES` value
- `checkAllRequestTypes()` checks every request-type checkbox, waiting on `@getRequests` each time
- `verifyRequestTypeChecked(requestType)` asserts the checkbox matching a `REQUEST_TYPES` value is checked
- `validateRequestTypesChecked()` asserts recall/page/hold checkboxes are checked
- `verifyIsFilteredByRequestType(requestType)` reads the request-type column cells and asserts all rows match
- `waitUIFilteredByRequestType()` intercepts and waits for the filtered requests GET
- `filterRequestsByTag(tag)` chooses a tag in the Search & filter tags multiselect
- `enterTag(tag)` opens the tags accordion if needed and types+confirms a tag
- `filterRequestsByServicePoints(servicePoint)` fills and chooses a value in the pickup-service-point filter
- `verifyNoResultMessage(noResultMessage)` asserts the given no-results message is shown

**Tags pane**:
- `openTagsPane()` clicks "show tags"
- `addTag(tag)` waits for tags to load and chooses a tag in the tags pane multiselect
- `addNewTag(tag)` fills and selects a newly-typed tag option
- `clearSelectedTags()` clicks the clear-tags icon
- `verifyAssignedTags(tag)` asserts a tag chip is shown in the tags pane
- `verifyShowTagsButtonIsDisabled()` asserts the show-tags button is disabled

**Row selection/navigation**:
- `selectFirstRequest(title)` clicks the link in the first row matching `title`
- `selectRequest(title, rowIndex)` clicks the link in a specific row matching `title`
- `selectTheFirstRequest()` clicks the link in row index 0
- `findCreatedRequest(title)` fills the search field and clicks Search
- `verifyCreatedRequest(title)` asserts a row with the given title content exists
- `verifyRequestIsPresent(itemData)` / `verifyRequestIsAbsent(barcode)` asserts a row's presence/absence by content
- `verifySearchInputValue(value)` asserts the search input's value
- `verifyResultsCount(count)` / `verifyResultCount(minCount)` asserts the row count or a minimum "records found" count
- `verifyRequestStatusInList(status)` asserts a cell containing the given status exists
- `checkRequestStatus(requestStatus)` asserts the "Request status" key-value
- `cancelRequest()` opens Actions, clicks Cancel request, fills additional info, confirms
- `checkActionDropdownHidden()` asserts the Actions button is absent
- `navigateToApp(appName)` opens the apps dropdown and navigates to another app
- `closePane(title)` closes a pane by title via its close icon button
- `closeRequestQueue()` closes the request-queue pane
- `clickInstanceDescription()` clicks the instance link in the request-queue pane

**Columns/sorting/pagination**:
- `columns` / `sortingColumns` arrays of `{title, id, columnIndex}` column definitions
- `verifyColumnsPresence()` asserts all `columns`/`sortingColumns` headers exist
- `selectColumnInActions(columnName, select=true)` opens Actions and checks/unchecks a column-manager checkbox
- `selectPickupServicePointColumn(select=true)`, `selectRetrievalServicePointColumnInActions(select=true)`, `selectCopiesColumnInActions(select=true)`, `selectPrintedColumnInActions(select=true)` toggle specific columns via `selectColumnInActions`
- `verifyPickupServicePointColumnIsPresent(present=true)` asserts the Pickup service point header's presence
- `verifyPickupServicePoint(servicePoint, present=true)` asserts a cell with that service point value
- `verifyFulfillmentPreference()` asserts the selected fulfillment preference select text
- `clickColumnHeader(columnName)` sorts the results list by a column header
- `clickRetrievalServicePointColumnHeader()`, `clickCopiesColumnHeader()`, `clickPrintedColumnHeader()` sort by those specific columns
- `verifyColumnSortOrder(columnName, expectedOrder)` asserts column values are sorted in the given direction
- `verifyRetrievalServicePointColumnSortOrder(expectedOrder)`, `verifyCopiesColumnSortOrder(expectedOrder)`, `verifyPrintedColumnSortOrder(expectedOrder)` asserts sort order for those specific columns
- `getSortOrder(headerId)` reads a header's `aria-sort` attribute
- `getMultiColumnListCellsValues(cell)` reads all row values for a given column index (legacy; prefer `MultiColumnListHelper`)
- `validateRequestsSortingOrder({headerId, columnIndex})` / `validateRequestsDateSortingOrder(order)` validates full-list sort order using the helpers below
- `validateNumsAscendingOrder(prev)` / `validateNumsDescendingOrder(prev)` asserts a numeric array is sorted
- `validateStringsAscendingOrder(prev)` / `validateStringsDescendingOrder(prev)` asserts a string array is sorted (falsy values last/first respectively)
- `clickNextPageButton()` / `clickPreviousPageButton()` paginate the results list
- `verifyNextPageButtonState(isActive)` / `verifyPreviousPageButtonState(isActive)` asserts pagination button enabled state
- `navigateToFirstPage()` / `navigateToLastPage()` jumps to the first/last page
- `REQUEST_TYPE_CELL` constant `{columnIndex: 6}` used by `verifyIsFilteredByRequestType`

**CSV export**:
- `exportRequestToCsv()` opens Actions and clicks the export-to-CSV option
- `exportExpiredHoldsToCSV()` opens Actions and clicks the export-expired-holds-to-CSV button
- `verifyExpiredHoldsToCSVButtonDisabled()` asserts that button is disabled
- `checkCellInCsvFileContainsValue(fileName, rowNumber=1, columnNumber, value)` reads a downloaded CSV and asserts a cell's content
- `deleteDownloadedFile(fileName)` deletes a file from the downloads folder via shell command
