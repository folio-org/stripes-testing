# `cypress/support/fragments/settings/inventory/instances/subjectTypes.js`

Fragment for Settings > Inventory > Instances > Subject types: createViaApi, deleteViaApi, getSubjectTypesViaApi, waitLoading...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `getSubjectTypesViaApi(searchParams)`
- `waitLoading()`
- `verifySubjectTypeAbsent(name)`
- `verifySubjectTypeExists({ name, source, user, actions = [] })`
- `createSubjectType(value, rowIndex = 0)`
- `deleteSubjectType(name)`
- `editSubjectTypeName(oldValue, newValue)`
- `confirmDeletionOfSubjectType(name)`
- `verifySubjectTypeCannotBeDeleted()`
- `validateNameFieldWithError(message)`

Named exports (besides the default export):
- `ACTION_BUTTONS`
- `FOLIO_SUBJECT_TYPES`
