# `cypress/support/fragments/agreements/modals/selectEHoldingsModal.js`

Encapsulates the "Select eHoldings resource" modal used within Agreements.

Functions:
- `waitLoading()` wait for modal to appear
- `clickTitlesToggle()` switch to titles view
- `verifySearchProcessed({recordsFound})` assert search results count
- `searchForTitleOrPackage(searchQuery, {recordsFound})` search for a resource
- `getAllValuesFromColumn(columnIndex)` extract all values from a table column
- `getRecordTitle(rowIndex)` get title of a specific row
- `checkAllValuesInColumnSorted(columnIndex)` verify column sort order
- `toggleSortOptionsAccordion({isOpened})` expand/collapse sort options
- `sortRecords(sortOption, {recordsFound})` apply a sort
- `verifyPreviousPageButtonEnabled(isEnabled)` / `verifyNextPageButtonEnabled(isEnabled)` paging button state
- `clickNextPageButton()` / `clickPreviousPageButton()` pagination
- `verifyResultIsFocused(resultIndex)` check focus state of a result row
- `selectRecord(recordName)` select a record from the list
- `verifySelectPackageModalIsClosed()` assert modal is closed
