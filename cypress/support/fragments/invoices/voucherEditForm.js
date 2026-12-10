import { Button, including, PaneHeader, TextField } from '../../../../interactors';
import InteractorsTools from '../../utils/interactorsTools';

const saveAndCloseButton = Button('Save & close');
const voucherNumberField = TextField('Voucher number');

export default {
  verifyFormOpened({ invoiceNumber, voucherNumber }) {
    cy.expect([
      PaneHeader({ title: including(`Vendor invoice number - ${invoiceNumber}`) }).exists(),
      PaneHeader({ subtitle: including(`Voucher number - ${voucherNumber}`) }).exists(),
      voucherNumberField.has({ value: voucherNumber }),
      saveAndCloseButton.has({ disabled: true }),
    ]);
  },
  fillVoucherNumber(voucherNumber) {
    cy.do(voucherNumberField.fillIn(voucherNumber));
  },
  clickSaveAndClose() {
    cy.do(saveAndCloseButton.click());
    InteractorsTools.checkCalloutMessage('Voucher has been successfully saved');
  },
};
