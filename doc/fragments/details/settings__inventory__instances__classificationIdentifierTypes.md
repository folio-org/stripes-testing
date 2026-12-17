# `cypress/support/fragments/settings/inventory/instances/classificationIdentifierTypes.js`

Fragment for Settings > Inventory > Instances > Classification identifier types: verifyConsortiumClassificationIdentifierTypesInTheList...

Functions:
- `verifyConsortiumClassificationIdentifierTypesInTheList({ name, source = 'consortium', actions = [], })`
- `verifyLocalClassificationIdentifierTypesInTheList({ name, source = 'local', lastUpdated = [], actions = [], })`
- `verifyClassificationIdentifierTypesAbsentInTheList({ name })`
- `createClassificationIdentifierType(name)`
- `clickTrashButtonForClassificationIdentifierTypes(name)`
- `waitLoading()`
- `verifyNewButtonActive()`
- `choose()`
- `getIdByName(typeName)`

Named exports (besides the default export):
- `identifierTypesSectionName`
- `reasonsActions`
