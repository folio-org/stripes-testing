import { including } from '@interactors/html';
import { Button, Checkbox, Pane, TextField } from '../../../../../../interactors';
import InteractorsTools from '../../../../utils/interactorsTools';
import ConfirmShareModal from '../../modal/confirm-share';

const rootPane = Pane({ id: 'consortia-controlled-vocabulary-pane' });
const newButton = Button('New');
const saveButton = Button('Save');

function fillField(fieldName, value) {
  cy.do(TextField({ name: `items[0].${fieldName}` }).fillIn(value));
}

export default {
  waitLoading() {
    cy.expect(rootPane.exists());
  },

  verifyNewButtonEnabled() {
    cy.wait(3000);
    cy.expect(rootPane.find(newButton).has({ disabled: false }));
  },

  createSharedWithAllMembers({ name, linkText, link }) {
    cy.do(rootPane.find(newButton).click());
    fillField('name', name);
    fillField('linkText', linkText);
    fillField('link', link);
    cy.do(rootPane.find(Checkbox('Share')).click());
    cy.do(rootPane.find(saveButton).click());
  },

  keepEditing(name) {
    ConfirmShareModal.waitLoadingConfirmShareToAll(name);
    ConfirmShareModal.clickKeepEditing();
  },

  saveAndConfirmShare(name) {
    cy.do(rootPane.find(saveButton).click());
    this.confirmShareWithAllMembers(name);
  },

  confirmShareWithAllMembers(name) {
    ConfirmShareModal.waitLoadingConfirmShareToAll(name);
    ConfirmShareModal.clickConfirm();
    InteractorsTools.checkCalloutMessage(
      including(`${name} was successfully created for All libraries.`),
    );
  },

  verifySharedLink(name, linkText, link) {
    cy.get('[role="row"]')
      .filter(`:contains("${name}")`)
      .should('exist')
      .and('contain.text', name)
      .and('contain.text', linkText)
      .and('contain.text', link)
      .and('contain.text', 'All');
  },

  verifyColumns() {
    cy.expect([rootPane.find(Button('New')).exists()]);
  },
};
