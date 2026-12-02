# `cypress/support/fragments/orders/modals/cancelConfirmationModal.js`

Encapsulates the Cancel order line confirmation modal.
Functions:
- `verifyModalView({orderLineNumber})` asserts the modal header and message
- `clickCancelButton()` dismisses without cancelling
- `clickCancelOrderLineButton()` confirms cancellation of the order line
