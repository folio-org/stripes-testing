# `cypress/support/fragments/settings/my-profile/change-password.js`

Change password settings form.  
Functions: `waitLoading()`, `openChangePasswordViaUserProfile()`, `checkInitialState()`, `typeCurrentPassword(password)`, `verifyCurrentPasswordMessage(message)`, `typeNewPassword(password)`, `verifyNewPasswordMessage(message)`, `typeConfirmPassword(password)`, `verifyConfirmPasswordMessage(message)`, `verifySaveButtonInactive()`, `clearAllFields()`, `saveNewPassword()`, `clickSave()`, `fillPasswordFields(currentPassword, newPassword, confirmPassword)`, `verifyPasswordSaved()`  
Also exports a `messages` lookup object (`{ mismatch, enterValue, notEnoughSymbols }`).
- `typeSpecialCharactersCurrentNewPassword(characters)` type characters into the current password field (#current-password)
- `typeSpecialCharactersIntoNewPassword(characters)` type characters into the new password field (#new-password)
- `clickSave()` click "Save" without waiting for the success callout (for the expected failures)
