# `cypress/support/fragments/notes/notes.js`

API helpers and metadata assertion utilities for Notes.
Functions:
- `defaultNote(entityId, entityType, entityLink)` returns default note payload
- `defaultUnassignedNote()` returns an unassigned note payload
- `createViaApi(note)` POST creates a note via Okapi
- `deleteViaApi(noteId, ignoreErrors)` DELETE removes a note via Okapi
- `getNotesViaApi(searchParams)` GET retrieves notes matching search params
- `toggeMetadataAccordion(isOpen)` expands/collapses the metadata accordion
- `verifyMetadataContent({...})` asserts metadata section values
- `getNotesForEHoldingViaApi(eHoldingId, type = "package")` get notes assigned to an eHoldings record via API
- `deleteNotesForEHoldingViaApi(eHoldingId, type = "package")` delete all notes assigned to an eHoldings record via API
- `getNotesForCoursesViaApi(coursesId)` get notes assigned to a course via API
- `deleteNotesForCoursesViaApi(coursesId)` delete all notes assigned to a course via API
