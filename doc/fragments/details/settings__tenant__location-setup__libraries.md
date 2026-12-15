# `cypress/support/fragments/settings/tenant/location-setup/libraries.js`

Libraries location setup settings. Spreads `TenantPane` from `baseTenantPane.js` (`openLibrariesTabFromSettingsList()`, `openCampusesTabFromSettingsList()`, `checkNoActionButtons()`, `selectOptions(options)`, `selectOption(label, option)`, `checkOptionSelected(label, option)`, plus the `rootPane` it inherits), then adds its own methods.  
Own functions: `waitLoading()`, `checkResultsTableContent(records)`, `checkEmptyTableContent()`, `getDefaultLibrary({id, name, campusId})`, `getViaApi()`, `createViaApi(librariesProperties)`, `deleteViaApi(libraryId)`, `checkLocationsColumnInResultsTable(numOfLocationsRecords, columnIndex)`, `clickLocationsColumnLink(rowIndex, columnIndex)`.  
Also exports the data property `defaultUiLibraries`.
