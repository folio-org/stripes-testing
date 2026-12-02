# `cypress/support/fragments/courses/coursesView.js`

Encapsulates the course detail view's Notes section (not reserves/editing).
Functions:
- `close()` close the course detail view
- `waitLoading()` wait for the course detail view to load
- `checkNotesSectionContent(notes=[])` verify the notes section's listed notes
- `openAddNewNoteForm()` open the add-note form
- `openCourseNotes(row)` open the notes section for a course by row
- `expandNotesSection()` expand the notes accordion
- `verifyNoteInList(noteTitle)` verify a note appears in the list
- `clickNoteInList(noteTitle)` click a note in the list
