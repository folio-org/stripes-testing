# `cypress/support/fragments/settings/inventory/instances/formats.js`

Fragment for Settings > Inventory > Instances > Formats: createViaApi, deleteViaApi, getViaApi, waitLoading, verifyConsortiumFormatsInTheList...

Functions:
- `createViaApi(body)`
- `deleteViaApi(id)`
- `getViaApi(searchParams = { limit: 1 })`
- `waitLoading()`
- `verifyConsortiumFormatsInTheList({ name, source = 'consortium', actions = [] })`
- `verifyLocalFormatsInTheList({ name, source = 'local', actions = [] })`
- `verifyFormatsAbsentInTheList({ name })`
- `clickTrashButtonForFormats(name)`
- `verifyNewButtonActive()`
- `choose()`
- `verifyFormatShown({ name, code, source, actions = [] })`

Named exports (besides the default export):
- `reasonsActions`
