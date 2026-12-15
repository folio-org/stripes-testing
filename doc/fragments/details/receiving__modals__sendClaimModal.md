# `cypress/support/fragments/receiving/modals/sendClaimModal.js`

Fragment for Receiving > Modals > Send claim modal: waitLoading, verifyModalView, fillClaimExpiryDate, clearClaimExpiryDate...

Functions:
- `waitLoading()`
- `verifyModalView({ hasIntegration = false } = {})`
- `fillClaimExpiryDate(date)`
- `clearClaimExpiryDate()`
- `checkClaimExpiryDateIsEmpty()`
- `checkClaimExpiryDateError(message)`
- `checkClaimExpiryDateHasNoError()`
- `openCalendar()`
- `closeCalendar()`
- `clickCalendarDay(day)`
- `clickCalendarPreviousMonth()`
- `clickCalendarNextYear()`
- `verifyCalendarActiveDaysStartFromTomorrow()`
- `verifyCalendarDaysAreInactive()`
- `verifyCalendarDaysAreActive()`
- `fillInternalNote(note)`
- `fillExternalNote(note)`
- `clickCancelButton()`
- `clickSaveAndCloseButton({ closed = true } = {})`
