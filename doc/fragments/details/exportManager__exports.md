# `cypress/support/fragments/exportManager/exports.js`

Encapsulates API-layer helpers for the Export Manager `data-export-spring/jobs` endpoints (CRUD and intercepts).

Exported functions:
- `getExportJobsViaApi(searchParams)`
- `getFinishedExportJobViaApi(jobId, { delay, timeout })`
- `createExportJobViaApi(exportJob)`
- `updateExportJobViaApi(exportJob)`
- `deleteExportJobViaApi(exportJobId)`
- `rerurnExportJob({ vendorId })`
- `interceptGetExportJobs({...})`
- `waitForGetExportJobsQueryCompleted()`
- `interceptGetExportConfigs({...})`
- `waitForGetExportConfigsQueryCompleted()`
