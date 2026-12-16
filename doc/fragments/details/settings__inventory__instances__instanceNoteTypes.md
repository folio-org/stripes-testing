# `cypress/support/fragments/settings/inventory/instances/instanceNoteTypes.js`

Fragment for Settings > Inventory > Instances > Instance note types: createViaApi, deleteViaApi, verifyConsortiumInstanceNoteTypesInTheList...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `verifyConsortiumInstanceNoteTypesInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalInstanceNoteTypesInTheList({ name, source = 'local', lastUpdated = [], actions = [], })`
- `verifyFolioInstanceNoteTypesInTheList({ name })`
- `verifyInstanceNoteTypesAbsentInTheList({ name })`
- `clickTrashButtonForInstanceNoteTypes(name)`
- `editInstanceNoteTypeName(oldName, newName)`
- `verifyInstanceNoteTypeUpdatedCallout(name)`
- `waitLoading()`
- `verifyNewButtonActive()`
- `choose()`

Named exports (besides the default export):
- `reasonsActions`
