# `cypress/support/fragments/notes/notesEholdings.js`

Encapsulates the Notes accordion in eHoldings resource views.
Functions:
- `verifyNotesSection()` asserts the notes accordion is visible
- `openNoteViewPage()` navigates to a note's view page from eHoldings
- `createNote(title, details)` fills and saves a new note from eHoldings
- `checkNotesCount(count)` asserts the number of notes shown
- `clickAssignUnassignButton()` click Assign / Unassign
- `createNoteWithType(title, details, noteType)` create a note choosing the note type
- `deleteNote()` open Actions, click Delete and confirm
- `editNote(title, newTitle, newDetails)` edit the note row by title with a new title and details
- `verifyActionButtonVisibilityWithViewPermission()` assert the Actions button is absent
- `verifyDefaultSort(firstTitle, secondTitle, details)` assert the default order of two notes
- `verifyNoteCreation(title, details)` assert the note row exists
- `verifyNoteDeletion(title, details)` assert the note row is absent
- `verifyNoteInList(title)` assert the note title is in the notes section
- `verifyNoteNotInList(title)` assert the note title is not in the notes section
- `verifyNoteTitle(title)` assert the note title is shown in the notes section
- `verifyNoteViewNoteType(expectedNoteType)` assert the Note type value in the note view
- `verifyNoteVisibilityWithViewPermission(title, details)` assert the note row is visible with view permission
- `verifyNotesAccordionButtons()` assert Assign/Unassign and Create buttons exist
- `verifySortingByTitle(firstTitle, secondTitle, details)` click the sort by title button twice and assert the order
- `waitLoading()` wait for the notes section
- `waitNoteViewLoading()` wait for the note view section

- openNoteView(title)
