import {
  Button,
  Card,
  Checkbox,
  KeyValue,
  RepeatableField,
  SearchField,
  Section,
  Select,
  Selection,
  SelectionList,
  TextField,
  Warning,
  including,
  not,
  or,
} from '../../../../interactors';
import {
  ACCOUNT_STATUSES,
  COMMON_BUTTON_LABELS,
  DEFAULT_WAIT_TIME,
  INVOICE_LINE_VIEW_FIELDS,
} from '../../constants';
import InteractorsTools from '../../utils/interactorsTools';
import FinanceHelper from '../finance/financeHelper';
import areYouSureModal from '../settings/bulk-edit/areYouSureModal';
import InvoiceStates from './invoiceStates';

const invoiceLineEditFormRoot = Section({ id: 'pane-invoice-line-form' });
const informationSection = invoiceLineEditFormRoot.find(
  Section({ id: 'invoiceLineForm-information' }),
);
const fundDistributionSection = Section({ id: 'invoiceLineForm-fundDistribution' });

const cancelButtom = Button(COMMON_BUTTON_LABELS.CANCEL);
const saveButton = Button(COMMON_BUTTON_LABELS.SAVE_AND_CLOSE);
const saveAndKeepEditingButton = Button(COMMON_BUTTON_LABELS.SAVE_AND_KEEP_EDITING);
const clearButton = Button({ icon: 'times-circle-solid' });
const polLookUpButton = Button('POL look-up');
const unsavedChangesMessage = 'There are unsaved changes';
const subTotalSelector = '#subTotal';
const adjustmentsField = invoiceLineEditFormRoot.find(RepeatableField({ id: 'adjustments' }));
const getAdjustmentCard = (index) =>
  adjustmentsField.find(Card({ headerStart: `Adjustment ${index + 1}` }));

const infoFields = {
  description: informationSection.find(TextField({ id: 'description' })),
  subscriptionInfo: informationSection.find(TextField({ id: 'subscriptionInfo' })),
  subscriptionStartDate: informationSection.find(TextField({ name: 'subscriptionStart' })),
  subscriptionEndDate: informationSection.find(TextField({ name: 'subscriptionEnd' })),
  releaseEncumbrance: informationSection.find(Checkbox({ name: 'releaseEncumbrance' })),
  quantity: informationSection.find(TextField({ id: 'quantity' })),
  subTotal: informationSection.find(TextField({ id: 'subTotal' })),
  polNumber: informationSection.find(TextField('POL number')),
};

const formFields = {
  [INVOICE_LINE_VIEW_FIELDS.DESCRIPTION]: infoFields.description,
  'POL number': infoFields.polNumber,
  [INVOICE_LINE_VIEW_FIELDS.QUANTITY]: infoFields.quantity,
  [INVOICE_LINE_VIEW_FIELDS.SUB_TOTAL]: infoFields.subTotal,
  'Fund ID': fundDistributionSection.find(Button({ id: 'fundDistributions[0].fundId' })),
  'Expense class': fundDistributionSection.find(
    Button({ id: 'fundDistributions[0].expenseClassId' }),
  ),
};

const accountNumberField = informationSection.find(Selection('Account number'));

const buttons = {
  'Release encumbrance': infoFields.releaseEncumbrance,
  Cancel: cancelButtom,
  [COMMON_BUTTON_LABELS.SAVE_AND_CLOSE]: saveButton,
  [COMMON_BUTTON_LABELS.SAVE_AND_KEEP_EDITING]: saveAndKeepEditingButton,
};

const requiredFields = [
  { fieldName: INVOICE_LINE_VIEW_FIELDS.DESCRIPTION, type: TextField },
  { fieldName: INVOICE_LINE_VIEW_FIELDS.QUANTITY, type: TextField },
  { fieldName: INVOICE_LINE_VIEW_FIELDS.SUB_TOTAL, type: TextField },
];

