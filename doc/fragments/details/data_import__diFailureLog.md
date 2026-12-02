# `cypress/support/fragments/data_import/diFailureLog.js`

Diagnostics for failed Data Import tests: remembers the files a test uploaded and, if the test fails, logs the job statuses and record errors of those files (read-only, never asserts; Allure does not capture the job log). Hooked in `support/e2e.js` `afterEach`.

Functions:
- `rememberUpload(file)` remember an uploaded file (file name, fixture path, or `{ filePath, fileName }`); the DI job is named after the file name without folders
- `logForFailedTest(test)` reset the remembered uploads; if the test state is `failed`, log job statuses and record errors of the remembered files (up to 3 files, 20 entries)
