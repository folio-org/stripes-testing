# `cypress/support/fragments/bulk-edit/bulk-edit-files.js`

File name utilities and CSV content verification helpers for bulk edit download files.

Functions:
- `getMatchedRecordsFileName(fileName, isDateIncluded)` / `getPreviewFileName(fileName, isDateIncluded)` / `getPreviewMarcFileName(fileName, isDateIncluded)` / `getChangedRecordsFileName(fileName, isDateIncluded)` / `getChangedRecordsMarcFileName(fileName, isDateIncluded)` / `getErrorsFromCommittingFileName(fileName, isDateIncluded)` / `getErrorsFromMatchingFileName(fileName, isDateIncluded)` construct expected download file names
- `getAllDownloadedFileNames(fileName, isDateIncluded)` / `getAllQueryDownloadedFileNames(bulkEditJobId, isDateIncluded)` get all expected file names for a job
- `deleteAllDownloadedFiles(fileNames)` clean up downloaded files
- `verifyMatchedResultFileContent(...)` verify CSV file content
- `verifyCSVFileRows(fileName, expectedResult)` / `verifyCSVFileRowsValueIncludes(fileName, value)` / `verifyCSVFileRecordsNumber(fileName, recordsNumber)` / `verifyCSVFileRowsRecordsNumber(fileName, recordsNumber)` CSV row verification
- `getValuesFromCSVFile(content)` / `getValuesFromValidCSVFile(content)` / `getValuesFromInvalidCSVFile(content)` parse CSV content
- `verifyMatchedResultByItemBarcode(actualResult, expectedBarcode)` / `verifyMatchedResultByItemUUID(actualResult, expectedUUID)` / `verifyMatchedResultByHoldingsItemBarcode(actualResult, expectedResult)` / `verifyMatchedResultByUserBarcode(actualResult, expectedBarcode)` / `verifyMatchedResultByHRID(actualResult, expectedResult)` / `verifyMatchedResultByFirstName(actualResult, expectedResult)` / `verifyMatchedResultByUserId(actualResult, expectedResult)` / `verifyChangedResultByUserId(actualResult, expectedResult)` / `verifyMatchedResultFirstElement(actualResult, expectedResult)` / `verifyMatchedResultPatronGroup(actualResult, expectedResult)` / `verifyMatchedResultExpirationDate(actualResult, expectedResult)` / `verifyMatchedResultByEmailDomain(actualResult, expectedResult)` / `verifyMatchedResultByPermanentLocation(actualResult, expectedResult)` / `verifyMatchedResultByTemporaryLocation(actualResult, expectedResult)` / `verifyMatchedResultByInstanceHrid(actualResult, expectedResult)` / `verifyMatchedResultByItemStatus(actualResult, expectedResult)` result content assertions by identifier type
- `verifyValueInRowByUUID(filePath, uuidHeader, uuidValue, targetHeader, expectedValue)` verify a specific cell by UUID lookup
- `verifyHeaderValueInRowByIdentifier(filePath, identifierHeader, identifierValue, targetValues)` verify multiple columns by identifier
- `verifyBomAndArabicColumnsInCsvFile(fileNameMask, instanceUUID, columnsToVerify)` verify BOM and Arabic characters
- `verifyColumnHeaderExistsInCsvFile(fileName, columnHeaders)` assert column headers exist
- `verifyTwoCSVFilesHaveSameContent(firstFilePath, secondFilePath)` compare two CSV files
