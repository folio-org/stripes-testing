# `cypress/support/fragments/receiving/modals/deleteHoldingsModaReceivinglFullScreen.js`

Encapsulates the Delete Holdings confirmation modal in the Receiving full-screen view.
Functions:
- `deleteHoldingsModal({action, locations})` asserts the modal content and clicks the appropriate action button (Cancel, Keep Holdings, or Delete Holdings), verifying listed location names
- `verifyModalAbsent()` assert the delete holdings modal is not shown
