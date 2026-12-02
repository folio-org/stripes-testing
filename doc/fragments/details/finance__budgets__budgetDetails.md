# `cypress/support/fragments/finance/budgets/budgetDetails.js`

UI fragment for the Budget detail pane, covering financial summary assertions, allocation/transfer actions, and the "View transactions" link.

**Exported functions:**
- `waitLoading(ms)`
- `checkBudgetDetails({ summary, information, balance, expenseClass, expenseClasses })`
- `checkExpenseClassesTableContent(items)`
- `checkBalance({ name, value })`
- `openAddTransferModal()`
- `clickDecreaseAllocationButton()`
- `clickMoveAllocationButton()`
- `clickRecalculateBudgetTotals(isSuccess)`
- `clickViewTransactionsLink()`
- `closeBudgetDetails()`
- `getIncreaseInAllocationValue()`
- `checkIncreaseInAllocationValue(expected)`
