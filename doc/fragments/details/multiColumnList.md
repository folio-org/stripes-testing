# `cypress/support/fragments/multiColumnList.js`

Generic helpers for interacting with Stripes `MultiColumnList` (table) components used across all FOLIO modules.

Functions:
- `waitLoadingComplete(listInteractor)` wait until the list finishes loading
- `assertRowCount(listInteractor, rowCount)` assert the total number of rows
- `assertColumns(listInteractor, columns)` assert that specific column headers are present
- `sortListBy(listInteractor, column)` click a column header to sort
- `assertColumnSortDirection(listInteractor, column, sortDirection)` verify ascending/descending sort direction
- `assertColumnSortable(listInteractor, column, isSortable)` verify whether a column is sortable
- `getColumnValues(listInteractor, column, options)` extract all cell values from a column
- `assertColumnValuesSorted(listInteractor, column, options)` assert a column is sorted correctly
- `assertColumnValuesNotSorted(listInteractor, column, options)` assert a column is not sorted
- `assertRowsCellsContent(listInteractor, rowsConfig)` assert multiple rows' cell contents
- `assertPaginationControlsDisabled(listInteractor, state)` assert paging controls state
- `assertNextPageButtonEnabled(listInteractor, isEnabled)` assert the Next Page button state
- `assertPreviousPageButtonEnabled(listInteractor, isEnabled)` assert the Previous Page button state
- `clickNextPage(listInteractor, {hasLoadingIndicator})` navigate to next page
- `clickPreviousPage(listInteractor, {hasLoadingIndicator})` navigate to previous page
- `navigateToLastPage(listInteractor, {hasLoadingIndicator})` navigate to last page
- `navigateToFirstPage(listInteractor, {hasLoadingIndicator})` navigate to first page
- `assertPagingText(listInteractor, expectedText)` assert the paging status text
