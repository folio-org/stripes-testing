# `cypress/support/fragments/loans/changeDueDateForm.js`

Encapsulates the "Change due date" modal in the FOLIO Users / Loans UI, allowing date/time input and verification of loan rows and alerts.
Functions:
- fillDate(dateString)
- fillTime(timeString)
- verifyWarning(textString)
- verifyChangeDueDateForm(data)
- saveAndClose(secondaryClose = true)
- clickCloseButton()
- clickSaveAndCloseButton()
- verifyRequestsCount(contentValue)
- verifyLoans(loans)
- verifyDueDateChangedAlerts(loans)
- `confirmTimeInTimepicker()` open the timepicker and click "Set time" unchanged, to enable "Save and close" after date/time is filled
