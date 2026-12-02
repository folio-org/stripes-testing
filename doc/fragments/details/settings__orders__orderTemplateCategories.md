# `cypress/support/fragments/settings/orders/orderTemplateCategories.js`

Fragment for Settings > Orders > Order template categories: getDefaultOrderTemplateCategory, createOrderTemplateCategoryViaApi...

Functions:
- `getDefaultOrderTemplateCategory()`
- `createOrderTemplateCategoryViaApi(orderTemplateCategory)`
- `deleteOrderTemplateCategoryViaApi(id)`
- `waitLoading()`
- `startNewCategory()`
- `fillCategoryName(name)`
- `triggerEmptyValidation()`
- `clearNameField()`
- `saveCategory(name)`
- `editCategory(oldName, newName)`
- `cancelEdit(name, interimValue)`
- `attemptDuplicateCategory(existingName)`
- `verifyNameFieldValidation(errorMessage)`
- `verifyEditMode(isSaveActive = true)`
- `selectActionInUnsavedModal(action)`
- `deleteCategory(name, action = 'Delete')`
- `attemptDeleteInUseCategory(name)`
