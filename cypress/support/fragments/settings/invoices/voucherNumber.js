import uuid from 'uuid';

import { Button, Checkbox, KeyValue, TextField } from '../../../../../interactors';
import InvoiceStorageSettings from '../../invoices/invoiceStorageSettings';
import InteractorsTools from '../../../utils/interactorsTools';

const VOUCHER_NUMBER_SETTING_KEY = 'voucherNumber';

const saveButton = Button('Save');
const resetSequenceButton = Button('Reset sequence');
const prefixField = TextField('Prefix');
const startingNumberField = TextField('Starting number');
const allowVoucherNumberEditCheckbox = Checkbox('Allow voucher number to be edited');
const firstNumberInSequence = KeyValue('First number in sequence');

export default {
  verifySettingsForm() {
    cy.expect([
      prefixField.exists(),
      startingNumberField.exists(),
      resetSequenceButton.exists(),
      allowVoucherNumberEditCheckbox.exists(),
    ]);
  },

  fillPrefix(prefix) {
    cy.do(prefixField.fillIn(prefix));
  },

  checkAllowVoucherNumberToBeEdited() {
    cy.do(allowVoucherNumberEditCheckbox.checkIfNotSelected());
  },

  saveSettings() {
    cy.do(saveButton.click());
    InteractorsTools.checkCalloutMessage('Setting was successfully updated.');
  },

  resetSequence(startingNumber) {
    cy.do([startingNumberField.fillIn(startingNumber), resetSequenceButton.click()]);
  },

  verifyFirstNumberInSequence(startingNumber) {
    cy.expect(firstNumberInSequence.has({ value: startingNumber }));
  },

  resetSequenceStartViaApi(startNumber = 0) {
    return cy.okapiRequest({
      method: 'POST',
      path: `voucher/voucher-number/start/${startNumber}`,
      isDefaultSearchParamsRequired: false,
    });
  },
  setAllowVoucherNumberEditViaApi(allowVoucherNumberEdit) {
    InvoiceStorageSettings.getSettingsViaApi({ key: VOUCHER_NUMBER_SETTING_KEY }).then(
      (settings) => {
        const value = JSON.stringify({ allowVoucherNumberEdit });

        if (settings?.length) {
          InvoiceStorageSettings.updateSettingViaApi({ ...settings[0], value });
        } else {
          InvoiceStorageSettings.createSettingViaApi({
            id: uuid(),
            key: VOUCHER_NUMBER_SETTING_KEY,
            value,
          });
        }
      },
    );
  },
};
