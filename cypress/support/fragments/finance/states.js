export default {
  fundSavedSuccessfully: 'Fund has been saved',
  fiscalYearSavedSuccessfully: 'Fiscal year has been saved',
  budgetCreatedSuccessfully: 'Budget (?:\\S+) successfully created for fund (?:\\S+)',
  budgetSavedSuccessfully: (budgetName) => `Budget ${budgetName} has been saved`,
  budgetHasNotBeenCreated: 'Budget has not been created',
  budgetExportStartedSuccessfully: 'Export of (?:\\S+) data has started',
  budgetExportCompletedSuccessfully: '(?:\\S+) data was successfully exported',
  transferCreatedSuccessfully: '(?:\\S+) was successfully transferred to the budget (?:\\S+)',
  negativeAmountConfirmation:
    'Completing this (?:transfer|allocation) will result in (?:\\S+) having a negative available amount. Are you sure you would like to complete this transaction?',
  amountAllocatedSuccessfully: '(?:\\S+) was successfully allocated to the budget (?:\\S+)',
  amountAllocatedToBudgetSuccessfully: (amount, budgetName) => {
    return `$${Number(amount).toFixed(2)} was successfully allocated to the budget ${budgetName}.`;
  },
  amountNotAllocatedToBudget: (amount, budgetName) => {
    return `$${Number(amount).toFixed(2)} was not successfully allocated to the budget ${budgetName}.`;
  },
  amountTransferredToBudgetSuccessfully: (amount, budgetName) => {
    return `$${Number(amount).toFixed(2)} was successfully transferred to the budget ${budgetName}.`;
  },
  rolloverTestStartedSuccessfully: '(?:\\S+) rollover test has started successfully',
  rolloverExportStartedSuccessfully: 'Export of budget results has been started',
  budgetTotalsRecalculatedSuccessfully:
    'Budget totals have been updated based on current budget transactions',
  exceedExpenditureLimitError: (amount, firstBudgetName, secondBudgetName) => {
    return `$${Number(amount).toFixed(2)} could not be transferred to the budget ${firstBudgetName} because it exceeds the allowable expenditure limit for ${secondBudgetName} and ledger fund restrictions are active.`;
  },
  totalAllocationCannotBeLessThanZero: 'Total allocation cannot be less than zero',
  amountMustBePositive: 'Amount must be a positive number',
  sameBudgetTransactionError:
    'Transfers and allocations can not be made from one budget to that same budget',
  requiredFieldError: 'Required!',
  exportAllocationStartedSuccessfully:
    'Please wait while the worksheet is generated. Your download will start automatically',
  allocationsUpdatedSuccessfully: 'Allocations have been updated successfully.',
  budgetsCreatedSuccessfully: 'Budgets have been created successfully.',

  // API errorCodes
  budgetNotFoundForFiscalYear: 'budgetNotFoundForFiscalYear',

  // API errorMessages
  couldNotFindActiveBudgetInCurrentFY:
    'Could not find an active budget for a fund with the current fiscal year of another fund in the fund distribution',
};
