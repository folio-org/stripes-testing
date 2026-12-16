import { Button, including, Modal } from '../../../../../interactors';

const deleteConfirmationModal = Modal('Delete note');
const deleteButton = Button('Delete');
const cancelButton = Button('Cancel');

export default {
  waitLoading: () => {
    cy.expect(deleteConfirmationModal.exists());
  },

  verifyModalIsClosed: () => {
    cy.expect(deleteConfirmationModal.absent());
  },

  verifyMessage: (noteTitle, resourcesNumber = 1) => {
    const resource = resourcesNumber === 1 ? 'resource' : 'resources';

    cy.expect(
      deleteConfirmationModal.has({
        content: including(
          `The note ${noteTitle} will be permanently deleted. This note is attached to ${resourcesNumber} ${resource}`,
        ),
      }),
    );
  },

  verifyButtons: () => {
    cy.expect([
      deleteConfirmationModal.find(deleteButton).exists(),
      deleteConfirmationModal.find(cancelButton).exists(),
    ]);
  },

  clickCancel: () => {
    cy.do(deleteConfirmationModal.find(cancelButton).click());
    cy.expect(deleteConfirmationModal.absent());
  },

  confirmDeleteNote: () => {
    cy.do(deleteConfirmationModal.find(deleteButton).click());
  },
};
