# `cypress/support/fragments/consortium-manager/data-import/dataImportLogsConsortiumManager.js`

Fragment for Consortium manager > Data import > Data import logs consortium manager: waitLoading, verifyLogsFound, verifyDataImportPane...

Functions:
- `waitLoading()`
- `verifyLogsFound(count)`
- `verifyDataImportPane({ hasLogs = true } = {})`
- `verifyMemberDropdownFilterPlaceholder()`
- `verifyLogWithFileNameDisplayed(fileName)`
- `clickColumnHeader(column)`
- `verifyColumnSortDirection(column, sortDirection)`
- `verifyColumnIsNotSorted(column)`
- `verifyColumnValuesSorted(column, direction = SORT_DIRECTIONS.ASCENDING)`
- `verifyListSortedBy(column, direction = SORT_DIRECTIONS.ASCENDING)`
- `getLogsTotalCountViaApi()`

Named exports (besides the default export):
- `DATA_IMPORT_LOGS_COLUMNS`
