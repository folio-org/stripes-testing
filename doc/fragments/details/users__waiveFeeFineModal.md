# `cypress/support/fragments/users/waiveFeeFineModal.js`

Waive fee/fine modal: pick a waive reason/amount, add a required comment, and confirm or cancel. (The previous version of this doc listed `setAmount(amount)`, which does not exist — the real method is `setWaiveAmount(amount)`. Missing methods added below.)

Functions: `waitLoading()`, `waiveModalIsExists()`, `confirmModalLoaded()`, `isClosed()`, `checkWaiveMessage(feeFinesNumber, totalAmount)`, `checkPartialWaiveMessage(feeFinesNumber, totalAmount)`, `selectWaiveReason(waiveReason)`, `setWaiveAmount(amount)`, `fillComment(comment)`, `verifyCommentRequired()`, `waiveAmountHasError(errorMessage)`, `isConfirmDisabled(isDisabled)`, `submitWaive()`, `confirm()`, `cancel()`, `waiveFeeFineViaApi(apiBody, feeFineId)`.
