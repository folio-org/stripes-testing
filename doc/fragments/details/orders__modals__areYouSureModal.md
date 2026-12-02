# `cypress/support/fragments/orders/modals/areYouSureModal.js`

Encapsulates the "Are you sure?" unsaved-changes guard modal.
Functions:
- `verifyAreYouSureForm(isOpen)` asserts the modal is open or closed
- `clickCloseWithoutSavingButton()` discards changes
- `clickKeepEditingButton()` returns to editing
- `dismissIfOpen()` dismisses the modal if it is currently open
