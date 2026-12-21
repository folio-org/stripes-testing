import { REQUEST_METHOD } from '../../../constants';
import {
  Button,
  MultiColumnListCell,
  MultiColumnListRow,
  PaneHeader,
  including,
  Spinner,
  Pane,
} from '../../../../../interactors';

export const reasonsActions = {
  edit: 'edit',
  trash: 'trash',
};
export default {
  waitLoading() {
    cy.expect(PaneHeader('Departments').exists());
    this.verifySpinnerAbsent();
  },

  verifySpinnerAbsent() {
    cy.expect(Pane('Departments').find(Spinner()).absent());
  },

  getViaApi: (searchParams) => {
    return cy
      .okapiRequest({
        path: 'departments',
        searchParams,
      })
      .then((response) => response.body.departments);
  },

  createViaApi: (body) => {
    return cy
      .okapiRequest({
        method: REQUEST_METHOD.POST,
        path: 'departments',
        isDefaultSearchParamsRequired: false,
        body,
      })
      .then((response) => response.body.id);
  },

  deleteViaApi: (id, { failOnStatusCode = false } = {}) => {
    return cy.okapiRequest({
      method: REQUEST_METHOD.DELETE,
      path: `departments/${id}`,
      isDefaultSearchParamsRequired: false,
      failOnStatusCode,
    });
  },

  verifyDepartmentsInTheList({ name, code = '', actions = [] }) {
    const row = MultiColumnListRow({ content: including(name), isContainer: true });
    const actionsCell = MultiColumnListCell({ columnIndex: 4 });
    cy.expect([
      row.exists(),
      row.find(MultiColumnListCell({ columnIndex: 1, content: code })).exists(),
    ]);
    if (actions.length === 0) {
      cy.expect(row.find(actionsCell).has({ content: '' }));
    } else {
      Object.values(reasonsActions).forEach((action) => {
        const buttonSelector = row.find(actionsCell).find(Button({ icon: action }));
        if (actions.includes(action)) {
          cy.expect(buttonSelector.exists());
        } else {
          cy.expect(buttonSelector.absent());
        }
      });
    }
  },

  verifyGroupAbsentInTheList({ name }) {
    const row = MultiColumnListRow({ content: including(name) });
    cy.expect(row.absent());
  },

  clickEditButtonForGroup(name) {
    const row = MultiColumnListRow({ content: including(name), isContainer: true });
    const actionsCell = MultiColumnListCell({ columnIndex: 4 });
    cy.do(
      row
        .find(actionsCell)
        .find(Button({ icon: 'edit' }))
        .click(),
    );
    cy.wait(1000);
  },

  clickTrashButtonForGroup(name) {
    const row = MultiColumnListRow({ content: including(name), isContainer: true });
    const actionsCell = MultiColumnListCell({ columnIndex: 4 });
    cy.do([
      row
        .find(actionsCell)
        .find(Button({ icon: 'trash' }))
        .click(),
      Button('Delete').click(),
    ]);
    cy.wait(1000);
  },
};
