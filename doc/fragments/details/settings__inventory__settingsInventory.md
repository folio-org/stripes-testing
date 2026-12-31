# `cypress/support/fragments/settings/inventory/settingsInventory.js`

Fragment for Settings > Inventory > Settings inventory: waitLoading, selectSettingsTab, goToSettingsInventory...

Functions:
- `waitLoading()`
- `selectSettingsTab(settingsTab)`
- `goToSettingsInventory()`
- `goToSettingsInventoryNoInteractors()`
- `selectz3950ProfilesNoInteractors()`
- `validateSettingsTab({ name, isPresent })`
- `verifyGroupOptions(groupName, options)`
- `verifyTabIsBelowTab(tabName, upperTabName)` — the tab is directly below the upper tab in the Inventory settings navigation
- `checkInventoryNavPaneFocused()`

Named exports (besides the default export):
- `INVENTORY_SETTINGS_TABS`
