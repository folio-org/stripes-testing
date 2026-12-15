import { HTML, including } from '@interactors/html';

import {
  Button,
  TextField,
  Modal,
  MultiColumnListCell,
  MultiColumnListRow,
  matching,
} from '../../../../interactors';

const changeDueDateModal = Modal('Change due date');

export default {
  fillDate(dateString) {
    cy.expect(TextField('Date').exists());
    // dateString format MM/DD/YYYY
    cy.do(TextField('Date').fillIn(dateString));
    // wait is necessary because TextField fills very quickly
    cy.wait(1000);
  },
  fillTime(timeString) {
    // timeString format h:mm AM/PM, e.g. "08:45 PM"
    cy.do(changeDueDateModal.find(TextField({ name: 'time' })).fillIn(timeString));
    cy.wait(500);
  },
  confirmTimeInTimepicker() {
    // Opens the time picker and clicks 'Set time' without changing the time.
    // Required to activate the 'Save and close' button after date/time is filled in.
    cy.do(changeDueDateModal.find(Button({ ariaLabel: 'Show/hide timepicker' })).click());
    cy.do(Button('Set time').click());
  },
  verifyWarning(textString) {
    cy.expect(HTML(textString).exists());
  },
  verifyChangeDueDateForm(data) {
    cy.expect([
      changeDueDateModal.exists(),
      changeDueDateModal
        .find(MultiColumnListCell({ column: 'Title' }))
        .has({ content: data.title }),
      changeDueDateModal
        .find(MultiColumnListCell({ column: 'Item status' }))
        .has({ content: data.itemStatus }),
      changeDueDateModal
        .find(MultiColumnListCell({ column: 'Barcode' }))
        .has({ content: data.itemBarcode }),
    ]);
  },
  saveAndClose(secondaryClose = true) {
    cy.do(Modal().find(Button('Save and close')).click());
    if (secondaryClose) {
      cy.do(Modal().find(Button('Close')).click());
    }
  },
  clickCloseButton() {
    cy.do([Modal().find(Button('Close')).click()]);
  },
  clickSaveAndCloseButton() {
    cy.do([Modal().find(Button('Save and close')).click()]);
  },
  verifyRequestsCount(contentValue) {
    cy.expect(MultiColumnListCell({ content: contentValue }).exists());
  },
  verifyLoans(loans) {
    loans.forEach((loan) => {
      cy.expect(
        Modal()
          .find(MultiColumnListRow({ text: matching(loan.itemBarcode), isContainer: false }))
          .find(MultiColumnListCell({ column: 'Item status' }))
          .has({ content: loan.status }),
      );
    });
  },
  verifyDueDateChangedAlerts(loans) {
    loans.forEach((loan) => {
      cy.expect(
        Modal()
          .find(MultiColumnListRow({ text: matching(loan.itemBarcode), isContainer: false }))
          .find(MultiColumnListCell({ column: 'Alert details' }))
          .has({ content: including(loan.alerts) }),
      );
    });
  },
};
