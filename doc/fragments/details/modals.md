# `cypress/support/fragments/modals.js`

Generic helpers to dismiss or interact with any modal dialog that may appear during a test run.

Functions:
- `verifyModalMessageOrder(header, orderedGroups, absentTexts = [])` check that the modal text shows the texts of each group (arrays) before the next group's texts, and none of `absentTexts`
- `confirmModalIfAny()` click the confirm/OK button if a modal is open
- `closeModalIfAny()` close the modal if one is present
- `closeModalWithEscapeIfAny()` press Escape to close a modal if present
- `closeModalWithPrintSlipCheckboxIfAny()` close the print-slip modal by unchecking the checkbox
- `clickOutsideModal()` click outside the modal to dismiss it
