# `cypress/support/fragments/users/transferFeeFine.js`

Transfer fee/fine modal (also includes the "transfer configuration" scheduling pane).  
Functions: `waitLoading()`, `waitLoadingTransferCriteria()`, `selectTransferCriteriaSchedulePeriod(period = 'Days')`, `openTimePicker()`, `typeScheduleTime(hour, minute, period)`, `verifyScheduleTime(time)`, `checkAmount(amount)`, `setAmount(amount)`, `setOwner(owner)`, `setTransferAccount(account)`, `transferAndConfirm()`, `transferFeeFineViaApi(apiBody, feeFineId)`.
