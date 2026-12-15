# `cypress/support/fragments/orders/orderStates.js`

String constants for order-related callout messages, warnings, and API error codes/messages, plus a handful of template functions that build messages/regexes from dynamic values (fund codes, fiscal year codes, expense classes, order numbers).
Functions:
- `purchaseOrderPaneTitle(orderNumber)` returns `` `Purchase order - ${orderNumber}` ``
- `orderUnopenedSuccessfully(orderNumber)` returns the unopen-success callout text
- `notEnoughMoneyInFundError(fundCode)` returns the insufficient-funds callout text for a fund
- `noCurrentBudgetForFund(fundCode, fiscalYearCode)` returns the no-current-budget callout text
- `budgetExpenseClassNotFoundError(expenseClass, fundCode)` returns the budget-expense-class-not-found text
- `inactiveExpenseClassError(expenseClass)` returns the inactive-expense-class callout text
- `budgetNotFoundForFiscalYearCancel(fundCodes, fiscalYearCode)` / `budgetNotFoundForFiscalYearClose(...)` / `budgetNotFoundForFiscalYearUnopen(...)` / `budgetNotFoundForFiscalYearUpdateEncumbrances(...)` each return a `RegExp` matching the "no active budget for fiscal year" message for cancel/close/unopen/update-encumbrances actions, tolerant of fund-code ordering
- `remainingAmountToBeDistributed(remainingAmount)` returns the "Remaining amount to be distributed" text (or its "No value set" form when `remainingAmount` is undefined)
- `purchaseOrderClosedWarning({reason})` returns the "Purchase order is closed - ..." warning text

Constants: success callouts (`orderSavedSuccessfully`, `orderOpenedSuccessfully`, `orderDeletedSuccessfully`, `orderClosedSuccessfully`, `orderDuplicatedSuccessfully`, `orderLineCreatedSuccessfully`, `orderLineUpdatedSuccessfully`, `orderLineDeletedSuccessfully`, `orderLineCanceledSuccessfully`, `orderInstanceConnectionUpdatedSuccessfully`, `exportJobStartedSuccessfully`), error/warning text (`activeBudgetsInMultipleFiscalYearsError`, `notEnoughMoneyInFundsErrorPrefix`, `encumbranceNotUpdated`, `noCurrentFYFoundForLedger`, `selectedAccountNumberIsInactive`, `fundsCouldNotBeLoaded`, `orderHasAssociatedRequests`, `exchangeRateAmountMustBePositive`, `locationRequired`, `percentageAmountShouldBeEqual`, `fundDistributionTypesMixOfZeroPrice`, `multipleDistributionsSameFund`, `inactiveAccount`), API error codes (`fundCannotBePaid`, `multipleFiscalYears`, `encumbrancesForReEncumberNotFound`, `currentFiscalYearNotFound`, `budgetNotFoundForFiscalYear`, `budgetExpenseClassNotFound`, `inactiveExpenseClass`, `thereAreRequestsOnItem`), and API error messages (`fundCannotBePaidDueToRestricrions`, `encumbranceNotUpdatedAPIMessage`, `currentFYearNotFoundAPIMessage`, `couldNotFindActiveBudgetInCurrentFY`, `budgetExpenseClassNotFoundAPIMessage`, `expenseClassIsInactiveAPIMessage`, `thereAreRequestsOnItemAPIMessage`).
