# `cypress/support/fragments/agreements/agreementLines.js`

Encapsulates the Agreement Lines list page, plus API helpers for entitlements.

Functions:
- `defaultAgreementLine(agreementId)` build default agreement line payload (detached type)
- `navigate()` navigate to Agreement Lines
- `waitLoading()` wait for list to load
- `createViaApi(agreementLine)` POST `erm/entitlements`
- `deleteViaApi({agreementId, agreementLineId})` PUT `erm/sas/:agreementId` with `_delete: true` item
- `getViaApi(searchParams)` GET `erm/entitlements`
- `getIdViaApi(searchParams)` GET `erm/entitlements`, return first result's id
- `agreementLinesListClick(agreementLineName)` click an agreement line by name
- `clickResultsHeaderId(id)` / `verifyResultsHeaderSort(sort, id)` sort by header
- `verifyAgreementLinesOrder(agreementLineNames)` assert ordering of lines
- `checkAgreementLineFound(agreementLineDescription, {isFound})` assert line presence/absence
- `verifyAgreementLinesCount(itemCount)` assert total count
- `selectRecord(agreementLine)` click a row by content
- `interceptGetEntitlements()` / `waitForGetEntitlements()` intercept/wait for entitlements API
