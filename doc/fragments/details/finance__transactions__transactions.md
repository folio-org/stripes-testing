# `cypress/support/fragments/finance/transactions/transactions.js`

Fragment for the Finance Transactions list page, providing filtering, list assertions, pagination, sorting, and CRUD API commands for transactions and allocations.

**Exported functions:**
- `getTransactionsViaApi(searchParams)`
- `createBatchTransactionsViaApi(transactionsToCreate)`
- `createTransactionViaApi(transaction)`
- `createBatchAllocationsViaApi(allocationsToCreate, tags)`
- `createAllocationViaApi(transaction, tags)`
- `waitLoading(ms)`
- `checkTransactionsList({ records, present })`
- `checkTransactionsByTypeAndAmount({ records })`
- `selectTransaction(type, amount)`
- `clickNthLinkInTransactionsResults(nth)`
- `closeTransactionsPage()`
- `clickNextPagination()`
- `clickPreviousPagination()`
- `expandTransactionTypeAccordion()`
- `toggleFilterAccordion(filterLabel)`
- `selectTransactionTypeFilter(transactionType)`
- `checkTransactionDatesSorted(order)`
- `checkVoidedTransactionInList({ amount, tooltipText, rowIndex })`
- `assertRowCellsContent(rowsConfig)`
- `assertResultsTransactionsByType(expectedTypes)`
- `assertNoResultsMessage()`
- `filterByPOLineNumber(polNumber)`
- `filterByInvoiceNumber(invoiceNumber)`
- `filterByTags(tags)`
- `filterByExpenseClass(expenseClass)`
- `filterBySource(source)`
- `filterByEncumbranceStatus(status)`
- `clearFilter(filterLabel)`
- `clickResetAllButton()`
