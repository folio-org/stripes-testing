# `cypress/support/fragments/finance/modals/addBudgetModal.js`

Fragment for the Add/Edit Budget modal (used from the Fund detail pane), providing modal verification, field filling, and save/cancel actions.

**Exported functions:**
- `verifyModalView(header)`
- `checkBudgetDetails({ fiscalYear, status, expenditure, encumbrance, allocated })`
- `fillBudgetDetails({ fiscalYear, status, expenditure, encumbrance, allocated })`
- `closeModal()`
- `clickSaveButton({ budgetCreated })`
- `clickSaveButtonWithoutClosing()`
- `checkAllocatedFieldError(errorMessage)`
- `fillInAllocated(value)`
- `fillInExpenditure(value)`
- `fillInEncumbrance(value)`
- `clearEncumbranceField()`
- `checkExpenditureFieldError(errorMessage)`
- `checkEncumbranceFieldError(errorMessage)`
