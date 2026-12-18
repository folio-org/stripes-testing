# `cypress/support/fragments/settings/tenant/location-setup/institutions.js`

Institutions location setup settings. Spreads `TenantPane` from `baseTenantPane.js` (`openLibrariesTabFromSettingsList()`, `openCampusesTabFromSettingsList()`, `checkNoActionButtons()`, `selectOptions(options)`, `selectOption(label, option)`, `checkOptionSelected(label, option)`, plus the `rootPane` it inherits), then adds its own methods.  
Own functions: `waitLoading()`, `getDefaultInstitution`, `checkResultsTableContent(records)`, `clickOnCampusesHyperlink(institution)`, `getViaApi()`, `createViaApi(institutionsProperties)`, `deleteViaApi(institutionId)`, `getInstitutionByIdViaApi(id)`.  
Also exports the data property `defaultUiInstitutions`.
