# `cypress/support/fragments/settings/inventory/instances/resourceTypes.js`

Fragment for Settings > Inventory > Instances > Resource types: createViaApi, deleteViaApi, getViaApi, waitLoading...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `getViaApi(searchParams = { limit: 1 })`
- `waitLoading()`
- `verifyConsortiumResourceTypesInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalResourceTypesInTheList({ name, source = 'local', actions = [] })`
- `verifyResourceTypesAbsentInTheList({ name })`
- `clickTrashButtonForResourceTypes(name)`
- `verifyNewButtonActive()`
- `choose()`
- `verifyResourceTypeShown({ name, code, source, lastUpdated = [], actions = [] })`

Named exports (besides the default export):
- `reasonsActions`
