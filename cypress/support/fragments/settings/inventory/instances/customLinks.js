import {
  Button,
  EditableListRow,
  Modal,
  MultiColumnListCell,
  MultiColumnListRow,
  MultiColumnListHeader,
  NavListItem,
  Pane,
  TextField,
  including,
} from '../../../../../../interactors';
import InteractorsTools from '../../../../utils/interactorsTools';
import uuid from 'uuid';

const rootPane = Pane('Custom links');
const newButton = Button('New');
// TODO: UIIN-3746 - "Custom" is capitalized in the modal title; fix when the bug is fixed
const deleteModal = Modal('Delete Custom link');
const saveButton = Button('Save');
const cancelButton = Button('Cancel');
// the "Show" cell of a link with Show enabled: <svg class="... icon-check-circle ..."> in the cell
const showIconSelector = '[data-testid="formatter-column-show"] svg.icon-check-circle';
const columns = {
  name: 'Name',
  linkText: 'Link text',
  link: 'Link',
  show: 'Show',
  lastUpdated: 'Last updated',
  actions: 'Actions',
};
// without "Actions": the user can only view the links
const readOnlyColumns = [
  columns.name,
  columns.linkText,
  columns.link,
  columns.show,
  columns.lastUpdated,
];
const editableColumns = [
  columns.name,
  columns.linkText,
  columns.link,
  columns.show,
  columns.actions,
];
const allColumns = [...readOnlyColumns, columns.actions];

// the new row is always the first one in the table (index 0)
const newRowIndex = 0;
const newRowInputs = {
  name: `#controlled-vocab-pane input[name="items[${newRowIndex}].name"]`,
  linkText: `#controlled-vocab-pane input[name="items[${newRowIndex}].linkText"]`,
  link: `#controlled-vocab-pane input[name="items[${newRowIndex}].link"]`,
  show: `#controlled-vocab-pane input[name="items[${newRowIndex}].show"]`,
};

// only one row is editable at a time, so its inputs are found without the row index
const editedRowInputs = {
  name: '#controlled-vocab-pane input[name$=".name"]',
  linkText: '#controlled-vocab-pane input[name$=".linkText"]',
  link: '#controlled-vocab-pane input[name$=".link"]',
};

function getRowIndex(element) {
  const rowNumber = element.parentElement.parentElement.getAttribute('data-row-index');
  return Number(rowNumber.slice(4));
}

