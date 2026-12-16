# `cypress/support/fragments/receiving/receivingEditForm.js`

Encapsulates the Receiving title edit form (item details and line details sections).
Functions:
- `waitLoading({timeout, waitMs})` waits for the edit form pane
- `checkReceivingFormContent({itemDetails, lineDetails})` asserts field content in the form
- `checkItemDetailsFields({title})` asserts the title field value
- `checLineDetailsFields({poLineNumber, receivingNote, mustAcknowledgeReceivingNote})` asserts POL number/receiving-note field values and the acknowledge checkbox state
- `fillReceivingsFields({itemDetails, lineDetails})` fills fields in the form
- `fillItemDetailsFields({publisher, publishedDate, edition})` fills item detail fields
- `selectAcquisitionUnit(acquisitionUnitName)` selects an acquisition unit
- `removeAcquisitionUnit(acquisitionUnitName)` removes an acquisition unit chip
- `verifyAcquisitionUnitDisplayed(acquisitionUnitName, shouldExist)` asserts ACQ unit chip visibility
- `clickCancelButton()` cancels the edit form
- `clickSaveButton({itemSaved})` saves the form and asserts success callout
- `openAcquisitionUnitsDropdown()` opens the ACQ units dropdown
- `verifyAcquisitionUnitsInDropdown(acquisitionUnits)` asserts ACQ units available in dropdown
- `verifySaveButtonEnabled(isEnabled)` asserts Save button state
- `verifyAcquisitionUnitsDropdownDisabled()` asserts the ACQ units dropdown is disabled
- `tryRemoveAcquisitionUnit(acquisitionUnitName)` asserts removal button is disabled
- `tryExpandAcquisitionUnitsDropdown()` asserts the dropdown toggle is disabled
- `addContributor({ name, nameType, index = 0 })` click Add contributor, fill name and choose name type
- `addProductId({ value, type, index = 0 })` click Add product ID, fill value and choose type
- `verifyTitleFieldEnabled(isEnabled = true)` assert Title input enabled/disabled
