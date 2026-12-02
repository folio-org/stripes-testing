# `cypress/support/fragments/orders/modals/changeInstanceModal.js`

Encapsulates the Change instance/title connection modal in POL edit.
Functions:
- `waitLoading(ms)` waits for the modal
- `verifyModalView()` asserts modal content
- `selectHoldingOperation({operation, shouldConfirm})` selects how to handle related holdings
- `clickCancelButton()` dismisses the modal
- `clickSubmitButton({updated})` confirms the instance change
- `checkHowToUpdateHoldingsOptionDisabled(operation)` assert the How to update holdings option is shown as disabled
- `checkHowToUpdateHoldingsOptions(operations = holdingOperations)` assert the select contains the operations
- `checkHowToUpdateHoldingsValue(operation)` assert the selected How to update holdings value (empty if none given)
- `checkItemsTableColumns(columns = itemsTableColumns)` scroll to and assert the items table column headers
- `checkItemsTableContent(items = [])` assert items table rows by barcode and column values
- `checkItemsTableIsEmpty()` assert the "The list contains no items" message
