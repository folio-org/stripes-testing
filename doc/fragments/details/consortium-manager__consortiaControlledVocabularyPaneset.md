# `cypress/support/fragments/consortium-manager/consortiaControlledVocabularyPaneset.js`

Encapsulates the generic controlled-vocabulary (CV) pane shared across Consortium Manager settings lists (create, edit, delete, share, and member-tenant-scoped CV entries).

Named export: `actionIcons = { edit: 'edit', trash: 'trash' }`.

Default export:
- `waitLoading(panesetName)` wait for the named CV pane to load
- `clickNew()` open the new-entry row
- `verifyNewButtonDisabled(status=true)` / `verifyNewButtonShown(isShown=true)` verify the "New" button state
- `verifyEditModeIsActive(isSaveActive=true)` verify the save button's enabled state while editing
- `verifyNewRowInEditMode({name, isShared=false, withCode=false}={})` verify the new/edit row's fields and share checkbox
- `verifyEditRowInList({name, code, source, lastUpdated=[]})` verify a row's values while being edited
- `fillInTextField(textInput)` fill the entry text field
- `verifyFilledInTextField(textInput)` verify the text field's current value
- `checkShareCheckbox()` toggle the "Shared" checkbox
- `createViaUi(isShared, textFieldData)` create an entry through the UI
- `clickCancel()` cancel the current create/edit row
- `clickSave()` save the current create/edit row
- `confirmDelete()` confirm a pending delete in the confirmation modal
- `verifyFieldValidatorError(errorMessage)` verify a field validation error is shown
- `performAction(recordName, action)` open a record's action menu and click an action (e.g. edit/delete)
- `verifyRecordInTheList(record, actionButtons=[])` verify a record row and its available action buttons
- `verifyLastUpdatedInTheList(recordName, texts)` verify the "Last updated" column text for a record
- `verifyRecordInTheListForMultipleRecords(identifiers, record, actionButtons=[])` verify a record across multiple identified rows
- `performActionFor(name, tenant, action)` perform an action on a record scoped to a specific member tenant
- `verifyRecordIsInTheList(name, tenant, record, actionButtons=[])` / `verifyRecordIsNotInTheList(name, tenant)` verify a tenant-scoped record's presence
- `verifyRecordNotInTheList(name)` verify a record is absent from the list
- `verifyRecordHasNoDuplicatesInTheList(name)` verify a record name appears only once
- `verifyShareCheckboxState({isEnabled=true, isChecked=false}={})` verify the share checkbox's enabled/checked state
- `clearTextField(placeholder)` clear a text field identified by placeholder
- `verifySaveButtonIsActive(isActive=true)` verify the save button's enabled state
- `verifyDeleteConfirmationMessage(settingName, entityName)` verify the delete confirmation modal's message text
