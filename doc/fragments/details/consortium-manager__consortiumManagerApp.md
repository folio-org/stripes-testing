# `cypress/support/fragments/consortium-manager/consortiumManagerApp.js`

Encapsulates the Consortium Manager main app page (settings navigation, member selection, management pane, status callouts).

Named exports: `SHARED_SETTING_LIBRARIES = 'All'`; `messages = { created, updated, deleted, noPermission, pleaseFillIn, codeRequired, notUnique }`; `settingsItems = { authorizationPolicies, authorizationRoles, circulation, dataExport, dataImport, inventory, users }`.

Default export:
- `waitLoading()` wait for the app to load
- `verifySettingPaneIsDisplayed()` / `verifyChooseSettingsIsDisplayed()` verify initial settings pane state
- `verifyMembersSelected(count)` / `verifySelectedMember(member)` verify member selection count/value
- `verifySelectMembersButton(isEnabled=true)` / `verifyButtonsState(isEnabled=true)` verify button enabled states
- `verifyPaneIncludesSettings(settingsList)` verify the settings list pane includes given items
- `verifySelectedSettingIsDisplayed(settingName)` verify the currently selected setting
- `chooseSettingsItem(settingName)` select a settings item
- `verifySettingsItemIsSelected(settingName)` verify a settings item is marked selected
- `verifyStatusOfConsortiumManager(members)` verify member tenant statuses
- `clickSelectMembers()` open the member-selection control
- `chooseSecondMenuItem(item)` navigate to a second-level settings menu item
- `openListInSettings(settingsListName)` / `openListInOpenedPane(settingsListName, nameOfThirdPane)` open a CV list from settings
- `collapseAll(nameOfThirdPane)` / `expandAll(nameOfThirdPane)` collapse/expand all sections in a pane
- `closeThirdPane(nameOfThirdPane)` close the third pane
- `clickActionsInPermissionSets()` open the actions menu in permission sets
- `verifyListIsEmpty()` verify an empty list state
- `checkMessage(message, calloutType=calloutTypes.success)` verify a callout message and type
- `verifyManagementPane()` verify the management pane is displayed
- `toggleManagementPane(expand=false)` / `clickManagementPaneToggleButton()` expand/collapse the management pane
- `verifyManagementPaneCollapsed()` / `verifyManagementPaneExpanded()` verify management pane state
- `verifyManagementPaneToggleButtonFocused()` verify toggle button focus
- `verifyTenantsInDropdown(memberNamesArray)` verify tenant options in a dropdown
- `selectTenantFromDropdown(memberName)` select a tenant from a dropdown
- `checkOptionInOpenedPane(paneName, optionName, isShown=true)` verify an option's presence in an opened pane
