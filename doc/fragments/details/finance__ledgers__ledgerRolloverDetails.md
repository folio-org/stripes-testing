# `cypress/support/fragments/finance/ledgers/ledgerRolloverDetails.js`

Fragment for the Ledger Rollover configuration form, providing structured field-filling, encumbrance row configuration, and rollover/test-rollover triggering with confirmation handling.

**Exported functions:**
- `waitLoading()`
- `expandActionsDropdown()`
- `checkLedgerRolloverDetails({ fiscalYear })`
- `verifyCheckboxState(checkboxName, isChecked)`
- `fillLedgerRolloverFields({ fiscalYear, rolloverBudgets, rolloverEncumbrance })`
- `setRolloverBudgetFields(rolloverBudgets)`
- `setRolloverEncumbranceFields(rolloverEncumbrance)`
- `setEncumbranceRowFields({ label, encumbrances })`
- `clickContinueInConfirmationModal()`
- `clickTestRolloverButton({ rolloverTestStarted })`
- `clickRolloverButton({ rolloverFailed })`
