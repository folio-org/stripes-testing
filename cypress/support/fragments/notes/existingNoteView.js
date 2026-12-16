import { Accordion, Button, KeyValue, Pane, Section, including } from '../../../../interactors';
import AgreementViewDetails from '../agreements/agreementViewDetails';
import ExistingNoteEdit from './existingNoteEdit';
import DeleteConfirmationModal from './modal/deleteConfirmationModal';

const section = Section({ id: 'pane-note-view' });
const title = section.find(KeyValue('Note title'));
const details = section.find(KeyValue('Details'));
const noteType = section.find(KeyValue('Note type'));
const closeButton = section.find(Button({ icon: 'times' }));
const actionsButton = Button('Actions');
const editButton = Button('Edit');
const deleteButton = Button('Delete');
const unassignButton = Button('Unassign');
const generalInformationAccordion = Accordion({ id: 'noteGeneralInfo' });
const assignedAccordion = Accordion({ id: 'assigned' });

export default {
  waitLoading: () => {
    cy.expect(title.exists());
  },

  // The header of the view pane is the note title
  verifyPaneTitle: (noteTitle) => {
    cy.expect(Pane({ id: 'pane-note-view', title: including(noteTitle) }).exists());
  },

  // Close icon (X) in the upper left corner of the pane
  verifyCloseButtonExists: () => {
    cy.expect(closeButton.exists());
  },

  // Edit and Delete are always present; Unassign only when the note is linked to more than one record
  verifyActionsMenu: ({ unassign = false } = {}) => {
    cy.do(section.find(actionsButton).click());
    cy.expect([
      editButton.exists(),
      deleteButton.exists(),
      unassign ? unassignButton.exists() : unassignButton.absent(),
    ]);
    cy.do(section.find(actionsButton).click());
  },

  // General information and Assigned accordions (Assigned is closed by default)
  verifyAccordions: () => {
    cy.expect([
      generalInformationAccordion.has({ open: true }),
      assignedAccordion.exists(),
      assignedAccordion.has({ open: false }),
    ]);
  },

  verifyGeneralInformation: ({ type, title: noteTitle, details: noteDetails }) => {
    cy.expect([
      generalInformationAccordion.exists(),
      noteType.has({ value: including(type) }),
      title.has({ value: noteTitle }),
      details.has({ value: including(noteDetails) }),
    ]);
  },

  // Standard "Record last updated: <date>" component (collapsed by default)
  verifyRecordMetadataExists: () => {
    cy.expect(generalInformationAccordion.has({ content: including('Record last updated') }));
  },

  gotoEdit: () => {
    cy.do(actionsButton.click());
    cy.expect(editButton.exists());

    cy.do(editButton.click());
    ExistingNoteEdit.waitLoading();
  },

  gotoDelete: () => {
    cy.do(actionsButton.click());
    cy.expect(deleteButton.exists());

    cy.do(deleteButton.click());
    DeleteConfirmationModal.waitLoading();
  },

  checkProperties: (note) => {
    cy.expect(title.has({ value: note.title }));
    cy.expect(details.has({ value: note.details }));
  },

  close: () => {
    cy.do(closeButton.click());
    cy.expect(section.absent());
    AgreementViewDetails.waitLoading();
  },

  verifyActionsButtonAbsent: () => {
    cy.expect(actionsButton.absent());
  },
};
