# `cypress/support/fragments/settings/inventory/instances/subjectSources.js`

Fragment for Settings > Inventory > Instances > Subject sources: createViaApi, deleteViaApi, getSubjectSourcesViaApi, waitLoading...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `getSubjectSourcesViaApi(searchParams)`
- `waitLoading()`
- `verifySubjectSourceExists(sourceName, source, user, options = {})`
- `verifySubjectSourceAbsent(name)`
- `deleteSubjectSource(name)`
- `create(value, rowIndex = 0)`
- `editSubjectSourceName(oldValue, newValue)`
- `validateButtonsState({ cancel = 'enabled', save = 'enabled' } = {})`
- `confirmDeletionOfSubjectSource(name)`
- `verifySubjectSourceCannotBeDeleted()`
- `validateNameFieldWithError(message)`

Named exports (besides the default export):
- `FOLIO_SUBJECT_SOURCES`
- `ACTION_BUTTONS`
