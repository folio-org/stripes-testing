# `cypress/support/fragments/notes/existingNoteView.js`

Encapsulates the existing note view (read-only) pane.
Functions:
- `waitLoading()` waits for the note view pane to appear
- `gotoEdit()` opens the note in edit mode
- `gotoDelete()` triggers note deletion
- `checkProperties(note)` asserts note field values
- `close()` closes the view pane
- `verifyActionsButtonAbsent()` asserts the Actions button is not present
- `verifyPaneTitle(noteTitle)` asserts the view pane header is the note title
- `verifyCloseButtonExists()` asserts the "X" icon button in the pane header
- `verifyActionsMenu({ unassign = false })` opens Actions, asserts Edit/Delete and presence/absence of Unassign, then closes it
- `verifyAccordions()` asserts "General information" is open and "Assigned" exists and is closed
- `verifyGeneralInformation({ type, title, details })` asserts the Note type, Note title and Details values
- `verifyRecordMetadataExists()` asserts the "Record last updated" component in General information
