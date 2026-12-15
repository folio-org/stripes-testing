# `cypress/support/fragments/settings/inventory/instances/modesOfIssuance.js`

Fragment for Settings > Inventory > Instances > Modes of issuance: createViaApi, deleteViaApi, verifyConsortiumModesOfIssuancesInTheList...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `verifyConsortiumModesOfIssuancesInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalModesOfIssuancesInTheList({ name, source = 'local', lastUpdated = [], actions = [] })`
- `verifyModesOfIssuancesAbsentInTheList({ name })`
- `clickTrashButtonForModesOfIssuances(name)`
- `waitLoading()`
- `verifyNewButtonActive()`
- `choose()`

Named exports (besides the default export):
- `reasonsActions`
