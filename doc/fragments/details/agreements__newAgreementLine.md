# `cypress/support/fragments/agreements/newAgreementLine.js`

Encapsulates the new Agreement Line form.

Functions:
- `calloutMessages` object with `ALERT_MESSAGE` string constant
- `waitLoading()` wait for form to load
- `clickDescriptionField()` / `clickNoteField()` focus fields
- `verifyDescriptionAlertMessage(message, isExists)` assert validation message
- `fillDescription(text)` / `fillNote(text)` fill text fields
- `saveAndClose()` save and close the form
- `verifyEHoldingsTabIsSelected()` / `clickEHoldingsTab()` eHoldings tab interactions
- `clickLinkEResource()` open eResource link modal
- `verifyLinkedEResourceIsDisplayed(eResourceName)` assert linked eResource name
- `assertLinkedEResource(details)` assert linked eResource details
