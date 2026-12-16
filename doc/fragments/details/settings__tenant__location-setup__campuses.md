# `cypress/support/fragments/settings/tenant/location-setup/campuses.js`

Campuses location setup settings. Spreads `TenantPane` from `baseTenantPane.js` (`openLibrariesTabFromSettingsList()`, `openCampusesTabFromSettingsList()`, `checkNoActionButtons()`, `selectOptions(options)`, `selectOption(label, option)`, `checkOptionSelected(label, option)`, plus the `rootPane` it inherits), then adds its own methods.  
Own functions: `waitLoading()`, `getDefaultCampuse({id, name, institutionId})`, `checkResultsTableContent(records)`, `checkEmptyTableContent()`, `getViaApi()`, `createViaApi(campusesProperties)`, `deleteViaApi(campusId)`, `checkLibrariesColumnInResultsTable(records, columnIndex)`, `clickLibrariesColumnLink(campusName, columnIndex)`.  
Also exports the data property `defaultUiCampuses`.
