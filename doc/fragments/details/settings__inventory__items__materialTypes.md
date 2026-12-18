# `cypress/support/fragments/settings/inventory/items/materialTypes.js`

Material types (items context) create, delete, verify consortium/local types.  
Functions: `waitLoading()`, `createMaterialTypesViaApi(body)`, `deleteMaterialTypesViaApi(noteTypeId)`, `verifyConsortiumMaterialTypesInTheList({name, source, actions})`, `verifyLocalMaterialTypesInTheList({name, source, actions})`, `verifyMaterialTypesAbsentInTheList({name})`, `clickTrashButtonForMaterialTypes(name)`  
Also exports `reasonsActions` (named export: `{ edit: 'edit', trash: 'trash' }`).
