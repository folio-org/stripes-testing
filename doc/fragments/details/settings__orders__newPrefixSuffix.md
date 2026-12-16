# `cypress/support/fragments/settings/orders/newPrefixSuffix.js`

Order prefixes and suffixes settings. Exported as the named export `PrefixSuffix` (not a default export), merging default-data, UI, and API helper objects.  
Functions: `defaultPrefix`, `defaultSuffix` (default-data properties), `waitLoadingPrefixes()`, `waitLoadingSuffixes()`, `createNewPrefix(name, desc)`, `createNewSuffix(name, desc)`, `checkPrefixExists(name)`, `checkSuffixExists(name)`, `editPrefix(oldName, newName, newDesc)`, `editSuffix(oldName, newName, newDesc)`, `deletePrefix(name)`, `deleteSuffix(name)`, `checkCannotDeletePrefixModal()`, `checkCannotDeleteSuffixModal()`, `closeCannotDeletePrefixModal()`, `closeCannotDeleteSuffixModal()`, `checkDeletePrefixConfirmationModal(name)`, `checkDeleteSuffixConfirmationModal(name)`, `confirmDeletePrefix()`, `confirmDeleteSuffix()`, `checkPrefixNotExists(name)`, `checkSuffixNotExists(name)`, `getPrefixesViaApi()`, `deletePrefixViaApi(id)`, `deletePrefixByNameViaApi(name)`, `getSuffixesViaApi()`, `deleteSuffixViaApi(id)`, `deleteSuffixByNameViaApi(name)`
- `fillName(name)` fill the name field
- `clickCancelButton()` click Cancel
