import uuid from 'uuid';
import {
  Button,
  TextField,
  TextArea,
  MultiColumnListCell,
  Checkbox,
  Modal,
  Pane,
  Section,
  HTML,
  including,
} from '../../../../../interactors';
import getRandomPostfix from '../../../utils/stringTools';

const auListPane = Pane({ id: 'pane-ac-units-list' });
const viewCheckbox = Checkbox('View');
const saveAUButton = Button({ id: 'save-ac-unit-button' });
const findUserButton = Button({ id: 'clickable-plugin-find-user' });
const userSearchModal = Modal('Select User');
const searchTextField = TextField({ type: 'search' });
const firstSearchResult = MultiColumnListCell({ row: 0, columnIndex: 0 });
const saveButton = Button('Save');
const trashButton = Button({ icon: 'trash' });
const assignedUsersSection = Section({ id: 'memberships' });
const actionsButton = Button('Actions');
const auPaneDetails = Section({ id: 'pane-ac-units-details' });
const checkboxAll = Checkbox();
const searchButton = Button('Search');
const nameTextField = TextField({ name: 'name' });
const descriptionTextField = TextArea({ name: 'description' });

const getDefaultAcquisitionUnit = ({
  name,
  protectRead = false,
  protectUpdate = true,
  protectCreate = true,
  protectDelete = true,
} = {}) => ({
  protectRead,
  protectUpdate,
  protectCreate,
  protectDelete,
  name: name || `autotest_acq_unit_${getRandomPostfix()}`,
  id: uuid(),
});

