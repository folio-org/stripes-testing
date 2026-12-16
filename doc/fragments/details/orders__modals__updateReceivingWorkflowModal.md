# `cypress/support/fragments/orders/modals/updateReceivingWorkflowModal.js`

Encapsulates the Update receiving workflow confirmation modal.
Functions:
- `verifyModalView({message})` asserts modal header and message content
- `clickCancelButton()` dismisses without updating
- `clickConfirmButton()` confirms the workflow change

Named exports (besides the default export):
- `UPDATE_RECEIVING_WORKFLOW_MESSAGE` = confirmation text for changing the receiving workflow to "Independent order and receipt quantity" ("... This change cannot be undone unless the order is unopened. Are you sure you want to continue?"); default message of `verifyModalView`
