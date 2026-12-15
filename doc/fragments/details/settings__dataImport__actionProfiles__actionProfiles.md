# `cypress/support/fragments/settings/dataImport/actionProfiles/actionProfiles.js`

Action profiles list search, create, delete via API and UI. The default export spreads `...ResultsPane` (`../resultsPane.js`), so it also carries that pane's own methods not overridden here: `expandActionsDropdown()`, `searchByName(name)`, `checkResultsPaneIsEmpty({isEmpty})` (its `waitLoading()` and `clearSearchField()` are overridden below).  
Own functions: `openNewActionProfileForm`, `close`, `search`, `createNewActionProfile()`, `getActionProfilesViaApi(searchParams)`, `createActionProfileViaApi(actionProfile, failOnStatusCode)`, `deleteActionProfileViaApi(profileId, ignoreErrors)`, `deleteActionProfileByNameViaApi(profileName, {ignoreErrors})`, `clearSearchField()`, `waitLoading()`, `create(actionProfile, mappingProfileName)`, `selectActionProfileFromList(profileName)`, `checkActionProfilePresented(profileName)`, `verifyActionProfileOpened()`, `checkCalloutMessage(message)`, `createWithoutLinkedMappingProfile(actionProfile)`, `checkListOfExistingProfilesIsDisplayed()`, `verifyActionMenuAbsent()`, `verifyActionProfileAbsent()`, `verifySearchFieldIsEmpty()`, `verifySearchResult(profileName)`, `verifyProfileAbsentFromList(profileName)`, `verifyProfilesIsSortedInAlphabeticalOrder()`
- `verifyNoCheckboxesInList()` assert the profiles list has no checkboxes
- `verifyActionsMenuOptions()` open Actions and assert only the New action profile option is present
Functions:
- checkActionProfilePresented(profileName)
- checkCalloutMessage(message)
- checkListOfExistingProfilesIsDisplayed()
- clearSearchField()
- create(actionProfile, mappingProfileName)
- createActionProfileViaApi(actionProfile, failOnStatusCode)
- createNewActionProfile()
- createWithoutLinkedMappingProfile(actionProfile)
- deleteActionProfileByNameViaApi(profileName, {...})
- deleteActionProfileViaApi(profileId, ignoreErrors)
- getActionProfilesViaApi(searchParams)
- selectActionProfileFromList(profileName)
- verifyActionMenuAbsent()
- verifyActionProfileAbsent()
- verifyActionProfileOpened()
- verifyProfileAbsentFromList(profileName)
- verifySearchFieldIsEmpty()
- verifySearchResult(profileName)
- waitLoading()
