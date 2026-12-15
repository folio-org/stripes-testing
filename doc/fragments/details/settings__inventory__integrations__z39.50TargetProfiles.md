# `cypress/support/fragments/settings/inventory/integrations/z39.50TargetProfiles.js`

Fragment for Settings > Inventory > Integrations > Z39.50 target profiles: changeOclcWorldCatToDefaultViaApi, changeOclcWorldCatValueViaApi...

Functions:
- `changeOclcWorldCatToDefaultViaApi()`
- `changeOclcWorldCatValueViaApi(value = validOclcAuthentication, locEnabled = true)`
- `openTargetProfile(id = defaultCopyCatProfileId)`
- `editOclcWorldCat(auth, profileName)`
- `checkIsOclcWorldCatIsChanged(auth)`
- `verifyTargetProfilesListDisplayed()`
- `verifyTargetProfileForm()`
- `verifyCreateInstanceJobProfileList(name)`
- `verifyUpdateInstanceJobProfileList(name)`
- `verifyTargetProfileIsCreated(name)`
- `verifyTargetProfileIsUpdated(name, newName)`
- `verifyNewButtonState()`
- `verifyEditButtonState(paneName)`
- `getTargetProfileIdViaApi(searchParams)`
- `createNewZ3950TargetProfileViaApi(name, createJobProfileIds = [], updateJobProfileIds = [])`
- `deleteTargetProfileViaApi(id)`
- `getAllTargetProfiles()`
- `verifyTargetProfilesListDisplayedNoIntearctors()`

Named exports (besides the default export):
- `oclcAuthorizationCreds`
