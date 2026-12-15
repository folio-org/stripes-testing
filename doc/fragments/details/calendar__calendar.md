# `cypress/support/fragments/calendar/calendar.js`

API and UI helpers for creating/deleting calendar and service point records used by calendar tests.

Named exports:
- `getTestServicePoint()` get the default service point for calendar tests
- `getTestCalendar(overrides = {})` build a unique test calendar payload from fixtures
- `openCalendarSettings(isLoggedIn = true)` navigate to `settings/calendar`, logging in as admin first if needed
- `deleteCalendarUI(calendarName)` delete a calendar via the UI
- `createCalendar(testCalendarRequestBody, callback)` create a calendar via API (retries by deleting and recreating on a 409 name conflict)
- `deleteCalendar(calendarID, callback)` delete a calendar via API
- `deleteCalendarIfExists(calendarID)` delete a calendar via API only if it still exists (safe cleanup)
- `createServicePoint(testServicePointRequestBody, callback)` create a service point via API
- `deleteServicePoint(servicePointID, checkStatusCode = true, callback)` delete a service point via API

Default export:
- `waitCalendarPaneToLoad()` assert the "Calendar" pane exists
