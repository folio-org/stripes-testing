# `cypress/support/fragments/settings/oai-pmh/general.js`

Fragment for Settings > OAI PMH > General: verifyGeneralPane, verifySaveButton, verifyWarningBanner, verifyGeneralPaneWhenDisabled...

Functions:
- `verifyGeneralPane(disabled = false)`
- `verifySaveButton(disabled = false)`
- `verifyWarningBanner(message = null)`
- `verifyGeneralPaneWhenDisabled()`
- `verifyGeneralPaneWhenEnabled()`
- `hoverAndVerifyTooltip(fieldName, tooltipText)`
- `checkEnableOaiServiceCheckbox()`
- `verifyCheckEnableOaiServiceCheckbox(isEnabled, isChecked)`
- `clickSaveButton()`
- `updateOaiServiceAvailabilityViaApi(enableOaiService = true)`

Named exports (besides the default export):
- `GENERAL_MESSAGES`
