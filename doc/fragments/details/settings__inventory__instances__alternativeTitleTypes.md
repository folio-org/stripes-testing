# `cypress/support/fragments/settings/inventory/instances/alternativeTitleTypes.js`

Fragment for Settings > Inventory > Instances > Alternative title types: createViaApi, deleteViaApi...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `verifyConsortiumAlternativeTitleTypesInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalAlternativeTitleTypesInTheList({ name, source = 'local', actions = [] })`
- `verifyAlternativeTitleTypesAbsentInTheList({ name })`
- `clickTrashButtonForAlternativeTitleTypes(name)`
- `verifyNewButtonActive()`
- `choose()`
- `getViaApi(searchParams)`
- `waitLoading()`
- `verifyAlternativeTitleTypeShown({ name, source, actions = [] })`

Named exports (besides the default export):
- `reasonsActions`
