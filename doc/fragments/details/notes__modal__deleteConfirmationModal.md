# `cypress/support/fragments/notes/modal/deleteConfirmationModal.js`

Encapsulates the Delete note confirmation modal.
Functions:
- `waitLoading()` waits for the delete confirmation modal
- `confirmDeleteNote()` clicks Confirm to delete the note
- `verifyModalIsClosed()` asserts the modal is absent
- `verifyMessage(noteTitle, resourcesNumber = 1)` asserts "The note <title> will be permanently deleted. This note is attached to <N> resource(s)"
- `verifyButtons()` asserts the Delete and Cancel buttons
- `clickCancel()` clicks Cancel and asserts the modal closes
