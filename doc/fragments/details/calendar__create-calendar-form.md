# `cypress/support/fragments/calendar/create-calendar-form.js`

Encapsulates the calendar creation/editing form.

Functions:
- `createCalendarWithoutHoursOfOperation(newCalendarInfo, servicePointName)` create a calendar with no hours
- `create247Calendar(newCalendarInfo, servicePointName)` create a 24/7 open calendar
- `clickAddRowInExceptions()` add an exception row
- `verifyExceptionsRowExists(rowIndex)` / `verifyExceptionsStatusDropdownOptions(rowIndex)` / `clickPlusSignInExceptionsRow(rowIndex)` / `verifyOpeningsSubRowExists(rowIndex)` / `clickTrashInExceptionsRow(rowIndex)` / `verifyOpeningsSubRowAbsent(rowIndex)` exception row management
- `addOpeningExceptions(addExceptionsOpeningData)` add opening exceptions with dates/times
- `addHoursOfOperation(addHoursOfOperationData)` add a hours-of-operation row
- `editNameAndSave({newCalendarName})` rename and save
- `deleteHoursOfOperationAndSave()` remove all hours and save
- `editExistingCalendarsAndSave(editExistingCalendarsData)` edit name and hours
- `editHoursOfOperationAndSave(editHoursOfOperationData)` edit an existing hours row and save
