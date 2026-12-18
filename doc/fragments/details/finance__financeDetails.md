# `cypress/support/fragments/finance/financeDetails.js`

Shared mixin providing common detail-pane assertions and navigation used by FiscalYearDetails, LedgerDetails, GroupDetails, and FundDetails.

**Exported functions:**
- `checkInformation(information)`
- `checkFinancialSummary(financialSummary)`
- `checkTableContent({ section, items })`
- `checkExpenseClassesTableContent({ section, items })`
- `checkUnassignedExpenseClassTooltip(sectionId)`
- `checkLedgersDetails(ledgers)`
- `checkGroupsDetails(groups)`
- `checkFundsDetails(funds)`
- `checkFundAbsent(fundName)`
- `openItemDetails({ section, name })`
- `openLedgerDetails(name)`
- `openGroupDetails(name)`
- `openFundDetails(name)`
- `selectFiscalYear(fiscalYearCode)`
- `checkFiscalYearDropdownOptions({ current, previous })`
