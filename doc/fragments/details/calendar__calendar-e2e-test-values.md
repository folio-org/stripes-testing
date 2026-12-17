# `cypress/support/fragments/calendar/calendar-e2e-test-values.js`

Static test data for Calendar e2e tests (no functions). Default export is an object of data built from the current UTC date (current month start/end, next month).

Default export: object with keys `calendar` (`id`, `name: 'Cypress-Test-Calendar'`, `assignments`, `startDate`, `endDate`, `normalHours` list of `{ startDay, startTime, endDay, endTime }`, ...), `servicePoint`, `data` and `expectedUIValues`; see the source for the full set.
