# `cypress/support/fragments/notes/existingNoteEdit.js`

Encapsulates the note edit form (class-based static methods).
Functions:
- `waitLoading()` waits for the edit form
- `fillNoteFields(note)` fills all editable note fields
- `changeNoteType(noteType)` changes the note type selection
- `saveNote()` saves the edited note
- `rootCss (static getter)` CSS selector of the note form section
- `verifyEditFormHeader(noteTitle)` asserts the pane header "Edit: <noteTitle>"
- `verifyEditFormAccordions()` asserts General information (open, metadata closed) and Assigned (closed)
- `verifyEditFormFields({ type, title, details })` asserts the selected Note type, title and details
- `verifyNoteTypeOptions(noteTypes)` asserts the note type dropdown contains the given types
- `verifyFooterButtons()` asserts Cancel and "Save & close"
- `verifyCloseButtonExists()` asserts the "X" icon button in the pane header
- `clickCancel()` clicks Cancel and asserts the form closes
- `clickClose()` clicks "X" and asserts the form closes
