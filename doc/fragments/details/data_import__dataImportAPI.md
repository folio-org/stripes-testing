# `cypress/support/fragments/data_import/dataImportAPI.js`

Encapsulates API layer for data import (detects split-file mode and uploads accordingly). Exports `DataImportAPI` with: `uploadFileWithoutSplitFilesViaApi(filePathName, fileName, profileName)`, `uploadFileWithSplitFilesViaApi(filePathName, fileName, profileName)`, `getSplitStatus()`, `uploadFileViaApi(filePathName, fileName, profileName)`, `uploadFilesViaApi(files)`
