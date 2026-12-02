# `cypress/support/fragments/users/usersSearchPane.js`

Users search pane: search box/index selection, status and tag filters, and row-level navigation into a user record. (The previous version of this doc also listed `verifyNoCriteria()`, which does not exist on the real export; removed below, and missing methods added.)

Functions: `waitLoading()`, `searchByStatus(status)`, `searchByKeywords(keywords)`, `verifyKeywordSearchOptionSelected()`, `searchByUsername(username)`, `searchByLastName(lastName)`, `searchByBarcode(barcode)`, `selectUserFromList(userName)`, `openUser(userName)`, `verifyUserIsAbsentInSearchResults(userName)`, `openUserCard(userName)`, `openLostItemsRequiringActualCostPane()`, `openPatronPreRegistrationRecords()`, `verifyLostItemsRequiringActualCostOptionNotDisplayed()`, `chooseTagOption(tagName)`, `unselectTagOption()`, `selectActiveUsersStatusFilter()`, `unselectActiveUsersStatusFilter()`, `clearSearchField()`, `resetAllFilters()`, `clickOnUserRowContaining(text)`, `closeUserDetailsPane()`.
- `pressKeyOnFocusedPaneButton(key)` press a real key on the focused element
- `pressTab()` press Tab
- `tabToCollapseSearchPaneButton()` focus the Search and filter pane header and Tab to the Collapse button
- `verifyCollapseSearchPaneButtonFocused()` assert the Collapse search pane button is focused
- `verifyExpandSearchPaneButtonFocused()` assert the Expand search pane button is focused
- `verifyResultsPaneActionsButtonFocused()` assert the results pane Actions button is focused
- `verifySearchPaneCollapsed()` assert the search pane is absent and the Expand button exists
- `verifySearchPaneExpanded()` assert the Search and filter pane and its Collapse button exist
