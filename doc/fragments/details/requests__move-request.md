# `cypress/support/fragments/requests/move-request.js`

Encapsulates the Move request flow: the "Select item" modal, the request-type confirmation modal, and the resulting request queue pane.
Functions:
- `waitLoading()` waits for the Select item modal
- `verifySelectItemModal(instanceTitle)` asserts the modal header and columns
- `chooseItem(barcode)` selects an item by barcode
- `chooseItemByRowIndex(rowIndex)` selects an item by row index
- `checkIsRequestMovedSuccessfully()` asserts the request moved callout and queue pane
- `closeRequestQueue()` closes the request queue pane
- `verifyRequestTypes(...requestTypes)` asserts the "Select request type" modal shows the given request type options
- `confirmRequestTypeModal()` confirms the "Select request type" modal if it is present
- `openQueueIfNotOpened()` opens the reorder queue via Actions if the URL isn't already on `/reorder`
