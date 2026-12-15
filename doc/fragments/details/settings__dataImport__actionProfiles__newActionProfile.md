# `cypress/support/fragments/settings/dataImport/actionProfiles/newActionProfile.js`

Fragment for Settings > Data import > Action profiles > New action profile: fill, fillName, chooseRecordType, chooseAction...

Functions:
- `fill(specialActionProfile = defaultActionProfile)`
- `fillName(profileName = defaultActionProfile.name)`
- `chooseRecordType(profileRecordType = defaultActionProfile.typeValue)`
- `chooseAction(profileAction = action)`
- `verifyActionOptions(options)`
- `verifyActionOptionSelected(option)`
- `saveProfile()`
- `linkMappingProfile(specialMappingProfileName)`
- `createActionProfileViaApi(profile, mappingProfileId)`
- `verifyPreviouslyCreatedDataIsDisplayed(profile)`
- `verifyPreviouslyPopulatedDataIsDisplayed(profile)`
- `verifyCalloutMessage(message)`
- `verifyNewActionProfileExists()`
- `verifyFOLIORecordTypeOptionExists(type)`
- `verifyFolioRecordTypeOptions(options)`
- `verifyFolioRecordTypeOptionsDoesNotContainText(text)`
- `verifySelectedFolioRecordType(option)`
- `clickClose()`
- `closeProfileWithoutSaving()`
