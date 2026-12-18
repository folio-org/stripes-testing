# `cypress/support/fragments/linked-data/editHubPage.js`

Edit-hub page for creating/updating a Linked Data hub record. Also re-exports `EDIT_RESOURCE_HEADINGS` from the Linked Data constants module.
Functions:
- `waitLoading()`
- `verifyButtons(saveActive=false)`
- `deleteViaAPI(hubId)`
- `verifyCreatorOfHub(creator)`
- `verifyTitleInformation({ type1, varTitle, varPartNumber, varPartName, varOtherTitle, varDate, varType, varNote, type2, prefTitle, partNumber, partName, otherTitle })`
- `verifyTitleSectionByIndex(index, { type, title })`
- `verifyAllTitleSections(sections)`
- `verifyLanguageCode(language)`
- `updatePreferredTitle(updatedTitle)`
- `saveAndClose()`
- `saveAndKeepEditing()`
- `clickCancel()`
