# `cypress/support/fragments/settings/inventory/instances/instanceStatusTypes/instanceStatusTypes.js`

Fragment for Settings > Inventory > Instances > Instance status types > Instance status types: getViaApi, deleteViaApi, waitLoading...

Functions:
- `getViaApi(searchParams)`
- `deleteViaApi(id)`
- `waitLoading()`
- `verifyListOfStatusTypesIsIdenticalToListInInstance(statusesFromInstance)`
- `verifyConsortiumInstanceStatusTypesInTheList({ name, code, source = 'consortium', lastUpdated = [], actions = [], })`
- `verifyLocalInstanceStatusTypesInTheList({ name, source = 'local', actions = [] })`
- `verifyInstanceStatusTypesAbsentInTheList({ name })`
- `clickTrashButtonForInstanceStatusTypes(name)`
- `verifyNewButtonActive()`
- `choose()`
- `createViaApi(body)`

Named exports (besides the default export):
- `reasonsActions`
