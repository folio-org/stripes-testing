import {
  Button,
  Checkbox,
  including,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListHeader,
  MultiColumnListRow,
  TextField,
  MultiSelect,
  MultiSelectMenu,
  MultiSelectOption,
} from '../../../../../interactors';

const assignUnassignModal = Modal('Assign / Unassign note');
const searchField = TextField('Note search');
const searchButton = Button('Search');
const resetAllButton = Button('Reset all');
const notesList = MultiColumnList({ id: 'notes-modal-notes-list' });
const assignNoteCheckbox = Checkbox({ className: including('notes-assign-checkbox') });
const cancelButton = Button('Cancel');
const saveButton = Button('Save');
const asignedCheckbox = Checkbox('Assigned');
const unassignedCheckbox = Checkbox('Unassigned');
const noteTypeMultiSelect = MultiSelect({ ariaLabelledby: 'noteTypeSelect-label' });

export default {
  verifyModalIsShown() {
    cy.expect(assignUnassignModal.exists());
  },

  verifyModalIsClosed() {
    cy.expect(assignUnassignModal.absent());
  },

  // Search & filter pane, results area (empty until a search/filter is applied) and footer buttons.
  // "Search" and "Reset all" are disabled until a search term or a filter is applied
  verifyModalElements() {
    cy.expect([
      assignUnassignModal.find(searchField).exists(),
      assignUnassignModal.find(searchButton).has({ disabled: true }),
      assignUnassignModal.find(resetAllButton).has({ disabled: true }),
      assignUnassignModal.find(noteTypeMultiSelect).exists(),
      assignUnassignModal.find(asignedCheckbox).exists(),
      assignUnassignModal.find(unassignedCheckbox).exists(),
      assignUnassignModal.has({ content: including('No notes found') }),
      assignUnassignModal.find(cancelButton).exists(),
      assignUnassignModal.find(saveButton).exists(),
    ]);
  },

  searchForNote(noteTitle) {
    // scoped to the modal: the Requests app behind it has its own "Search" button
    cy.do([
      assignUnassignModal.find(searchField).fillIn(noteTitle),
      assignUnassignModal.find(searchButton).click(),
    ]);
  },

  selectUnassignedNoteStatusCheckbox() {
    cy.do(unassignedCheckbox.checkIfNotSelected());
    cy.expect(unassignedCheckbox.has({ checked: true }));
  },

  unselectUnassignedNoteStatusCheckbox() {
    cy.do(unassignedCheckbox.uncheckIfSelected());
    cy.expect(unassignedCheckbox.has({ checked: false }));
  },

  unselectAssignedNoteStatusCheckbox() {
    cy.do(asignedCheckbox.uncheckIfSelected());
    cy.expect(asignedCheckbox.has({ checked: false }));
  },

  verifyStatusFilters({ assigned, unassigned }) {
    cy.expect([
      asignedCheckbox.has({ checked: assigned }),
      unassignedCheckbox.has({ checked: unassigned }),
    ]);
  },

  verifyResultsColumns() {
    cy.expect([
      notesList.find(MultiColumnListHeader('Title')).exists(),
      notesList.find(MultiColumnListHeader('Status')).exists(),
      notesList.find(MultiColumnListHeader('# of assignments')).exists(),
    ]);
  },

  verifyNoteNotShown(noteTitle) {
    // wait for the search to finish, otherwise "absent" would pass before the results are loaded
    cy.expect(notesList.has({ loading: false }));
    cy.expect(
      notesList
        .find(MultiColumnListRow({ content: including(noteTitle), isContainer: true }))
        .absent(),
    );
  },

  // Number of records (in any app) the note is assigned to
  verifyAssignmentsCount(noteTitle, count) {
    cy.expect(
      notesList
        .find(MultiColumnListRow({ content: including(noteTitle), isContainer: true }))
        .find(MultiColumnListCell({ column: '# of assignments' }))
        .has({ content: String(count) }),
    );
  },

  closeModalWithX() {
    cy.do(assignUnassignModal.dismiss());
  },

  verifyDesiredNoteIsShown(noteTitle) {
    cy.expect(notesList.exists());
    cy.do([
      notesList
        .find(MultiColumnListRow({ content: including(noteTitle), isContainer: true }))
        .exists(),
    ]);
  },

  clickCheckboxForNote(noteTitle) {
    cy.expect(notesList.exists());
    cy.do([
      notesList
        .find(MultiColumnListRow({ content: including(noteTitle), isContainer: true }))
        .find(assignNoteCheckbox)
        .click(),
    ]);
  },

  verifyNoteCheckbox(noteTitle, isChecked = false) {
    cy.expect(notesList.exists());
    if (isChecked) {
      cy.expect(
        notesList
          .find(MultiColumnListRow({ content: including(noteTitle), isContainer: true }))
          .find(assignNoteCheckbox)
          .has({ checked: true }),
      );
    } else {
      cy.expect(
        notesList
          .find(MultiColumnListRow({ content: including(noteTitle), isContainer: true }))
          .find(assignNoteCheckbox)
          .has({ checked: false }),
      );
    }
  },

  clickCancelButton() {
    cy.expect(cancelButton.exists());
    cy.do(cancelButton.click());
  },

  clickSaveButton() {
    cy.expect(saveButton.exists());
    cy.do(saveButton.click());
  },

  selectAssignedNoteStatusCheckbox() {
    cy.do(asignedCheckbox.checkIfNotSelected());
    cy.expect(asignedCheckbox.has({ checked: true }));
  },

  verifyNoteCheckboxDisabled(noteTitle) {
    cy.expect(notesList.exists());
    cy.expect(
      notesList
        .find(MultiColumnListRow({ content: including(noteTitle), isContainer: true }))
        .find(assignNoteCheckbox)
        .has({ disabled: true }),
    );
  },

  selectNoteType(noteTypeName) {
    cy.do([
      noteTypeMultiSelect.open(),
      MultiSelectMenu().find(MultiSelectOption(noteTypeName)).click(),
    ]);
    cy.wait(500);
  },

  clickTitleColumnHeader() {
    cy.do(notesList.find(MultiColumnListHeader('Title')).click());
    cy.wait(500);
  },

  verifyNotesSortedByTitle(sortOrder) {
    cy.expect(notesList.find(MultiColumnListHeader('Title')).has({ sort: sortOrder }));
  },

  verifyColumnIsNotSortable(columnName) {
    cy.expect(notesList.find(MultiColumnListHeader(columnName)).has({ sortable: false }));
  },

  clickColumnHeader(columnName) {
    cy.do(notesList.find(MultiColumnListHeader(columnName)).clickElement());
    cy.wait(500);
  },
};
