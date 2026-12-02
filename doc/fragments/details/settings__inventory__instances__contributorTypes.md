# `cypress/support/fragments/settings/inventory/instances/contributorTypes.js`

Fragment for Settings > Inventory > Instances > Contributor types: createViaApi, deleteViaApi, getViaApi, waitLoading...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `getViaApi(searchParams)`
- `waitLoading()`
- `verifyConsortiumContributorTypesInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalContributorTypesInTheList({ name, source = 'local', actions = [] })`
- `verifyContributorTypeShown({ name, code, source, lastUpdated = [], actions = [] })`
- `verifyContributorTypesAbsentInTheList({ name })`
- `createContributorType({ name, code })`
- `verifyContributorTypeDeletedCallout(name)`
- `clickTrashButtonForContributorTypes(name)`
- `verifyNewButtonActive()`
- `choose()`

Named exports (besides the default export):
- `reasonsActions`
