# `cypress/support/fragments/invoices/invoiceStates.js`

Exports string constants for invoice-related callout/error messages and a few parameterized message-builder functions.
Functions:
- budgetNotFoundByFund(fundCode)
- cannotApprovePayFundHasNoCurrentBudget(fundCode, FYCode)
- cannotApproveFundHasNoCurrentBudget(fundCode, FYCode)
- allowableEncumbranceExceeded(fundCode)
- allowableExpenditureExceeded(fundCode)
- cannotApproveOrPayFundDistributionNot100Percent(invoiceLineNumber)
