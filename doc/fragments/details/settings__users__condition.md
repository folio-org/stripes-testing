# `cypress/support/fragments/settings/users/condition.js`

Single patron block condition form (class).  
Constructor: `new Condition(conditionName)`  
Static property: `Condition.blockCheckboxes` (`borrowing`, `renewals`, `requests` checkbox interactors).  
Static method: `Condition.updateViaAPI(conditionId, conditionValue)`.  
Instance methods: `clickByCheckbox(specialBlockCheckbox)`, `setMessage(text)`, `checkSaveButtonState(isDisabled)`, `checkInitialState()`, `checkRequiredMessageField()`, `trySave()`, `checkEmptyMessageValidation()`, `checkRequiredCheckboxValidation()`, `save(specialConditionValue)`
