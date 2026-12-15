# `cypress/support/fragments/calendar/sort-table.js`

Utilities for verifying sort order of calendar tables (by date or name properties). All exports are named functions (no default export).

Functions:
- `assertCalendarsIsProperlySorted(calendars, sortProperty)` assert the "All calendars" pane's rows are in the given order by `calendarName`/`startDate`/`endDate`/`assignments`
- `assertRowsAreProperlySorted(rows, sortProperty)` assert the "Current calendar assignments" pane's rows are in the given order by `servicePoint`/`startDate`/`endDate`/`calendarName`/`currentStatus`
