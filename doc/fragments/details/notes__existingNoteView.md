# `cypress/support/fragments/notes/existingNoteView.js`

Encapsulates the existing note view (read-only) pane.
Functions:
- `waitLoading()` waits for the note view pane to appear
- `gotoEdit()` opens the note in edit mode
- `gotoDelete()` triggers note deletion
- `checkProperties(note)` asserts note field values
- `close()` closes the view pane
- `verifyActionsButtonAbsent()` asserts the Actions button is not present
