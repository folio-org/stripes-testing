# `cypress/support/fragments/settings/tenant/general/preferredPlugins.js`

Fragment for Settings > Tenant > General > Preferred plugins: waitLoading, verifyPaneContent, verifyReadOnlyPaneContent...

Functions:
- `waitLoading()`
- `verifyPaneContent()`
- `verifyReadOnlyPaneContent()`
- `verifyPluginSelectExists(pluginType)`
- `verifyPluginLabelHasLockIcon(pluginType)`
- `verifyPluginSelectIsReadOnly(pluginType)`
- `selectPluginVersion(pluginType, optionName)`
- `resetPluginToDefaultViaApi(pluginType)`
- `verifySelectedPluginVersion(pluginType, optionName)`
- `verifySaveButtonEnabled(enabled = true)`
- `clickSaveButton()`

Named exports (besides the default export):
- `PLUGIN_TYPES`
