# `cypress/support/fragments/settings/inventory/instances/natureOfContent.js`

Fragment for Settings > Inventory > Instances > Nature of content: getViaApi, getFirstViaApi, createViaApi, deleteViaApi...

Functions:
- `getViaApi(searchParams)`
- `getFirstViaApi()`
- `createViaApi(body)`
- `deleteViaApi(id, ignoreErrors = true)`
- `verifyConsortiumNatureOfContentInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalNatureOfContentInTheList({ name, source = 'local', lastUpdated = [], actions = [] })`
- `verifyNatureOfContentAbsentInTheList({ name })`
- `clickTrashButtonForNatureOfContent(name)`
- `waitLoading()`
- `verifyNewButtonActive()`
- `choose()`

Named exports (besides the default export):
- `reasonsActions`
