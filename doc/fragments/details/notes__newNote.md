# `cypress/support/fragments/notes/newNote.js`

Encapsulates the New Note creation form in the Notes app.
Functions:
- `getDefaultNote()` returns default note data object
- `fill(specialNote)` fills note fields from a note object
- `save()` clicks Save & close
- `chooseSelectTypeByTitle(TypeTitle)` selects a note type by title
- `verifyNoteTypeExists(TypeTitle)` asserts a note type option exists
- `verifyNewNoteIsDisplayed()` asserts the New Note form is visible
- `verifyNewNoteIsNotDisplayed()` asserts the New Note form is absent
- `close()` closes the form without saving
- `verifyFormHeader(headerTitle)` asserts the pane header title (e.g. "New staff note")
- `verifyFormFields()` asserts Note type, Note title, Details, Cancel and "Save & close"
- `verifyNoteTypeOptions(noteTypes)` asserts the note type dropdown contains the given types
- `clickCancel()` clicks Cancel and asserts the form closes
- `clickClose()` clicks "X" and asserts the form closes
