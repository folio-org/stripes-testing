# `cypress/support/fragments/finance/ledgers/ledgerRollovers.js`

Fragment for the Ledger Rollover Logs results page, providing filter panel assertions, table content checks, CSV export triggering, and rollover generation/management API commands.

**Exported functions:**
- `waitLoading()`
- `checkFiltersPane({ dateFilters, checkboxFilters })`
- `checkTableContent({ records, columns })`
- `exportRolloverResult({ row, exportStarted })`
- `generateLedgerRollover({ ledger, fromFiscalYear, toFiscalYear, budgetsRollover, encumbrancesRollover, needCloseBudgets })`
- `getLedgerRolloverViaApi(searchParams)`
- `createLedgerRolloverViaApi(ledgersProperties)`
- `deleteLedgerRolloverViaApi(ledgerId)`
