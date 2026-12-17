import { Button, Checkbox, Modal } from '../../../../../interactors';

const modalTitle = 'Route for delivery request';
const routeForDeliveryModal = Modal(modalTitle);
const closeButton = Button({ icon: 'times' });
const modalCheckbox = routeForDeliveryModal.find(Checkbox('Print slip'));

export default {
  verifyModalTitle: () => {
    cy.expect(routeForDeliveryModal.exists());
  },

  verifySelectedCheckboxPrintSlip: () => {
    cy.expect(modalCheckbox.is({ disabled: false, checked: true }));
  },

  unselectCheckboxPrintSlip: () => {
    cy.do(modalCheckbox.click());
  },

  closeModal: () => {
    cy.do(routeForDeliveryModal.find(closeButton).click());
    cy.wait(500);
    cy.expect(routeForDeliveryModal.absent());
  },

  closeAndCheckOut: () => {
    cy.do(routeForDeliveryModal.find(Button('Close and check out')).click());
    cy.wait(500);
    cy.expect(routeForDeliveryModal.absent());
  },
};
