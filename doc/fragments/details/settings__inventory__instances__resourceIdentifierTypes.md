# `cypress/support/fragments/settings/inventory/instances/resourceIdentifierTypes.js`

Fragment for Settings > Inventory > Instances > Resource identifier types: createViaApi, deleteViaApi...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id, { failOnStatusCode } = {})`
- `verifyConsortiumResourceIdentifierTypesInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalResourceIdentifierTypesInTheList({ name, source = 'local', lastUpdated = [], actions = [], })`
- `verifyResourceIdentifierTypesAbsentInTheList({ name })`
- `clickTrashButtonForResourceIdentifierTypes(name)`
- `waitLoading()`
- `verifyNewButtonActive()`
- `choose()`

Named exports (besides the default export):
- `reasonsActions`
