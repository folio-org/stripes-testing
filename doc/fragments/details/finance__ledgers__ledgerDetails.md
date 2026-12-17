# `cypress/support/fragments/finance/ledgers/ledgerDetails.js`

Fragment for the Ledger detail pane, providing structured assertions and navigation to rollover, export, group/fund sub-panes, and the edit form.

**Exported functions (spreads FinanceDetails, plus):**
- `waitLoading(ms)`
- `waitForLoadingLedgerDetailAfterRollover()`
- `expandActionsDropdown()`
- `exportBudgetInformation({ fiscalYear })`
- `openLedgerRolloverEditForm()`
- `openLedgerRolloverLogs()`
- `checkLedgerDetails({ information, financialSummary, funds, encumbranceLimitChecked, expenditureLimitChecked })`
- `openGroupDetails(name)`
- `openFundDetails(name)`
- `verifyLedgerName(title)`
- `selectEditOption()`
- `closeLedgerDetails()`
