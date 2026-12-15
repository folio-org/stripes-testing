# `cypress/support/fragments/finance/transfer/transfers.js`

API-layer fragment for Finance Transfers, providing default object construction and Okapi REST CRUD commands.

**Exported functions:**
- `getDefaultTransfer({ amount, toFundId, fromFundId, fiscalYearId })`
- `getTransfersViaApi(searchParams)`
- `createTransferViaApi(transfer)`
- `deleteTransferViaApi(transferId)`
