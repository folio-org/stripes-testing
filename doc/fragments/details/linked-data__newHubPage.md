# `cypress/support/fragments/linked-data/newHubPage.js`

New-hub creation page in the Linked Data editor: creator-authority assignment, preferred/variant title fields, language, and save actions.
Functions:
- `verifyActiveSaveButtons(isActive)`
- `waitLoading()`
- `handleProfileModalIfPresent()`
- `saveAndKeepEditing()`
- `saveAndClose()`
- `assignAuthority(name)`
- `fillPreferredTitle(title, partNum, partName, otherTitle)`
- `clickDuplicateTitleButton()`
- `selectVariantTitleType()`
- `fillVariantTitle(title, partNum, partName, otherTitle, date, type, note)`
- `fillLanguage(language)`
