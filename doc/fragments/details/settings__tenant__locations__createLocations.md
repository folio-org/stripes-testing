# `cypress/support/fragments/settings/tenant/locations/createLocations.js`

Fragment for Settings > Tenant > Locations > Create locations: verifyNewFormIsOpen, fillFolioName, fillCode, fillDiscoveryDisplayName...

Functions:
- `verifyNewFormIsOpen({ institution, campus, library })`
- `fillFolioName(name)`
- `fillCode(code)`
- `fillDiscoveryDisplayName(name)`
- `selectRemoteStorage(value = 'RS1')`
- `verifyFormRemoteStorageValue(value)`
- `selectServicePoint(value = 'Online')`
- `clickAddLocationDetail()`
- `fillLocationDetailName(name)`
- `fillLocationDetailValue(value)`
- `verifyLocationDetailFields(name, value)`
- `saveAndClose()`
- `saveAndCloseSuccessfully()`
- `verifyFormIsOpen()`
- `waitFormReadyToEdit({ name, code })`
- `verifyFolioNameFieldError(error)`
- `verifyCodeFieldError(error)`
- `verifyFolioNameFieldNoError()`
- `verifyCodeFieldNoError()`
- `verifySaveButtonEnabled()`
