# `cypress/support/fragments/settings/circulation/cancellationReason.js`

Request cancellation reasons settings.  
Functions: `waitLoading()`, `clickNewButton()`, `setCancellationReasonName(name)`, `fillCancellationReason(reason)`, `saveCancellationReason()`, `verifyErrorMessage(message)`, `verifyReasonIsNotInTheList(name)`, `verifyReasonInTheList({name, description, publicDescription, actions})`, `clickEditButtonForReason(name)`, `clickTrashButtonForReason(name)`, `clickTrashButtonConfirm()`, `getCancellationReasonsViaAPI()`, `deleteCancellationReasonByNameViaAPI(name)`

Named exports (besides the default export):
- `reasonsActions` object with keys: `edit`, `trash`
