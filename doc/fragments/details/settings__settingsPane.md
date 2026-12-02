# `cypress/support/fragments/settings/settingsPane.js`

Fragment for Settings > Settings pane: waitLoading, waitSettingsPaneLoading, checkSettingsNavPaneFocused, checkAppSettingsNavPaneFocused...

Functions:
- `waitLoading(header = 'Settings')`
- `waitSettingsPaneLoading()`
- `checkSettingsNavPaneFocused()`
- `checkAppSettingsNavPaneFocused()`
- `clickAddNewBtn()`
- `clickSaveBtn({ rowIndex = 2 } = {})`
- `clickCancelBtn({ rowIndex } = {})`
- `clickEditBtn({ rowIndex } = {})`
- `clickDeleteBtn({ rowIndex, record } = {})`
- `checkValidatorError({ placeholder, error })`
- `checkEmptyTableContent(messages)`
- `checkResultsTableColumns(columns = [], rootNode = paneContent)`
- `checkResultsTableContent(records = [], columnIndex = 0)`
- `checkAddNewBtnAbsent()`
- `checkTableRow({ record, cells = [], actions, actionsColumn = 'Actions' })`
- `checkColumnAbsent(content)`
- `checkColumnExists(content)`
- `editViaUi(record)`
- `deleteViaUi({ record, modalHeader } = {})`
- `getViaApi({ path, searchParams } = {})`
- `createViaApi({ path, body, searchParams })`
- `deleteViaApi({ path, searchParams })`
- `checkRecordIsAbsent(record)`
- `checkOptionInSecondPaneExists(optionName, isExisting = true)`
- `selectSettingsTab(settingsTab)`
- `verifyChooseSettingsIsDisplayed()`
- `checkTabPresentInSecondPane(secondPaneName, tabName, isPresent = true)`
- `checkPaneIsOpened(paneName, subheader)`
- `verifyTabsCountInSection(sectionName, expectedCount)`
- `verifyMyProfileIconInSettings()`
- `verifyNotesIconInSettings()`
- `selectNotesSettings()`

Named exports (besides the default export):
- `startRowIndex`
- `rootPane`
- `paneContent`
- `addButton`
- `table`
- `notesNavItem`
