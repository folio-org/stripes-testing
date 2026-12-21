import {
  Accordion,
  Button,
  MetaSection,
  PaneHeader,
  RichEditor,
  Select,
  TextField,
  including,
} from '../../../../interactors';

export default class ExistingNoteEdit {
  static #rootCss = 'section[id=noteForm]';
  // Quill (Trillium) and TipTap (master) both render the text as <p> in a contenteditable element
  static #detailsCss = `${this.#rootCss} [contenteditable=true]>p`;

  static #noteTypeSelect = Select('Note type');
  static #titleTextField = TextField('Note title*');
  static #detailsTextField = RichEditor({ id: 'note-details-field' });

  static #saveButton = Button('Save & close');
  static #cancelButton = Button({ id: 'clickable-cancel' });
  static #closeButton = PaneHeader({ id: 'paneHeadernotes-form' }).find(Button({ icon: 'times' }));
  static #generalInformationAccordion = Accordion({ id: 'noteForm' });
  static #assignedAccordion = Accordion({ id: 'assigned' });

  static verifyEditFormHeader(noteTitle) {
    cy.expect(PaneHeader({ title: `Edit: ${noteTitle}` }).exists());
  }

  // General information (open) with the metadata accordion closed, Assigned accordion closed
  static verifyEditFormAccordions() {
    cy.expect([
      this.#generalInformationAccordion.has({ open: true }),
      this.#generalInformationAccordion.has({ content: including('Record last updated') }),
      MetaSection().has({ open: false }),
      this.#assignedAccordion.exists(),
      this.#assignedAccordion.has({ open: false }),
    ]);
  }

  static verifyEditFormFields({ type, title, details }) {
    cy.expect([
      this.#noteTypeSelect.exists(),
      this.#noteTypeSelect.has({ checkedOptionText: type }),
      this.#titleTextField.has({ value: title }),
      this.#detailsTextField.exists(),
      this.#detailsTextField.has({ value: including(details) }),
    ]);
  }

  static verifyNoteTypeOptions(noteTypes) {
    noteTypes.forEach((noteType) => {
      cy.expect(this.#noteTypeSelect.has({ content: including(noteType) }));
    });
  }

  // "Save & close" is disabled until the form is changed
  static verifyFooterButtons() {
    cy.expect(this.#cancelButton.exists());
    cy.expect(this.#saveButton.has({ disabled: true }));
  }

  static verifyCloseButtonExists() {
    cy.expect(this.#closeButton.exists());
  }

  static clickCancel() {
    cy.do(this.#cancelButton.click());
    cy.expect(this.#titleTextField.absent());
  }

  static clickClose() {
    cy.do(this.#closeButton.click());
    cy.expect(this.#titleTextField.absent());
  }

  static get rootCss() {
    return this.#rootCss;
  }

  static fillNoteFields(note) {
    if (note.type) {
      cy.do(this.#noteTypeSelect.choose(note.type));
    }
    cy.do([this.#titleTextField.fillIn(note.title), this.#detailsTextField.fillIn(note.details)]);
  }

  static changeNoteType(noteType) {
    cy.do(this.#noteTypeSelect.choose(noteType));
  }

  static saveNote() {
    cy.do(this.#saveButton.click());
  }

  static waitLoading() {
    cy.get(this.#rootCss).should('be.visible');
    cy.get(this.#detailsCss).should('be.visible');
  }
}
