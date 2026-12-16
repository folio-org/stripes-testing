# `cypress/support/fragments/finance/financeHelper.js`

General-purpose Finance app helper providing search, navigation, filter utilities, and request interceptors shared across all Finance sub-modules.

**Exported functions:**
- `switchSearchType({ type })`
- `searchByName(name)`
- `searchByCode(code)`
- `searchByExternalAccount(externalAccount)`
- `searchByAll(searchValue)`
- `selectFromLookUpView({ itemName })`
- `selectFromResultsList(rowNumber)`
- `selectCheckboxFromResultsList(rowNumber)`
- `clickLedgerRecordLink(name)`
- `selectFirstFinance(name)`
- `selectFirstLedger(name)`
- `selectFirstFundRecord(name)`
- `selectFirstFiscalRecord(name)`
- `checkZeroSearchResultsMessage()`
- `clickOnCloseIconButton()`
- `getRandomBarcode()`
- `getRandomOrderNumber()`
- `getRandomPrefixSuffix()`
- `getRandomInvoiceNumber()`
- `clickFiscalYearButton()`
- `clickLedgerButton()`
- `clickGroupButton()`
- `clickFundButton()`
- `selectFiscalYearsNavigation()`
- `selectLedgersNavigation()`
- `selectGroupsNavigation()`
- `selectFundsNavigation()`
- `resetFilters()`
- `interceptTransactionsRequest()`
- `waitForTransactionsRequestCompletion()`
- `interceptFundsRequest()`
- `waitForFundsRequestCompletion()`
- `interceptGetFiscalYearsRequest()`
- `waitForGetFiscalYearsRequestCompletion()`
- `interceptGetLedgersRequest()`
- `waitForGetLedgersRequestCompletion()`
- `interceptGetGroupsRequest()`
- `waitForGetGroupsRequestCompletion()`
- `interceptGetExpenseClassesRequest()`
- `waitForGetExpenseClassesRequestCompletion()`
- `interceptGetFundTypesRequest()`
- `waitForGetFundTypesRequestCompletion()`