export default {
  defaultAcquisitionUnit: {
    name: `AU_${getRandomPostfix()}`,
  },
  getDefaultAcquisitionUnit,
  waitLoading: () => {
    cy.expect(auListPane.exists());
  },

  newAcquisitionUnit: () => {
    cy.do(Button('New').click());
  },

  fillInInfo(AUName) {
    cy.do([nameTextField.fillIn(AUName), viewCheckbox.click(), saveAUButton.click()]);
    this.assignAdmin();
    cy.wait(4000);
  },

  fillInAUInfo: (name) => {
    cy.do([nameTextField.fillIn(name), viewCheckbox.click(), saveAUButton.click()]);
    // need to wait,while page will be loaded after save
    cy.wait(6000);
  },

  assignUser: (userName) => {
    cy.do([
      findUserButton.click(),
      userSearchModal.find(searchTextField).fillIn(userName),
      searchButton.click(),
    ]);
    cy.wait(4000);
    cy.do([
      userSearchModal.find(firstSearchResult).find(checkboxAll).click(),
      userSearchModal.find(saveButton).click(),
    ]);
    cy.wait(4000);
  },

  assignAdmin: () => {
    cy.do([
      findUserButton.click(),
      userSearchModal.find(searchTextField).fillIn(Cypress.env('diku_login')),
      searchButton.click(),
      firstSearchResult.find(checkboxAll).click(),
      userSearchModal.find(saveButton).click(),
    ]);
    cy.wait(4000);
  },

  unAssignUser: (userName, AUName) => {
    cy.do(auListPane.find(Button(AUName)).click());
    cy.contains('div[class*="mclCell-"]', userName)
      .parent('div[class*="mclRow-"]')
      .find('button[icon="trash"]')
      .click();
    cy.wait(2000);
  },

  unAssignAdmin: (AUName) => {
    cy.do([
      auListPane.find(Button(AUName)).click(),
      assignedUsersSection
        .find(MultiColumnListCell({ row: 0, columnIndex: 2 }))
        .find(trashButton)
        .click(),
    ]);
  },

  delete: (AUName) => {
    cy.do([
      auListPane.find(Button(AUName)).click(),
      actionsButton.click(),
      Button('Delete').click(),
      Button('Confirm').click(),
    ]);
  },

  edit: (AUName) => {
    cy.do(auListPane.find(Button(AUName)).click());
    cy.expect(auPaneDetails.find(assignedUsersSection).exists());
    // //Need to wait,while data of Acquisition Unit will be loaded
    cy.wait(5000);
    cy.do(actionsButton.click());
    // //Need to wait,while wright link of Edit button will be loaded
    cy.wait(5000);
    cy.do(Button('Edit').click());
  },

  editAU: () => {
    cy.wait(5000);
    cy.do(actionsButton.click());
    // //Need to wait,while wright link of Edit button will be loaded
    cy.wait(5000);
    cy.do(Button('Edit').click());
  },

  selectAU: (AUName) => {
    cy.do(auListPane.find(Button(AUName)).click());
    cy.expect(auPaneDetails.find(assignedUsersSection).exists());
    // //Need to wait,while data of Acquisition Unit will be loaded
    cy.wait(5000);
  },

  selectViewCheckbox: () => {
    cy.expect(assignedUsersSection.exists());
    cy.do([viewCheckbox.click(), saveAUButton.click()]);
    cy.expect(auPaneDetails.find(assignedUsersSection).exists());
  },

  selectEditCheckbox: () => {
    cy.expect(assignedUsersSection.exists());
    cy.do([Checkbox('Edit').click(), saveAUButton.click()]);
    cy.expect(auPaneDetails.find(assignedUsersSection).exists());
  },

  getAcquisitionUnitViaApi(searchParams) {
    return cy
      .okapiRequest({
        path: 'acquisitions-units/units',
        searchParams,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body);
  },
  createAcquisitionUnitViaApi(acqUnit) {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'acquisitions-units/units',
        body: acqUnit,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body);
  },
  deleteAcquisitionUnitViaApi(acqUnitId, failOnStatusCode) {
    // DELETE only soft-deletes the unit, and mod-invoice still adds soft-deleted units with
    // protectRead=false to invoice search queries (too many of them cause 500 on invoice search).
    // Set protectRead=true first; this step never fails the cleanup.
    return cy
      .okapiRequest({
        path: `acquisitions-units/units/${acqUnitId}`,
        isDefaultSearchParamsRequired: false,
        failOnStatusCode: false,
      })
      .then(({ status, body }) => {
        if (status === 200 && body.protectRead === false) {
          cy.okapiRequest({
            method: 'PUT',
            path: `acquisitions-units/units/${acqUnitId}`,
            body: { ...body, protectRead: true },
            isDefaultSearchParamsRequired: false,
            failOnStatusCode: false,
          });
        }
      })
      .then(() => cy.okapiRequest({
        method: 'DELETE',
        path: `acquisitions-units/units/${acqUnitId}`,
        isDefaultSearchParamsRequired: false,
        failOnStatusCode,
      }));
  },
  assignUserViaApi(userId, acquisitionsUnitId) {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'acquisitions-units/memberships',
        body: {
          acquisitionsUnitId,
          userId,
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((response) => {
        return response.body.id;
      });
  },
  unAssignUserViaApi(membershipId) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `acquisitions-units/memberships/${membershipId}`,
      isDefaultSearchParamsRequired: false,
    });
  },

  clickActionsButton: () => {
    cy.do(actionsButton.click());
  },

  checkDeleteButtonDisabled: (isDisabled = true) => {
    cy.expect(Button(including('Delete')).has({ disabled: isDisabled, visible: true }));
  },

  clickDeleteOption: () => {
    cy.do(Button('Delete').click());
  },

  clickCancelInDeleteModal: () => {
    cy.do(Modal('Delete acquisition unit').find(Button('Cancel')).click());
  },

  clickConfirmInDeleteModal: () => {
    cy.do(Modal('Delete acquisition unit').find(Button('Confirm')).click());
  },

  checkAcquisitionUnitDeleted: (auName) => {
    cy.expect(auListPane.find(Button(auName)).absent());
  },

  checkDeleteModalAppears: () => {
    cy.expect(Modal('Delete acquisition unit').exists());
  },

  checkNoAssignedUsers: () => {
    cy.expect(assignedUsersSection.find(HTML('The list contains no items')).exists());
  },

  verifyNewButtonAbsent: () => {
    cy.expect(Button('New').absent());
  },

  verifyActionsButtonAbsent: () => {
    cy.expect(actionsButton.absent());
  },

  verifyAssignUsersButtonAbsent: () => {
    cy.expect(findUserButton.absent());
  },

  verifyDeleteIconAbsent: () => {
    cy.expect(assignedUsersSection.find(trashButton).absent());
  },

  collapseAll: () => {
    cy.do(Button('Collapse all').click());
  },

  expandAll: () => {
    cy.do(Button('Expand all').click());
  },

  verifyCollapseExpandAll: (isCollapsed = true) => {
    if (isCollapsed) {
      cy.expect([Button('Expand all').exists(), Button('Collapse all').absent()]);
    } else {
      cy.expect([Button('Collapse all').exists(), Button('Expand all').absent()]);
    }
  },

  fillDescription: (description) => {
    cy.do(descriptionTextField.fillIn(description));
  },

  verifyDescriptionValue: (description) => {
    cy.expect(descriptionTextField.has({ value: description }));
  },

  verifyDescriptionInDetailsPane: (description) => {
    cy.expect(auPaneDetails.find(HTML(including(description))).exists());
  },

  clickEditOption: () => {
    cy.do(Button('Edit').click());
  },

  clickSaveButton: () => {
    cy.do(saveAUButton.click());
  },

  verifyDescriptionFieldExists: () => {
    cy.expect(descriptionTextField.exists());
  },

  verifyDescriptionFieldEmpty: () => {
    cy.expect(descriptionTextField.has({ value: '' }));
  },

  fillName: (name) => {
    cy.do(nameTextField.fillIn(name));
  },

  getAcquisitionUnitIdFromUrl: () => {
    return cy.url().then((url) => {
      const parts = url.split('/');
      const idIndex = parts.findIndex((part) => part === 'acquisition-units') + 1;
      return parts[idIndex];
    });
  },

  verifyAssignedUsersAccordion: () => {
    cy.expect(auPaneDetails.find(assignedUsersSection).exists());
  },

  verifyAssignedUsersTableContainsText: (content, usePartialMatch = true) => {
    const cellContent = usePartialMatch ? including(content) : content;
    cy.expect(assignedUsersSection.find(MultiColumnListCell({ content: cellContent })).exists());
  },

  verifyEditAUPage: (auName) => {
    cy.expect(Pane({ title: including(`Edit: ${auName}`) }).exists());
  },

  closeEditAUPage: () => {
    cy.do(Button({ icon: 'times' }).click());
  },

  verifyFocusOnDetailsPane: (auName) => {
    cy.expect(auPaneDetails.find(HTML(including(auName))).exists());
  },
};
