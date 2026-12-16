# `cypress/support/fragments/settings/inventory/instances/callNumberBrowse.js`

Fragment for Settings > Inventory > Instances > Call number browse: getTargetRowByName, validateCallNumberBrowsePaneOpened...

Functions:
- `getTargetRowByName(callNumberBrowseName)`
- `validateCallNumberBrowsePaneOpened()`
- `validateSaveButtonStatusForItem({ itemName, isEnabled })`
- `validateCancelButtonStatusForItem({ itemName, isEnabled })`
- `validateEditButtonForItemExists(itemName)`
- `validateOptionSelectedInCallNumberTypesDropdown(itemName, option)`
- `validateCallNumberTypesDropdownExpanded(itemName)`
- `validateCallNumberUpdateMessageSuccess(itemName)`
- `validateCallNumberBrowseRowInTable(itemName, callNumberTypes, isTypePresent = true)`
- `validateAvailableCallNumberTypeOption(optionName, isPresent = true)`
- `checkTableHeaders()`
- `checkInfoIconExists()`
- `checkPopoverMessage()`
- `validateCallNumberBrowseTable(isEditable = true)`
- `openCallNumberBrowse()`
- `clickEditButtonForItem(optionName)`
- `clickSaveButtonForItem(optionName)`
- `expandCallNumberTypeDropdownOption(optionName)`
- `clearAllSelectedCallNumberTypes(itemName)`
- `selectCallNumberTypeDropdownOption(optionName)`
- `setCallNumberTypeOptions(itemName, optionNames)`
- `clickCancelButtonForItem(optionName)`
- `clickInfoIcon()`
- `updateCallNumberBrowse({ callNumberBrowseId, callNumberTypes, shelvingAlgorithm })`
- `getCallNumberBrowseConfigViaAPI()`
- `assignCallNumberTypesViaApi({ name, callNumberTypes })`

Named exports (besides the default export):
- `callNumbersIds`
- `CallNumberBrowseSettings`
