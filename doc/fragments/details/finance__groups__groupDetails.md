# `cypress/support/fragments/finance/groups/groupDetails.js`

Fragment for the Finance Group detail pane, adding fiscal year selector interaction and group-specific detail assertions.

**Exported functions (spreads FinanceDetails, plus):**
- `waitLoading(ms)`
- `verifyGroupName(title)`
- `selectFiscalYear(fiscalYearCode)`
- `checkFiscalYearDropdownOptions({ current, previous })`
- `checkInformation(information)`
- `checkGroupDetails({ information, financialSummary, funds, expenseClass, expenseClasses })`
