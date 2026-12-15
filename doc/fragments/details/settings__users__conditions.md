# `cypress/support/fragments/settings/users/conditions.js`

Patron block conditions list.  
Data: `defaultConditions` (e.g. `defaultMaximumOutstandingFeeFineBalance`), `conditionTypes` (values of `CONDITION_AND_LIMIT_TYPES`).  
Functions: `updateViaApi(conditionProperties)`, `resetConditionViaApi(conditionName)`, `waitLoading()`, `select(conditionValue = conditionTypes[0])`, `resetCondition`, `resetConditions()`, `getConditionsViaApi()`, `verifyConditionsCantBeChanged()`, `setConditionState(message, blockCheckboxes)`
