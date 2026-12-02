# `cypress/support/fragments/settings/inventory/holdings/holdingsNoteTypes.js`

Holdings note types settings create, delete, verify consortium/local types.  
Also exports `reasonsActions` (named export: `{edit: 'edit', trash: 'trash'}`).  
Functions: `waitLoading()`, `createViaApi(body)`, `deleteViaApi(id)`, `verifyConsortiumHoldingsNoteTypesInTheList({name, source='consortium', actions=[]})`, `verifyLocalHoldingsNoteTypesInTheList({name, source='local', lastUpdated=[], actions=[]})`, `verifyHoldingsNoteTypesAbsentInTheList({name})`, `clickTrashButtonForHoldingsNoteTypes(name)`