export default {
  waitLoading(ms = DEFAULT_WAIT_TIME) {
    cy.wait(ms);
    cy.expect(invoiceLineEditFormRoot.exists());
  },
  checkButtonsConditions(fields = []) {
    fields.forEach(({ label, conditions }) => {
      cy.expect(buttons[label].has(conditions));
    });
  },
  checkFieldsConditions(fields = []) {
    fields.forEach(({ label, conditions }) => {
      cy.expect(formFields[label].has(conditions));
    });
  },

  clickPolLookUpButton() {
    cy.do(invoiceLineEditFormRoot.find(polLookUpButton).click());
  },

  selectOrderLines(orderLine) {
    cy.do([
      polLookUpButton.click(),
      SearchField({ id: 'input-record-search' }).fillIn(orderLine),
      Button('Search').click(),
    ]);
    FinanceHelper.selectFromResultsList();
  },
  expandDropDown(label) {
    cy.wait(2000);
    cy.do(Selection(including(label)).open());
  },
  checkDropDownOptionsListCount(count) {
    cy.wait(2000);
    cy.get('ul[aria-labelledby="sl-label-fundDistributions[0].expenseClassId"] li').then(
      (listItems) => {
        cy.expect([...listItems].length).to.equal(count);
      },
    );
  },
  setDropDownValue(option) {
    cy.do([SelectionList().filter(option), SelectionList().select(including(option))]);
  },
  selectDropDownValue(label, option, { exactMatch = false } = {}) {
    cy.do([
      Selection(including(label)).open(),
      SelectionList().filter(option),
      SelectionList().select(exactMatch ? option : including(option)),
    ]);
  },
  selectExpenseClass(expenseClass) {
    this.selectDropDownValue('Expense class', expenseClass);
  },
  selectFundDistribution(fund) {
    this.selectDropDownValue('Fund ID', fund);
    cy.wait(2000);
  },
  clickAddFundDistributionButton() {
    cy.do(Button('Add fund distribution').click());
    cy.wait(1000);
  },
  fillInvoiceLineFields(invoiceLine) {
    if (invoiceLine.description) {
      cy.do(infoFields.description.fillIn(invoiceLine.description));
      cy.do(infoFields.description.has({ value: invoiceLine.description }));
    }
    if (invoiceLine.subscriptionInfo) {
      cy.do(infoFields.subscriptionInfo.fillIn(invoiceLine.subscriptionInfo));
      cy.do(infoFields.subscriptionInfo.has({ value: invoiceLine.subscriptionInfo }));
    }
    if (invoiceLine.subscriptionStartDate) {
      cy.do(infoFields.subscriptionStartDate.fillIn(invoiceLine.subscriptionStartDate));
      cy.do(infoFields.subscriptionStartDate.has({ value: invoiceLine.subscriptionStartDate }));
    }
    if (invoiceLine.subscriptionEndDate) {
      cy.do(infoFields.subscriptionEndDate.fillIn(invoiceLine.subscriptionEndDate));
      cy.do(infoFields.subscriptionEndDate.has({ value: invoiceLine.subscriptionEndDate }));
    }
    if (invoiceLine.quantity) {
      cy.do(infoFields.quantity.fillIn(invoiceLine.quantity));
      cy.do(infoFields.quantity.has({ value: invoiceLine.quantity }));
    }
    if (invoiceLine.subTotal) {
      cy.do(infoFields.subTotal.fillIn(invoiceLine.subTotal));
      cy.do(infoFields.subTotal.has({ value: invoiceLine.subTotal }));
    }
    if (invoiceLine.releaseEncumbrance) {
      cy.do(infoFields.releaseEncumbrance.checkIfNotSelected());
      cy.expect(infoFields.releaseEncumbrance.has({ checked: true }));
    }
    if (invoiceLine.adjustment) {
      // Edits an existing line-level adjustment
      const { index, description, value, type, relationToTotal, exportToAccounting } =
        invoiceLine.adjustment;

      if (description) {
        cy.do(TextField({ name: `adjustments[${index}].description` }).fillIn(description));
      }
      if (value) {
        cy.do(TextField({ name: `adjustments[${index}].value` }).fillIn(value));
      }
      if (type) {
        cy.do(getAdjustmentCard(index).find(KeyValue('Type')).find(Button(type)).click());
      }
      if (relationToTotal) {
        cy.do(Select({ name: `adjustments[${index}].relationToTotal` }).choose(relationToTotal));
      }
      if (exportToAccounting) {
        const exportCheckbox = Checkbox({ name: `adjustments[${index}].exportToAccounting` });

        cy.do(exportCheckbox.checkIfNotSelected());
        cy.expect(exportCheckbox.has({ checked: true }));
      }
    }
    if (invoiceLine.deleteLineLevelAdjustments) {
      // Line-level adjustments go before invoice-level ones, so remove button #0 is always a line-level one
      for (let i = 0; i < invoiceLine.deleteLineLevelAdjustments; i++) {
        cy.do(adjustmentsField.clickRemove(0));
      }
      // Invoice-level adjustments can not be removed: their trash buttons are disabled
      cy.expect(adjustmentsField.find(Button({ icon: 'trash', disabled: false })).absent());
    }
  },

  checkAdjustmentSelectOptions(fieldName, { included = [], excluded = [] } = {}, index = 0) {
    const select = invoiceLineEditFormRoot.find(
      Select({ name: `adjustments[${index}].${fieldName}` }),
    );

    included.forEach((option) => {
      cy.expect(select.has({ optionsText: including(option) }));
    });
    excluded.forEach((option) => {
      cy.expect(select.has({ optionsText: not(including(option)) }));
    });
  },

  checkAdjustmentsCount(count) {
    if (count) {
      cy.expect(
        adjustmentsField
          .find(TextField({ name: `adjustments[${count - 1}].description` }))
          .exists(),
      );
    }
    cy.expect(
      adjustmentsField.find(TextField({ name: `adjustments[${count}].description` })).absent(),
    );
  },

  checkAdjustment({ index = 0, description, value, type, relationToTotal }) {
    if (description) {
      cy.expect(
        TextField({ name: `adjustments[${index}].description` }).has({ value: description }),
      );
    }
    if (value) {
      cy.expect(TextField({ name: `adjustments[${index}].value` }).has({ value }));
    }
    if (type) {
      cy.expect(
        getAdjustmentCard(index)
          .find(KeyValue('Type'))
          .find(Button(type, { disabled: or(true, false) }))
          .has({ className: including('primary'), disabled: or(true, false) }),
      );
    }
    if (relationToTotal) {
      cy.expect(
        Select({ name: `adjustments[${index}].relationToTotal` }).has({
          checkedOptionText: relationToTotal,
        }),
      );
    }
  },

  checkAdjustmentsEditable({ editable = [], readOnly = [] } = {}) {
    const checkAdjustment = (index, disabled) => {
      cy.expect([
        TextField({ name: `adjustments[${index}].description` }).has({ disabled }),
        getAdjustmentCard(index)
          .find(Button({ icon: 'trash' }))
          .has({ disabled }),
      ]);
    };

    editable.forEach((index) => checkAdjustment(index, false));
    readOnly.forEach((index) => checkAdjustment(index, true));
  },

  cancelWithUnsavedChanges({ keepEditing = false } = {}) {
    cy.do(cancelButtom.click());
    areYouSureModal.verifyModalElements(unsavedChangesMessage);

    if (keepEditing) {
      areYouSureModal.clickKeepEditing();
      cy.expect(invoiceLineEditFormRoot.exists());
    } else {
      areYouSureModal.clickCloseWithoutSaving();
      cy.expect(invoiceLineEditFormRoot.absent());
    }
  },

  clickSaveButton({ invoiceLineSaved = true } = {}) {
    cy.expect(saveButton.has({ disabled: false }));
    cy.wait(2000);
    cy.do(saveButton.click());

    if (invoiceLineSaved) {
      InteractorsTools.checkCalloutMessage(InvoiceStates.invoiceLineCreatedMessage);
    }
    // wait for changes to be applied
    cy.wait(1500);
  },

  clickSaveAndKeepEditingButton({ isSaved = true } = {}) {
    cy.expect(saveAndKeepEditingButton.has({ disabled: false }));
    cy.do(saveAndKeepEditingButton.click());
    this.waitLoading();
    if (isSaved) {
      InteractorsTools.checkCalloutMessage(InvoiceStates.invoiceLineCreatedMessage);
    }
  },

  setNegativeSubTotal(amount) {
    cy.get(subTotalSelector).clear();
    cy.get(subTotalSelector).type(`-${amount}`);
    cy.get(subTotalSelector).should('have.value', `-${amount}`);
  },

  checkSelectionOptions(selectionName, expectedOptions) {
    cy.do([Selection(selectionName).open()]);
    cy.expect([SelectionList().has({ optionList: expectedOptions })]);
  },

  selectSelectionOption(optionName) {
    cy.do([SelectionList().select(optionName)]);
  },

  configureFundDistribution(index, config) {
    const { fund, expenseClass, value } = config;

    if (fund) {
      cy.do([
        Button({ id: `fundDistributions[${index}].fundId` }).click(),
        SelectionList().filter(fund),
        SelectionList().select(including(fund)),
      ]);
      cy.wait(1000);
    }

    if (expenseClass) {
      cy.do([
        Button({ id: `fundDistributions[${index}].expenseClassId` }).click(),
        SelectionList().filter(expenseClass),
        SelectionList().select(including(expenseClass)),
      ]);
      cy.wait(1000);
    }

    if (value) {
      cy.do(TextField({ name: `fundDistributions[${index}].value` }).fillIn(value));
    }
  },

  checkRequiredFields(fields = []) {
    fields.forEach((field) => {
      const requiredFieldsConfig = requiredFields.find((f) => f.fieldName === field);
      if (!requiredFieldsConfig) throw new Error(`Unknown field: ${field}`);
      cy.expect(
        requiredFieldsConfig
          .type(including(requiredFieldsConfig.fieldName))
          .has({ error: 'Required!' }),
      );
    });
  },

  checkAccountNumberMarkedInactive() {
    cy.expect(accountNumberField.has({ value: including(ACCOUNT_STATUSES.INACTIVE) }));
  },

  checkAccountNumberWarning(shouldHaveWarning = true) {
    if (shouldHaveWarning) {
      cy.expect(informationSection.find(Warning()).has({ message: InvoiceStates.inactiveAccount }));
    } else {
      cy.expect(informationSection.find(Warning()).absent());
    }
  },

  checkAccountNumberSelected(value, { exactMatch = false } = {}) {
    cy.expect(accountNumberField.has({ singleValue: exactMatch ? value : including(value) }));
  },

  clearField(fieldName) {
    if (fieldName === INVOICE_LINE_VIEW_FIELDS.DESCRIPTION) {
      cy.do(infoFields.description.focus());
      cy.do(infoFields.description.find(clearButton).click());
    }

    if (fieldName === INVOICE_LINE_VIEW_FIELDS.SUB_TOTAL) {
      cy.do(infoFields.subTotal.focus());
      cy.do(infoFields.subTotal.find(clearButton).click());
    }

    if (fieldName === INVOICE_LINE_VIEW_FIELDS.QUANTITY) {
      cy.do(infoFields.quantity.focus());
      cy.do(infoFields.quantity.find(clearButton).click());
    }

    if (fieldName === 'POL number') {
      cy.do(infoFields.polNumber.find(clearButton).click());
    }
  },
};