export default {
  // isReadOnly: the user can only view the links, so there is no "Actions" column
  waitLoading({ isReadOnly = false } = {}) {
    const headers = isReadOnly ? readOnlyColumns : editableColumns;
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

  verifyNewButtonAbsent() {
    cy.expect(rootPane.find(newButton).absent());
  },

  verifyNewButtonEnabled() {
    cy.expect(rootPane.find(newButton).has({ disabled: false }));
  },

  clickNew() {
    cy.do(rootPane.find(newButton).click());
  },

  // new row: editable "Name", "Link text" and "Link", "Show" is checked by default,
  // "Cancel" and "Save" buttons are in the "Actions" column
  verifyNewRow() {
    cy.get(newRowInputs.name).should('be.visible').and('have.value', '');
    cy.get(newRowInputs.linkText).should('be.visible').and('have.value', '');
    cy.get(newRowInputs.link).should('be.visible').and('have.value', '');
    cy.get(newRowInputs.show).should('be.checked');
    cy.expect([rootPane.find(cancelButton).exists(), rootPane.find(saveButton).exists()]);
  },

  fillNewRow({ name, linkText, link, show = true }) {
    cy.get(newRowInputs.name).clear().type(name, { parseSpecialCharSequences: false });
    cy.get(newRowInputs.linkText).clear().type(linkText, { parseSpecialCharSequences: false });
    cy.get(newRowInputs.link).clear().type(link, { parseSpecialCharSequences: false });
    if (show) {
      cy.get(newRowInputs.show).check({ force: true });
    } else {
      cy.get(newRowInputs.show).uncheck({ force: true });
    }
  },

  saveNewRow() {
    cy.do(rootPane.find(saveButton).click());
  },

  create({ name, linkText, link }) {
    this.clickNew();
    this.fillNewRow({ name, linkText, link });
    this.saveNewRow();
  },

  // values of the saved row; "Show" is displayed as an icon, not as a checkbox
  verifyRowValues({ name, linkText, link, show = true, lastUpdated = [] }) {
    const row = MultiColumnListRow({ content: including(name), isContainer: false });
    cy.expect([
      row.exists(),
      row.find(MultiColumnListCell({ column: columns.name, content: name })).exists(),
      row.find(MultiColumnListCell({ column: columns.linkText, content: linkText })).exists(),
      row.find(MultiColumnListCell({ column: columns.link, content: including(link) })).exists(),
    ]);
    lastUpdated.forEach((text) => {
      cy.expect(
        row
          .find(MultiColumnListCell({ column: columns.lastUpdated, content: including(text) }))
          .exists(),
      );
    });
    cy.contains('#controlled-vocab-pane [role="row"]', name)
      .find(showIconSelector)
      .should(show ? 'exist' : 'not.exist');
  },

  // saved row is read-only (no inputs), no edit and delete icons
  verifySavedRowReadOnly(rowValues) {
    const row = MultiColumnListRow({ content: including(rowValues.name), isContainer: false });
    this.verifyRowValues(rowValues);
    cy.expect([
      row.find(Button({ icon: 'edit' })).absent(),
      row.find(Button({ icon: 'trash' })).absent(),
    ]);
    cy.get(newRowInputs.name).should('not.exist');
  },

  // icons in the "Actions" column of the link row
  verifyRowActionIcons(name, { isEditShown, isDeleteShown }) {
    const row = MultiColumnListRow({ content: including(name), isContainer: false });
    cy.expect([
      isEditShown
        ? row.find(Button({ icon: 'edit' })).exists()
        : row.find(Button({ icon: 'edit' })).absent(),
      isDeleteShown
        ? row.find(Button({ icon: 'trash' })).exists()
        : row.find(Button({ icon: 'trash' })).absent(),
    ]);
  },

  clickEditIcon(name) {
    cy.do(
      MultiColumnListCell({ content: name }).perform((element) => {
        const rowIndex = getRowIndex(element);

        cy.do(
          EditableListRow({ index: rowIndex })
            .find(Button({ icon: 'edit' }))
            .click(),
        );
      }),
    );
  },

  // the row is in the inline editing state: fields are inputs, "Cancel" and "Save" are shown,
  // "Save" is disabled until a change is made
  verifyEditableRow() {
    cy.get(editedRowInputs.name).should('be.visible');
    cy.get(editedRowInputs.linkText).should('be.visible');
    cy.get(editedRowInputs.link).should('be.visible');
    cy.expect([
      rootPane.find(cancelButton).exists(),
      rootPane.find(saveButton).has({ disabled: true }),
    ]);
  },

  fillEditedRow({ linkText, link }) {
    if (linkText) {
      cy.get(editedRowInputs.linkText).clear().type(linkText, { parseSpecialCharSequences: false });
    }
    if (link) {
      cy.get(editedRowInputs.link).clear().type(link, { parseSpecialCharSequences: false });
    }
  },

  saveEditedRow() {
    cy.do(rootPane.find(saveButton).click());
  },

  cancelEditedRow() {
    cy.do(rootPane.find(cancelButton).click());
  },

  verifyCreated(name) {
    cy.expect(MultiColumnListCell({ content: name }).exists());
  },

  verifyTableColumns() {
    const headers = allColumns;

    cy.get('#controlled-vocab-pane [role="columnheader"]').then(($headers) => {
      const headerTexts = [...$headers].map((header) => header.textContent.trim());
      headers.forEach((header) => expect(headerTexts).to.include(header));
    });
  },

  // read-only mode: the "Actions" column (edit and delete buttons) is not shown
  verifyReadOnlyTableColumns() {
    cy.get('#controlled-vocab-pane [role="columnheader"]').should(($headers) => {
      const headerTexts = [...$headers].map((header) => header.textContent.trim());
      readOnlyColumns.forEach((header) => expect(headerTexts).to.include(header));
      expect(headerTexts).to.not.include(columns.actions);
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

  clickDeleteIcon(name) {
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
  },

  // header "Delete custom link", body "The custom link <name> will be deleted.",
  // buttons "Cancel" and "Delete"
  // TODO: UIIN-3746 - "Custom" is capitalized in the header ("Delete Custom link") and in the body
  // ("The Custom link <name> will be deleted."); fix the texts when the bug is fixed
  verifyDeleteConfirmationModal(name) {
    cy.expect([
      deleteModal.exists(),
      deleteModal.has({ message: `The Custom link ${name} will be deleted.` }),
      deleteModal.find(cancelButton).exists(),
      deleteModal.find(Button('Delete')).exists(),
    ]);
  },

  cancelDeletion() {
    cy.do(deleteModal.find(cancelButton).click());
    cy.expect(deleteModal.absent());
  },

  confirmDeletion() {
    cy.do(deleteModal.find(Button('Delete')).click());
    cy.expect(deleteModal.absent());
  },

  delete(name) {
    this.clickDeleteIcon(name);
    cy.do(Modal().find(Button('Delete')).click());
  },

  // there is no edit (pencil) icon on any row
  verifyNoEditIcons() {
    cy.expect(rootPane.find(Button({ icon: 'edit' })).absent());
  },

  // TODO: UIIN-3730 - the message differs from the expected one ("The custom link <name> was
  // successfully deleted."): "Custom" is capitalized and there is no period at the end;
  // fix the template when the bug is fixed
  verifyDeleteToast(name) {
    InteractorsTools.checkCalloutContainsMessage(
      `The Custom link ${name} was successfully deleted`,
    );
  },

  verifyDeleted(name) {
    cy.expect(MultiColumnListCell({ content: name }).absent());
  },

  // action: 'created' | 'updated' | 'deleted' - the full message is checked,
  // without action only the link name is checked
  // TODO: UIIN-3730 - the message differs from the expected one ("The custom link <name> was
  // successfully <action>."): "Custom" is capitalized and there is no period at the end;
  // fix the template when the bug is fixed
  verifySuccessToast(name, action) {
    InteractorsTools.checkCalloutContainsMessage(
      action ? `The Custom link ${name} was successfully ${action}` : name,
    );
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
