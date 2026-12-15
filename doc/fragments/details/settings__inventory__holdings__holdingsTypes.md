# `cypress/support/fragments/settings/inventory/holdings/holdingsTypes.js`

Fragment for Settings > Inventory > Holdings > Holdings types: createViaApi, deleteViaApi, getViaApi, waitLoading...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `getViaApi(searchParams = { limit: 1 })`
- `waitLoading()`
- `verifyConsortiumHoldingsTypeInTheList({ name, source = 'consortium', lastUpdated = [], actions = [], })`
- `verifyLocalHoldingsTypeInTheList({ name, source = 'local', actions = [] })`
- `verifyHoldingsTypesAbsentInTheList({ name })`
- `clickTrashButtonForHoldingsType(name)`

Named exports (besides the default export):
- `reasonsActions`
