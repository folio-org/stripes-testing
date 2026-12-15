# `cypress/support/fragments/login/forgotPasswordOrUsername.js`

Forgot-password and forgot-username form verification helpers.
Functions:
- `waitLoadingForgotPassword()`
- `waitLoadingForgotUsername()`
- `fillUsernameEmailOrPhone(value)` fill the username/email/phone field and assert its value
- `verifyContinueButtonDisabled()` assert Continue is disabled
- `clickContinue()` assert Continue is enabled and click it
- `verifyCheckYourEmailPage(email)` assert the check-your-email page (email partially hidden; generic text if no email)
