import { Button, Modal, including } from '../../../../../interactors';
import InvoiceView from '../invoiceView';

const differentCurrencyConfirmationModal = Modal({
  id: 'invoice-line-currency-confirmation',
});
const cancelButton = differentCurrencyConfirmationModal.find(Button('Cancel'));
const confirmButton = differentCurrencyConfirmationModal.find(Button('Confirm'));
const message =
  'You are adding one or more purchase order lines that are in a different currency than the one identified on this invoice. If you would still like to add these please click confirm. Note: The cost will be recorded in the currency identified on the invoice.';
// shown in the invoice form when the currency differs from the one in the related PO line
const invoiceCurrencyChangeModal = Modal({ id: 'confirm-currency-change-modal' });
const invoiceCurrencyChangeCancelButton = invoiceCurrencyChangeModal.find(Button('Cancel'));
const invoiceCurrencyChangeConfirmButton = invoiceCurrencyChangeModal.find(Button('Confirm'));
const invoiceCurrencyChangeMessage =
  'You are changing the currency of this invoice but the amounts are not being exchanged from the POL currency to the new invoice currency. If you would still like proceed please click confirm.';

export default {
  verifyInvoiceCurrencyChangeModalView() {
    cy.expect([
      invoiceCurrencyChangeModal.has({ message: including(invoiceCurrencyChangeMessage) }),
      invoiceCurrencyChangeCancelButton.has({ disabled: false, visible: true }),
      invoiceCurrencyChangeConfirmButton.has({ disabled: false, visible: true }),
    ]);
  },

  cancelInvoiceCurrencyChange() {
    cy.do(invoiceCurrencyChangeCancelButton.click());
    cy.expect(invoiceCurrencyChangeModal.absent());
  },

  confirmInvoiceCurrencyChange() {
    cy.do(invoiceCurrencyChangeConfirmButton.click());
    cy.expect(invoiceCurrencyChangeModal.absent());
  },

  verifyModalView() {
    cy.expect([
      differentCurrencyConfirmationModal.has({
        header: 'Confirmation',
      }),
      differentCurrencyConfirmationModal.has({
        message: including(message),
      }),
      cancelButton.has({ disabled: false, visible: true }),
      confirmButton.has({ disabled: false, visible: true }),
    ]);
  },

  closeModal() {
    cy.do(cancelButton.click());
    cy.expect(differentCurrencyConfirmationModal.absent());
    InvoiceView.waitLoading();
  },

  clickConfirmButton() {
    cy.do(confirmButton.click());
    cy.expect(differentCurrencyConfirmationModal.absent());
  },
};
