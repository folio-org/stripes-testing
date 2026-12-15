# `cypress/support/fragments/settings/inventory/holdings/holdingsSources.js`

Holdings sources settings create, delete, verify consortium/local sources.  
Also exports `reasonsActions` (named export: `{edit: 'edit', trash: 'trash'}`).  
Functions: `getHoldingsSourcesViaApi(searchParams)`, `createViaApi(body)`, `deleteViaApi(id)`, `waitLoading()`, `open()`, `verifyConsortiumHoldingsSourcesInTheList({name, source='consortium', lastUpdated=[], actions=[]})`, `verifyLocalHoldingsSourcesInTheList({name, source='', actions=[]})`, `verifyHoldingsSourcesAbsentInTheList({name})`, `clickTrashButtonForHoldingsSources(name)`
