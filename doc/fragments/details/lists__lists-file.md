# `cypress/support/fragments/lists/lists-file.js`

CSV file verification helpers for exported list files in the Lists app. Also exports (as named exports alongside the default) a `convertToCsvHeaders` helper and pre-converted CSV header constants for each record type: `instanceCsvHeaders`, `holdingsCsvHeaders`, `itemCsvHeaders`, `usersCsvHeaders`, `transactionCsvHeaders`, `organizationCsvHeaders`, `purchaseOrderLinesCsvHeaders`, `loansCsvHeaders`.
Functions:
- `verifyDownloadedCsvContains(fileName, { headers, values })`
- `verifyHeaderAndValuesInCsvFileByIdentifier(listName, identifierHeader, identifierValue, targetValues)`
- `verifyCsvFileRowsRecordsNumber(listName, recordsNumber)`
