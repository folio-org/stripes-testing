# `cypress/support/fragments/circulation/fixedDueDateSchedules.js`

Fragment for the Circulation > Fixed Due Date Schedules settings page, covering schedule creation, editing, verification, and API CRUD.
Functions:
- waitLoading()
- clickButtonNew()
- clickSaveAndClose()
- checkGeneralInfo(generalInfo)
- checkSchedules(schedules)
- checkGeneralInfoNotExist(generalInfo)
- clickActionsButton()
- clickEditButton()
- cancelEditing()
- cancelCreating()
- clickDeleteButton()
- confirm()
- fillScheduleInfo(data)
- editSchedule(name, newScheduleData)
- createViaApi()
- getFixedDueDateSchedulesByNameViaAPI()
- deleteFixedDueDateSchedulesByNameViaAPI(name)
- deleteApi(id)
