# `cypress/support/fragments/organizations/integrations/integrationEditForm.js`

Encapsulates the integration configuration edit/create form.
Functions:
- `waitLoading(ms)` waits for the integration form
- `checkButtonsConditions(fields)` asserts button states
- `setScheduleOptions({frequency, period, time})` configures the scheduling options
- `clickSaveButton({integrationSaved, timeOut})` saves the integration form
- `verifySchedulingTime(expectedTime)` asserts the scheduled time value
- `updateScheduleOptions({frequency, period, time})` updates scheduling options
- `selectSchedulingDay(day)` selects a day of week for scheduling
- `verifySchedulePeriodValue(expectedValue)` asserts the schedule period dropdown value
- `fillServerAddress(address)` fills the FTP section's server-address field
