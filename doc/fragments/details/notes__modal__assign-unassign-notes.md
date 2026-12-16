# `cypress/support/fragments/notes/modal/assign-unassign-notes.js`

Encapsulates the Assign/Unassign notes modal used to link notes to records.
Functions:
- `openModal()` opens the assign/unassign modal
- `waitLoading()` waits for the modal to load
- `searchNote(title)` searches for a note by title
- `assignNote(title)` assigns a note to the current record
- `unassignNote(title)` unassigns a note from the current record
- `saveAndClose()` saves the assignment changes
- `verifyNoteIsAssigned(title)` asserts a note appears as assigned
- `verifyNoteIsUnassigned(title)` asserts a note is not in the assigned list
- `clickCancelButton()` click Cancel
- `clickCheckboxForNote(noteTitle)` click the checkbox of the note row
- `clickColumnHeader(columnName)` click the column header and wait 500 ms
- `clickSaveButton()` click Save
- `clickTitleColumnHeader()` click the Title column header and wait 500 ms
- `searchForNote(noteTitle)` fill the search field and click Search
- `selectAssignedNoteStatusCheckbox()` check the Assigned status filter checkbox
- `selectNoteType(noteTypeName)` open the note type multiselect and pick the type
- `verifyColumnIsNotSortable(columnName)` assert the column header is not sortable
- `verifyDesiredNoteIsShown(noteTitle)` assert the note is shown in the list
- `verifyModalIsShown()` assert the assign/unassign modal exists
- `verifyNoteCheckbox(noteTitle, isChecked = false)` assert the note checkbox checked state
- `verifyNoteCheckboxDisabled(noteTitle)` assert the note checkbox is disabled
- `verifyNotesSortedByTitle(sortOrder)` assert the Title column sort order
- `verifyModalIsClosed()` asserts the modal is absent
- `verifyModalElements()` asserts search field, Search, Reset all, Note type and status filters, "No notes found", Cancel and Save
- `selectUnassignedNoteStatusCheckbox()` checks the Unassigned status filter
- `unselectUnassignedNoteStatusCheckbox()` unchecks the Unassigned status filter
- `unselectAssignedNoteStatusCheckbox()` unchecks the Assigned status filter
- `verifyStatusFilters({ assigned, unassigned })` asserts the checked state of both status filters
- `verifyResultsColumns()` asserts the Title, Status and "# of assignments" columns
- `verifyNoteNotShown(noteTitle)` waits for the list to finish loading, then asserts the note row is absent
- `verifyAssignmentsCount(noteTitle, count)` asserts the "# of assignments" cell of the note row
- `closeModalWithX()` dismisses the modal with the "x" button
- `searchForNote(title)` now scopes the search field and Search button to the modal
