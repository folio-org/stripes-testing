# `cypress/support/fragments/linked-data/manageProfileSettings.js`

Settings page for managing Linked Data field-profile configurations. Also exports `PROFILE_COMPONENT_IDS`, a dictionary of component `data-testid` values used with the methods below.
Functions:
- `waitLoading()`
- `open()`
- `close()`
- `selectProfile(profileName)`
- `checkDefaultCheckboxChecked()`
- `checkDefaultCheckboxNotChecked()`
- `setAsDefault(profileName)`
- `verifyCustomRadioSelected()`
- `verifyProfileDefaultRadioSelected()`
- `moveComponentToUnused(componentTestId)`
- `verifyComponentInUnused(componentTestId)`
- `verifyComponentInSelected(componentTestId)`
- `verifyUnusedComponentsCount(count)`
- `verifySelectedComponentsCount(count)`
- `reorderComponentToFirstPosition(componentTestId)`
- `verifyComponentAtPosition(componentTestId, componentTitle, position)`
- `saveAndKeepEditing()`
- `saveAndClose()`
- `clickSaveOnModal()`
- `clickContinueWithoutSavingOnModal()`
- `verifyProfileComponentsDeselectedModalVisible()`
- `verifyProfileComponentsDeselectedModalNotVisible()`
- `verifyUnsavedChangesModalVisible()`
