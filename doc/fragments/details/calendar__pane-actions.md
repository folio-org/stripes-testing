# `cypress/support/fragments/calendar/pane-actions.js`

Encapsulates the Calendar app pane actions (navigation, sort, record actions) across the "All calendars" list, "Current calendar assignments" list, individual calendar panes, and the monthly calendar view.

Named export (outside the default export):
- `waitForCalendarPaneLoaded(calendarName)` wait for the pane's metadata "Source" to resolve from "Unknown user" to the real updater, so re-renders settle before interacting with the pane

Default export:
- `newButtonExists()` / `deleteButtonExists()` / `editButtonExists()` / `duplicateButtonExists()` / `purgeOldCalendarsButtonExists()` button existence assertions
- `checkPaneExists(paneHeading)` assert a pane is visible
- `openCalendarWithServicePoint(servicePoint)` top-level method: open "Current calendar assignments" and click the row for the given service point
- `calendarTable.clickCalendarNameHeader()` / `clickStartDateHeader()` / `clickEndDateHeader()` / `clickAssignmentsHeader()` / `clickServicePointHeader()` / `clickCurrentStatusHeader()` click a shared table column header to sort (used by both the "All calendars" and "Current calendar assignments" tables)
- `allCalendarsPane.clickPurgeOldCalendarsAction()` / `clickNewButton()` action-menu buttons
- `allCalendarsPane.checkActionMenuAbsent()` / `checkActionMenuPresent()` / `openActionMenu()` actions menu
- `allCalendarsPane.selectCalendar(calendarName)` / `checkCalendarExists(calendarName)` / `checkCalendarAbsent(calendarName)` calendar list
- `allCalendarsPane.openAllCalendarsPane()` navigate to all calendars
- `allCalendarsPane.checkNewAndPurgeMenuItemsExist()` assert action menu items
- `individualCalendarPane.checkIndividualCalendarPaneExists(calendarName)` / `checkActionMenuAbsent(calendarName)` / `checkActionMenuPresent(calendarName)` / `openActionMenu(calendarName)` / `close(calendarName)` pane and action-menu assertions
- `individualCalendarPane.checkIfOpen247(calendarName)` assert every day's Hours of operation row shows the 24/7 "does not close" indicator
- `individualCalendarPane.checkOpeningExceptions({calendarName, addExceptionsOpeningData, addExceptionsOpeningExpectedUIValues})` assert an opening exception row's start/end date and time
- `individualCalendarPane.checkHoursOfOperation({calendarName, addHoursOfOperationExpectedUIValues})` assert each day's open/close time in the Hours of operation accordion
- `individualCalendarPane.selectDuplicateAction({calendarName})` / `selectEditAction({calendarName})` / `selectDeleteAction({calendarName})` open the pane's action menu and click Duplicate/Edit/Delete
- `individualCalendarPane.checkEditURLFromCurrentAssignmentsPage()` / `checkEditURLFromAllCalendarsPage()` assert the edit-form URL matches the expected pattern for each entry point
- `individualCalendarPane.checkDeleteHoursOfOperation({calendarName, openingHoursData})` assert the start/end day rows show "Closed" after hours are removed
- `individualCalendarPane.checkEditExistingCalendars(editExistingCalendarsData)` assert every day's Hours of operation row shows "Closed"
- `individualCalendarPane.checkEditHoursOfOperation({calendar, editHoursOfOperationExpectedUIValues})` assert the updated open/close time on the relevant day row(s)
- `currentCalendarAssignmentsPane.clickEditAction(calendarName)` / `clickNewButton()` action buttons (with URL assertions)
- `currentCalendarAssignmentsPane.checkNewButtonExists()` / `checkNewButtonAbsent()` New button existence
- `currentCalendarAssignmentsPane.openCurrentCalendarAssignmentsPane()` navigate to the pane
- `currentCalendarAssignmentsPane.selectCalendarByServicePoint(servicePoint)` / `selectCalendarByCalendarName(calendarName)` open a row by service point or calendar name
- `currentCalendarAssignmentsPane.checkCalendarWithServicePointExists(servicePoint)` assert a row for the given service point exists
- `monthlyCalendarView.selectCalendarByServicePoint(servicePointName)` navigate to the monthly view for a service point
- `monthlyCalendarView.checkPrevAndNextButtons({servicePointName})` assert the prev/next month arrows navigate and the headline updates accordingly
- `monthlyCalendarView.checkCalendarCells({calendar, monthlyCalendarViewExpectedUIValues})` assert each day cell's content matches expected hours/exceptions for the calendar's date range
