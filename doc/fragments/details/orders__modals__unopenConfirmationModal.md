# `cypress/support/fragments/orders/modals/unopenConfirmationModal.js`

Encapsulates the Unopen purchase order confirmation modal.
Functions:
- `confirm({submit, keepHoldings})` confirms unopen with holdings option
- `verifyModalView({orderNumber, checkinItems, hasRelations})` asserts modal content
- `closeModal()` dismisses the modal

Named exports (besides the default export):
- `DEFAULT_MODAL_MESSAGE` = 'Are you sure you want to unopen the order?'
