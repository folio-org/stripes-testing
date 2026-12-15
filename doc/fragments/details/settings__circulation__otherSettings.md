# `cypress/support/fragments/settings/circulation/otherSettings.js`

Circulation "Other settings" (checkout timeouts, patron IDs, custom fields).  
Functions: `waitLoading()`, `openTabCirculationOtherSettings()`, `verifyUserCustomFieldsCheckboxIsSelected(selected)`, `selectUserCustomFieldsCheckbox(select)`, `verifyCheckboxIsChecked(checkBoxId, alias)`, `saveOtherSettings()`, `selectPatronIdsForCheckoutScanning(optionsNames, checkoutTimeoutDuration)`, `enablePrefPatronIdentifierIfNeeded(identifier, setFlag)`, `disablePrefPatronIdentifierIfNeeded(identifier, shouldRemove)`, `verifyOtherSettingsContainsParams(params)`, `getOtherSettingsViaApi()`, `deleteOtherSettingsViaApi(id)`, `restoreOtherSettingsViaApi(settings)`, `setOtherSettingsViaApi(params)`
- `selectCustomFieldPatronIdentifier(fieldName)` choose a custom field in the patron identifier multiselect
