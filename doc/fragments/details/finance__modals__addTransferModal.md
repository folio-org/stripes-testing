# `cypress/support/fragments/finance/modals/addTransferModal.js`

Fragment for the Transfer/Allocation modal (used from budget and fund detail panes), providing field-filling, swap button, confirmation, error assertions, and tag management.

**Exported functions:**
- `verifyModalView({ header })`
- `fillTransferDetails({ fromFund, toFund, amount, tag, description })`
- `fillNegativeAmount(value)`
- `selectDropDownValue(label, option)`
- `closeModal()`
- `clickConfirmButton({ transferCreated, amountAllocated, confirmNegative, expectError })`
- `expectError(message)`
- `expectErrorPresent(message)`
- `clickSwapButton()`
- `verifyButtonExists(buttonSelector)`
- `verifySwapButtonExists()`
- `verifySelectionFieldValue(name, expectedValue)`
- `verifyFromFieldValue(expectedValue)`
- `verifyToFieldValue(expectedValue)`
- `leaveFromAndToFields()`
- `verifyFromAndToFieldsError(message)`
- `verifyAmountFieldValue(expectedValue)`
- `verifyDescriptionFieldValue(expectedValue)`
- `verifyConfirmButtonDisabled(isDisabled)`
- `verifyCancelButtonDisabled(isDisabled)`
- `addNewTag(tagName)`
- `verifyTagsDisplayed(...tagNames)`
- `clearSelectionField(fieldName)`
- `selectBlankOptionInToField()`
