# `cypress/support/fragments/finance/budgets/budgets.js`

API-layer fragment for Finance Budgets, providing CRUD operations and a composite helper to build/tear down full budget+fund+ledger+fiscal-year stacks via the Okapi REST API.

**Exported functions:**
- `getDefaultBudget()`
- `getBudgetViaApi(searchParams)`
- `getBudgetByIdViaApi(budgetId)`
- `createViaApi(budgetProperties)`
- `getBudgetFromStorageViaApi(budgetId)`
- `updateBudgetInStorageViaApi(budget)`
- `updateBudgetViaApi(budget)`
- `deleteViaApi(budgetId, failOnStatusCode)`
- `createBudgetWithFundLedgerAndFYViaApi({ fiscalYear, ledger, fund, budget, expenseClasses })`
- `deleteBudgetWithFundLedgerAndFYViaApi({ id, fundId, ledgerId, fiscalYearId })`
- `batchProcessTransactions(batchBody)`
