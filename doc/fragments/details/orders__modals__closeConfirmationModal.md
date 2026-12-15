# `cypress/support/fragments/orders/modals/closeConfirmationModal.js`

Encapsulates the Close purchase order confirmation modal.
Functions:
- `verifyModalView({orderNumber})` asserts modal header and order number
- `fillNotes(notes)` fills the closure reason notes
- `clickCancelButton()` dismisses without closing
- `clickSubmitButton(isSuccess)` confirms closing the order
