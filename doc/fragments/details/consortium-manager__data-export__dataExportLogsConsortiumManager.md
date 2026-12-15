# `cypress/support/fragments/consortium-manager/data-export/dataExportLogsConsortiumManager.js`

Fragment for Consortium manager > Data export > Data export logs consortium manager: verifySuccessExportResultCells...

Functions:
- `verifySuccessExportResultCells(resultFileName, recordsCount, jobId, user, jobType = 'Default instances')`
- `verifyCompletedWithErrorsExportResultCells(resultFileName, totalRecordsCount, exportedRecordsCount, jobId, user, jobType = 'Default instances', invalidQuery = false)`
- `verifyDeletedJobProfileNotationInConsortiumManager(profileName)`
- `verifyFileNameReadOnlyInConsortiumManager(fileName)`
- `verifyErrorLogsDoNotOpenInConsortiumManager(fileName)`
- `waitLoading()`
- `verifyRecordsFound(count)`
- `verifyDataExportPane({ hasLogs = true } = {})`
- `verifyMemberDropdownFilterPlaceholder()`
- `verifyLogWithFileNameDisplayed(fileName)`
- `clickColumnHeader(column)`
- `verifyColumnIsNotSorted(column)`
- `verifyListSortedBy(column, direction = SORT_DIRECTIONS.ASCENDING)`
- `getRecordsTotalCountViaApi()`

Named exports (besides the default export):
- `DATA_EXPORT_LOGS_COLUMNS`
