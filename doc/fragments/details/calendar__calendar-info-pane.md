# `cypress/support/fragments/calendar/calendar-info-pane.js`

Encapsulates the Calendar detail/info pane (read-only view of a calendar). All exports are named functions (no default export).

Functions:
- `checkExpandButton()` assert "Collapse all"/"Expand all" toggles the Service point assignments, Hours of operation, Exceptions — openings, and Exceptions — closures accordions open/closed
- `checkMenuAction(calendarName)` open the pane's action menu and assert Edit/Duplicate/Delete buttons exist
- `checkCalendarFields(calendar, servicePoint)` assert the calendar headline, start/end date, and accordion sections (Service point assignments with the given service point, Hours of operation, Exceptions — openings/closures with their exception names) are visible
