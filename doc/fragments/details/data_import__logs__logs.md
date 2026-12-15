# `cypress/support/fragments/data_import/logs/logs.js`

Encapsulates the Data Import job logs list on the main landing page (open file details, check status, pagination). Exports `quantityRecordsInInvoice` constant and click helpers `actionsButtonClick()`, `viewAllLogsButtonClick()`, `selectAllLogs()`, `deleteLogsButtonClick()`. Functions: `openViewAllLogs()`, `checkImportFile(jobProfileName)`, `checkStatusOfJobProfile(status='Completed', rowNumber=0)`, `checkJobStatus(fileName, status)`, `checkJobStatusByUser(fileName, username, status)`, `openFileDetailsByRowNumber(rowNumber=0)`, `openFileDetails(fileName)`, `checkQuantityRecordsInFile(quantityRecords)`, `clickOnHotLink(row=0, columnIndex=3, status='Created')`, `verifyInstanceStatus(row=0, columnIndex=3, status='Created')`, `goToTitleLink(title)`, `checkAuthorityLogJSON(propertiesArray)`, `getCreatedItemsID(rowIndex=0)`, `getCreatedItemID(rowIndex=0)`, `checkFileIsRunning(fileName)`, `verifyCheckboxForMarkingLogsAbsent()`, `verifyDeleteSelectedLogsButtonAbsent()`, `closePane()`, `verifyFirstFileNameStyle()`, `verifyNoFileNameLogAbsent()`, `verifyFirstFileNameInLogList(username, fileName)`, `clickFirstFileNameCell()`, `verifyVisitedLinkColor()`, `waitFileIsImported(fileName)`, `openJobProfile(jobProfileName)`, `getCreatedItemsTitle(rowIndex=0)`
- `clickOnLogsListColumnHeader(columnName)` scroll the column header into view in the job logs list and click it to sort
- `verifyLogsListIsSortedByColumn(columnName, { descending = false })` assert the job logs list is sorted by the column in the given direction
- `getLandingPageLogsTotalCountViaApi()` get total count of landing-page job logs via API
- `waitForJobLogEntriesViaApi(fileName, { timeout = 30000, delay = 2000 })` poll via API until job log entries for the file exist

Named exports (besides the default export):
- `LOGS_LIST_COLUMNS` object with keys: `FILE_NAME`, `STATUS`, `RECORDS`, `JOB_PROFILE`, `STARTED_RUNNING`, `ENDED_RUNNING`, `RUN_BY`, `ID`
