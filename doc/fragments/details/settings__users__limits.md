# `cypress/support/fragments/settings/users/limits.js`

Patron block limits settings.  
Data: `limitTypes` (values of `CONDITION_AND_LIMIT_TYPES`).  
Functions: `waitLoading()`, `verifyLimitTypes()`, `createViaApi(patronGroupId, conditionId, value)`, `deleteViaApi(limitId, ignoreErrors)`, `deleteAllForPatronGroupViaApi(patronGroupId)`, `getLimitIdViaApi(limitName)`, `selectGroup(groupName)`, `setLimit(limitName, number)`, `verifySuccessfullyUpdated(groupName)`, `verifyUpdateValidationError(limitType)`, `verifyUpdateValidationErrorForBalance(limitType)`, `verifyGroupDisplayed(groupName)`, `verifyGroupNotDisplayed(groupName)`, `verifyLimitsAreEmpty()`, `verifySaveIsDisabled()`, `verifyLimitsCantBeChanged()`
