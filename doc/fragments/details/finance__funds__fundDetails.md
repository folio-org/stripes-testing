# `cypress/support/fragments/finance/funds/fundDetails.js`

Fragment for the Fund detail pane, providing structured assertions and navigation to budget/transaction sub-panes and the edit form.

**Exported functions (spreads FinanceDetails, plus):**
- `waitLoading(ms)`
- `expandActionsDropdown()`
- `openFundEditForm()`
- `viewTransactionsForCurrentBudget()`
- `clickAddCurrentBudget()`
- `clickAddPlannedBudget()`
- `clickAddNewBudget({ section, modalHeader })`
- `openCurrentBudgetDetails(index)`
- `openPlannedBudgetDetails(index)`
- `openPreviousBudgetDetails(index)`
- `openBudgetDetails({ index, section })`
- `checkFundDetails({ information, currentBudget, currentExpenseClasses, plannedBudgets, previousBudgets })`
- `checkCurrentBudget(budget)`
- `checkPlannedBudgets(budgets)`
- `checkPreviousBudgets(budgets)`
- `checkCurrentExpenseClasses(expenseClasses)`
- `closeFundDetails()`
- `checkDonorInformationSection({ donors, visible })`
- `verifyFundName(title)`
