import {
  Button,
  EditableListRow,
  Modal,
  MultiColumnListCell,
  MultiColumnListHeader,
  NavListItem,
  Pane,
  TextField,
} from '../../../../../../interactors';
import InteractorsTools from '../../../../utils/interactorsTools';
import uuid from 'uuid';

const rootPane = Pane('Custom links');
const newButton = Button('New');
const saveButton = Button('Save');

function getRowIndex(element) {
  const rowNumber = element.parentElement.parentElement.getAttribute('data-row-index');
  return Number(rowNumber.slice(4));
}

export default {
  waitLoading() {
    const headers = ['Name', 'Link text', 'Link', 'Show', 'Actions'];
    const emptyStateText = 'There are no Custom links';

    cy.get('#controlled-vocab-pane')
      .should(($pane) => {
        const paneText = $pane.text();
        const headerTexts = [...$pane.find('[role="columnheader"]')].map((header) =>
          header.textContent.trim(),
        );
        const hasTableHeaders = headers.every((header) => headerTexts.includes(header));

        expect(paneText.includes(emptyStateText) || hasTableHeaders).to.be.true;
      })
      .then(($pane) => {
        if ($pane.text().includes(emptyStateText)) {
          cy.expect(rootPane.find(newButton).exists());
          return;
        }

        headers.forEach((header) => {
          cy.expect(rootPane.find(MultiColumnListHeader(header)).exists());
        });
      });
  },

  choose() {
    cy.do([NavListItem('Custom links').click(), rootPane.exists()]);
  },

  verifyNewButtonEnabled() {
    cy.expect(rootPane.find(newButton).has({ disabled: false }));
  },

  create({ name, linkText, link }) {
    cy.do(rootPane.find(newButton).click());
    cy.get('#controlled-vocab-pane input[name$=".name"]')
      .last()
      .clear()
      .type(name, { parseSpecialCharSequences: false });
    cy.get('#controlled-vocab-pane input[name$=".linkText"]')
      .last()
      .clear()
      .type(linkText, { parseSpecialCharSequences: false });
    cy.get('#controlled-vocab-pane input[name$=".link"]')
      .last()
      .clear()
      .type(link, { parseSpecialCharSequences: false });
    cy.get('#controlled-vocab-pane input[name$=".show"]').last().check({ force: true });
    cy.do(rootPane.find(saveButton).click());
  },

  verifyCreated(name) {
    cy.expect(MultiColumnListCell({ content: name }).exists());
  },

  verifyTableColumns() {
    const headers = ['Name', 'Link text', 'Link', 'Show', 'Last updated', 'Actions'];

    cy.get('#controlled-vocab-pane [role="columnheader"]').then(($headers) => {
      const headerTexts = [...$headers].map((header) => header.textContent.trim());
      headers.forEach((header) => expect(headerTexts).to.include(header));
    });
  },

  editName(oldName, newName) {
    cy.do(
      MultiColumnListCell({ content: oldName }).perform((element) => {
        const rowIndex = getRowIndex(element);
        const row = EditableListRow({ index: rowIndex });

        cy.do([
          row.find(Button({ icon: 'edit' })).click(),
          TextField({ name: `items[${rowIndex}].name` }).fillIn(newName),
          rootPane.find(saveButton).click(),
        ]);
      }),
    );
  },

  verifyUpdated(newName) {
    cy.expect(MultiColumnListCell({ content: newName }).exists());
  },

  updateLink(name, link) {
    cy.do(
      MultiColumnListCell({ content: name }).perform((element) => {
        const rowIndex = getRowIndex(element);

        cy.do(
          EditableListRow({ index: rowIndex })
            .find(Button({ icon: 'edit' }))
            .click(),
        );
        cy.get(`#controlled-vocab-pane input[name="items[${rowIndex}].link"]`)
          .clear()
          .type(link, { parseSpecialCharSequences: false });
        cy.do(rootPane.find(saveButton).click());
      }),
    );
  },

  delete(name) {
    cy.do(
      MultiColumnListCell({ content: name }).perform((element) => {
        const rowIndex = getRowIndex(element);
        cy.do(
          EditableListRow({ index: rowIndex })
            .find(Button({ icon: 'trash' }))
            .click(),
        );
      }),
    );
    cy.do(Modal().find(Button('Delete')).click());
  },

  verifyDeleted(name) {
    cy.expect(MultiColumnListCell({ content: name }).absent());
  },

  verifySuccessToast(name) {
    InteractorsTools.checkCalloutContainsMessage(name);
  },

  createViaApi({ name, linkText, link, show = true, source = 'consortium' }) {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'instance-custom-links',
        isDefaultSearchParamsRequired: false,
        body: {
          id: uuid(),
          name,
          linkText,
          link,
          show,
          source,
        },
      })
      .then(({ body }) => body);
  },

  createSharedViaApi({ name, linkText, link, show = true }, consortiaId) {
    const id = uuid();
    const payload = { id, name, linkText, link, show, source: 'local' };

    return cy
      .okapiRequest({
        method: 'POST',
        path: `consortia/${consortiaId}/sharing/settings`,
        body: {
          url: '/instance-custom-links',
          settingId: id,
          payload,
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(() => payload);
  },

  getViaApi(searchParams = {}) {
    return cy
      .okapiRequest({
        path: 'instance-custom-links',
        searchParams,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body.instanceCustomLinks);
  },

  deleteViaApi(id) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `instance-custom-links/${id}`,
      isDefaultSearchParamsRequired: false,
      failOnStatusCode: false,
    });
  },
};
