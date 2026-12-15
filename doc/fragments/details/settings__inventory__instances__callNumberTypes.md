# `cypress/support/fragments/settings/inventory/instances/callNumberTypes.js`

Fragment for Settings > Inventory > Instances > Call number types: getTargetRowByName, openCallNumberBrowse, clickEditButtonForItem...

Functions:
- `getTargetRowByName(callNumberName)`
- `openCallNumberBrowse()`
- `clickEditButtonForItem(optionName)`
- `clickSaveButtonForItem(optionName)`
- `clickNewButton()`
- `fillNameInputField(name, optionName = null)`
- `clickDeleteButtonForItem(optionName)`
- `clickDeleteButtonInModal()`
- `validateCallNumberTypesPaneOpened()`
- `validateSaveButtonIsDisabledForItem(optionName)`
- `validateSystemCallNumberTypes()`
- `checkEmptyRowAdded()`
- `validateItemView(name, source = 'local', isEditable = true, isDeletable = true, lastUpdated = null)`
- `validateItemEdit(name, source = 'local', saveButtonActive = false, cancelButtonActive = true, lastUpdated = null)`
- `validateDeleteModal(isShown = true)`
- `checkItemShown(name, isShown = true)`
- `getCallNumberTypesViaAPI()`
- `createCallNumberTypeViaApi({ id, name, source })`
- `deleteLocalCallNumberTypeViaApi(id, { ignoreErrors = true } = {})`
- `deleteCallNumberTypesLike(name)`

Named exports (besides the default export):
- `CALL_NUMBER_TYPES_DEFAULT`
- `CallNumberTypes`
