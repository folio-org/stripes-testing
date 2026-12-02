# `cypress/support/fragments/reading-room/readingRoom.js`

Encapsulates the Reading Room access control page for scanning patrons and allowing/denying in-house reading room access.
Functions:
- `fillInPatronCard(userBarcode)` fills the patron barcode field
- `clickEnterButton()` submits the patron barcode entry
- `waitLoading()` waits for the Reading Room page to load
- `scanUser(userBarcode)` fills the barcode and submits it
- `clickNotAllowedButton()` clicks the "Deny access" button
- `clickAllowedButton()` clicks the "Allow access" button
- `clickCancelButton()` clicks the Cancel button
- `getReadingRoomViaApi(searchParams)` GETs `reading-room/access-log`
- `verifyUserIsScanned(userfirstName)` asserts the scanned user's details are displayed
- `verifyUserInformation(userInfo)` asserts patron information fields (preferred first name, last name, patron group, user type, barcode, expiration) are correct
- `allowAccessForUser(readingRoomId, readingRoomName, servicePointId, userId)` POSTs an "ALLOWED" access-log entry via API
- `verifyWarningMessage(message)` asserts the "not allowed" warning text for `Autotest_Room`
- `verifyButtonsEnabled(allowed = true)` asserts Allow/Deny/Cancel button states
- `verifyInformationAfterAction()` asserts the barcode field is cleared and borrower details are gone
- `verifyInactiveUserWarning()` asserts the "Inactive user" message
- `verifyActionButtonsHidden()` asserts Allow/Deny buttons are absent
- `checkFieldsDisplayed()` asserts the barcode field and submit button are present
