# `cypress/support/fragments/finance/transactions/transactionDetails.js`

Fragment for the Transaction detail pane, providing field-level assertions, voided-amount indicator checks, and encumbrance API response validation.

**Exported functions:**
- `waitLoading(ms)`
- `checkTransactionDetails({ information })`
- `checkTransactionAmountInfo(content)`
- `closeTransactionDetails()`
- `openSourceInTransactionDetails(source)`
- `checkEncumbranceApiResponse(interception, { expectedStatus, expectedEncumbranceStatus, expectedOrderStatus })`
