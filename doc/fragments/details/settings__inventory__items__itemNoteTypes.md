# `cypress/support/fragments/settings/inventory/items/itemNoteTypes.js`

Fragment for Settings > Inventory > Items > Item note types: createItemNoteTypeViaApi, deleteItemNoteTypeViaApi...

Functions:
- `createItemNoteTypeViaApi(typeName)`
- `deleteItemNoteTypeViaApi(noteTypeId)`
- `verifyConsortiumItemNoteTypesInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalItemNoteTypesInTheList({ name, source = 'local', lastUpdated = [], actions = [] })`
- `verifyItemNoteTypesAbsentInTheList({ name })`
- `clickTrashButtonForItemNoteTypes(name)`
- `waitLoading()`

Named exports (besides the default export):
- `reasonsActions`
