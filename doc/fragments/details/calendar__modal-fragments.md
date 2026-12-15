# `cypress/support/fragments/calendar/modal-fragments.js`

Encapsulates calendar-specific confirmation modals (deletion, purge).

Functions:
- `checkCalendarDeletionModalExists()` assert deletion confirmation modal is shown
- `clickDeleteButtonOnCalendarDeletionModal()` confirm deletion
- `checkCalendarDeletionModalWithCancelButton()` assert modal then cancel
- `checkCalendarDeletionModalWithDismiss()` assert modal then dismiss
- `checkPurgeOldCalendarsModalWithDismiss()` assert purge modal then dismiss
- `checkPurgeOldCalendarsModalExists()` / `checkPurgeOldCalendarsModalAbsent()` purge modal existence
- `purgeOldCalendars.checkSelectFields()` assert and exercise the "Purge calendars that ended..." and "And were..." select options in the purge modal
- `purgeOldCalendars.purgeCalendarsEndedMoreThan({period = 'more than 3 months ago', calendarName, hasServicePoint})` choose the period/service-point filters, verify the given calendar is listed under "Calendars to be deleted", then click Delete
- `purgeOldCalendars.clickCancelButton()` cancel the purge modal
