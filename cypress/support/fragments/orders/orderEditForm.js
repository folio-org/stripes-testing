import {
  Button,
  Checkbox,
  MultiSelect,
  Popover,
  Section,
  Select,
  Selection,
  SelectionList,
  SelectionOption,
  TextArea,
  TextField,
  including,
  matching,
  KeyValue,
} from '../../../../interactors';
import {
  COMMON_BUTTON_LABELS,
  DEFAULT_WAIT_TIME,
  ORDER_AND_ORDER_LINE_BUTTONS,
  ORDER_VIEW_FIELD_LABELS,
} from '../../constants';
import InteractorsTools from '../../utils/interactorsTools';
import SearchHelper from '../finance/financeHelper';
import areYouSureModal from './modals/areYouSureModal';
import OrderStates from './orderStates';

const orderEditFormRoot = Section({ id: 'pane-poForm' });

const orderInfoSection = orderEditFormRoot.find(Section({ id: 'purchaseOrder' }));
const ongoingInformationSection = orderEditFormRoot.find(Section({ id: 'ongoing' }));
const orderSummarySection = orderEditFormRoot.find(Section({ id: 'poSummary' }));

const collapseAllButton = orderEditFormRoot.find(Button(COMMON_BUTTON_LABELS.COLLAPSE_ALL));
const clearFieldButton = Button({ icon: 'times-circle-solid' });
const cancelButton = orderEditFormRoot.find(Button(COMMON_BUTTON_LABELS.CANCEL));
const saveAndCloseButton = orderEditFormRoot.find(Button(COMMON_BUTTON_LABELS.SAVE_AND_CLOSE));
const saveAndKeepEditingButton = orderEditFormRoot.find(
  Button(COMMON_BUTTON_LABELS.SAVE_AND_KEEP_EDITING),
);
const addPoLineButton = orderEditFormRoot.find(Button(ORDER_AND_ORDER_LINE_BUTTONS.ADD_POL));

const infoSectionFields = {
  poNumberPrefix: orderInfoSection.find(Select({ name: 'poNumberPrefix' })),
  poNumberSuffix: orderInfoSection.find(Select({ name: 'poNumberSuffix' })),
  poNumber: orderInfoSection.find(KeyValue('PO number')),
  poNumberInput: orderInfoSection.find(TextField({ name: 'poNumber' })),
  vendor: orderInfoSection.find(TextField({ name: 'vendor', disabled: true })),
  orderType: orderInfoSection.find(Select({ name: 'orderType' })),
  orderTypeValue: orderInfoSection.find(KeyValue('Order type')),
  acquisitionUnit: orderInfoSection.find(MultiSelect({ id: 'order-acq-units' })),
  assignedTo: orderInfoSection.find(TextField({ name: 'assignedTo', disabled: true })),
  billTo: orderInfoSection.find(Selection('Bill to')),
  shipTo: orderInfoSection.find(Selection('Ship to')),
  tags: orderInfoSection.find(MultiSelect({ label: 'Tags' })),
  manualPo: orderInfoSection.find(Checkbox({ name: 'manualPo' })),
  reEncumber: orderInfoSection.find(Checkbox({ name: 'reEncumber' })),
};

const templateNameSelection = orderEditFormRoot.find(Selection(including('Template name')));

const customFields = {
  select: (label) => orderEditFormRoot.find(Select(label)),
  textArea: (label) => orderEditFormRoot.find(TextArea(label)),
};

const ongoingInformationFields = {
  subscription: ongoingInformationSection.find(Checkbox({ name: 'ongoing.isSubscription' })),
  renewalInterval: ongoingInformationSection.find(TextField({ name: 'ongoing.interval' })),
  renewalDate: ongoingInformationSection.find(TextField({ name: 'ongoing.renewalDate' })),
  reviewPeriod: ongoingInformationSection.find(TextField({ name: 'ongoing.reviewPeriod' })),
  manualRenewal: ongoingInformationSection.find(Checkbox({ name: 'ongoing.manualRenewal' })),
  reviewDate: ongoingInformationSection.find(TextField({ name: 'ongoing.reviewDate' })),
  notes: ongoingInformationSection.find(TextArea({ name: 'ongoing.notes' })),
};

const orderSummaryFields = {
  workflowStatus: orderSummarySection.find(KeyValue('Workflow status')),
  notesOnClosure: orderSummarySection.find(TextArea({ name: 'closeReason.note' })),
};

const sections = {
  'Purchase order': orderInfoSection,
  'PO summary': orderSummarySection,
};

const buttons = {
  [COMMON_BUTTON_LABELS.CANCEL]: cancelButton,
  [COMMON_BUTTON_LABELS.SAVE_AND_CLOSE]: saveAndCloseButton,
  [COMMON_BUTTON_LABELS.SAVE_AND_KEEP_EDITING]: saveAndKeepEditingButton,
  [ORDER_AND_ORDER_LINE_BUTTONS.ADD_POL]: addPoLineButton,
};

const requiredFields = [
  { fieldName: ORDER_VIEW_FIELD_LABELS.VENDOR, field: infoSectionFields.vendor },
  { fieldName: ORDER_VIEW_FIELD_LABELS.ORDER_TYPE, field: infoSectionFields.orderType },
];

export default {
  waitLoading(ms = DEFAULT_WAIT_TIME) {
    cy.wait(ms);
    cy.expect(orderEditFormRoot.exists());
  },
  checkButtonsConditions(fields = []) {
    fields.forEach(({ label, conditions }) => {
      cy.expect(buttons[label].has(conditions));
    });
  },
  checkSectionsConditions(areas = []) {
    areas.forEach(({ sectionName, conditions }) => {
      cy.expect(sections[sectionName].has(conditions));
    });
  },
  checkFieldsConditions({ fields, section }) {
    fields.forEach(({ label, conditions }) => {
      cy.expect(section[label].has(conditions));
    });
  },
  checkOrderFormContent() {
    this.checkInfoSectionFields();

    Object.values(sections).forEach((section) => {
      cy.expect(section.exists());
    });
  },
  checkInfoSectionFields() {
    cy.expect([
      infoSectionFields.poNumberPrefix.has({ required: false }),
      infoSectionFields.poNumberSuffix.has({ required: false }),
      cy.get('[data-test-po-number="true"]').should('exist'),
      infoSectionFields.vendor.has({ required: true }),
      infoSectionFields.orderType.has({ required: true }),
      infoSectionFields.acquisitionUnit.exists(),
      infoSectionFields.assignedTo.has({ required: false }),
      infoSectionFields.billTo.exists(),
      infoSectionFields.shipTo.exists(),
      infoSectionFields.tags.exists(),
    ]);
  },
  checkValidationError({ orderType } = {}) {
    if (orderType) {
      cy.expect(infoSectionFields.orderType.has({ error: 'Required!' }));
    }
  },
  verifyOrderInformationSection(fields = []) {
    this.checkFieldsConditions({ fields, section: infoSectionFields });
  },
  verifyOrderSummarySection(fields = []) {
    this.checkFieldsConditions({ fields, section: orderSummaryFields });
  },
  checkOngoingOrderInformationSection(fields = []) {
    this.checkFieldsConditions({ fields, section: ongoingInformationFields });
  },
  verifyOngoingOrderInformationSectionAbsent() {
    cy.expect(ongoingInformationSection.absent());
  },
  checkCustomFieldsSection(fields = []) {
    fields.forEach(({ type, label, conditions }) => {
      cy.expect(customFields[type](label).has(conditions));
    });
  },
  verifySelectedOrderTemplate(templateName) {
    cy.expect(templateNameSelection.has({ value: including(templateName) }));
  },
  checkOrderTemplateOptions({ present = [], absent = [] } = {}) {
    cy.do(templateNameSelection.open());
    // The list is filtered by name because it is long on a shared environment
    present.forEach((templateName) => {
      cy.do(SelectionList().filter(templateName));
      cy.expect(SelectionOption(templateName).exists());
    });
    absent.forEach((templateName) => {
      cy.do(SelectionList().filter(templateName));
      cy.expect(SelectionOption(templateName).absent());
    });
  },
  selectBlankOrderTemplate() {
    cy.do([templateNameSelection.open(), SelectionList().select('')]);
  },
  getOrderNumber() {
    return cy.then(() => infoSectionFields.poNumber.value());
  },
  fillPONumber(poNumber) {
    cy.wait(3000);
    cy.do(infoSectionFields.poNumberInput.fillIn(poNumber));
    cy.expect(infoSectionFields.poNumberInput.has({ value: poNumber }));
  },
  verifyPONumber(poNumber) {
    cy.expect(infoSectionFields.poNumberInput.has({ value: poNumber }));
  },
  selectPONumberPrefix(prefix) {
    cy.do(infoSectionFields.poNumberPrefix.choose(prefix));
  },
  clearPONumberPrefix() {
    cy.do(infoSectionFields.poNumberPrefix.choose(''));
  },
  selectPONumberSuffix(suffix) {
    cy.do(infoSectionFields.poNumberSuffix.choose(suffix));
  },
  verifyPONumberError(errorMessage) {
    cy.wait(1000);
    cy.expect(infoSectionFields.poNumberInput.has({ error: errorMessage }));
  },
  verifyPONumberNoError() {
    cy.wait(1000);
    cy.expect(infoSectionFields.poNumberInput.has({ error: undefined }));
  },
  fillOrderFields({ orderInfo }) {
    if (orderInfo) {
      this.fillOrderInfoSectionFields(orderInfo);
    }
  },
  fillOrderInfoSectionFields({ organizationName, orderType }) {
    if (organizationName) {
      this.selectVendorByName(organizationName);
    }

    if (orderType) {
      cy.do(infoSectionFields.orderType.choose(orderType));
    }
  },
  fillOngoingInformationSectionFields({
    renewalInterval,
    renewalDate,
    reviewPeriod,
    reviewDate,
    notes,
  }) {
    if (renewalInterval) {
      cy.do(ongoingInformationFields.renewalInterval.fillIn(renewalInterval));
      cy.expect(ongoingInformationFields.renewalInterval.has({ value: renewalInterval }));
    }

    if (renewalDate) {
      cy.do(ongoingInformationFields.renewalDate.fillIn(renewalDate));
      cy.expect(ongoingInformationFields.renewalDate.has({ value: renewalDate }));
    }

    if (reviewPeriod) {
      cy.do(ongoingInformationFields.reviewPeriod.fillIn(reviewPeriod));
      cy.expect(ongoingInformationFields.reviewPeriod.has({ value: reviewPeriod }));
    }

    if (reviewDate) {
      cy.do(ongoingInformationFields.reviewDate.fillIn(reviewDate));
      cy.expect(ongoingInformationFields.reviewDate.has({ value: reviewDate }));
    }

    if (notes) {
      cy.do(ongoingInformationFields.notes.fillIn(notes));
      cy.expect(ongoingInformationFields.notes.has({ value: notes }));
    }
  },
  fillOrderSummarySectionFields({ notesOnClosure }) {
    if (notesOnClosure) {
      cy.do(orderSummaryFields.notesOnClosure.fillIn(notesOnClosure));
      cy.expect(orderSummaryFields.notesOnClosure.has({ value: notesOnClosure }));
    }
  },
  selectOrderTemplate(templateName) {
    this.selectDropDownValue('Template name', templateName);
  },
  selectDropDownValue(label, option) {
    cy.do([
      Selection(including(label)).open(),
      SelectionList().filter(option),
      SelectionList().select(including(option)),
    ]);
  },
  selectVendorByName(organizationName) {
    cy.do(orderInfoSection.find(Button('Organization look-up')).click());
    SearchHelper.searchByName(organizationName);
    SearchHelper.selectFromResultsList();
  },
  clickManualInfoIcon() {
    cy.do(orderInfoSection.find(Button({ icon: 'info' })).click());
  },
  verifyManualInfoPopover() {
    cy.expect(
      Popover().has({
        content: including(
          'When this checkbox is active the order will be excluded from any automated transmission. No matter what other settings are active for the order lines or related organization.',
        ),
      }),
    );
  },
  checkManualCheckbox() {
    cy.do(Checkbox({ name: 'manualPo' }).click());
  },
  verifyManualCheckboxChecked(checked = true) {
    cy.expect(Checkbox({ name: 'manualPo' }).has({ checked }));
  },
  cliskCollapseAllButton() {
    cy.do(collapseAllButton.click());
  },
  clickCancelButton(shouldModalExist = false) {
    cy.do(cancelButton.click());

    if (!shouldModalExist) {
      cy.expect(orderEditFormRoot.absent());
    }
  },
  cancelWithUnsavedChanges({ keepEditing = false } = {}) {
    this.clickCancelButton(true);
    areYouSureModal.verifyAreYouSureForm(true);

    if (keepEditing) {
      areYouSureModal.clickKeepEditingButton();
      cy.expect(orderEditFormRoot.exists());
    } else {
      areYouSureModal.clickCloseWithoutSavingButton();
      areYouSureModal.verifyAreYouSureForm(false);
      cy.expect(orderEditFormRoot.absent());
    }
  },

  clickSaveAndKeepEditingButton({ isSaved = true } = {}) {
    cy.expect(saveAndKeepEditingButton.has({ disabled: false }));
    cy.do(saveAndKeepEditingButton.click());
    this.waitLoading();

    if (isSaved) {
      InteractorsTools.checkCalloutMessage(
        matching(new RegExp(OrderStates.orderSavedSuccessfully)),
      );
    }
  },

  checkButtonsNotDisplayed(buttonsNotDisplayed = []) {
    buttonsNotDisplayed.forEach((label) => {
      cy.expect(buttons[label].absent());
    });
  },

  checkRequiredFields(fields = []) {
    fields.forEach((field) => {
      const requiredFieldsConfig = requiredFields.find((f) => f.fieldName === field);
      if (!requiredFieldsConfig) throw new Error(`Unknown field: ${field}`);
      cy.expect(requiredFieldsConfig.field.has({ error: 'Required!' }));
    });
  },
  clearVendorField() {
    cy.do(infoSectionFields.vendor.find(clearFieldButton).click());
  },
  clickAddPolButton({ orderSaved = true } = {}) {
    this.clickCreateOrder({ button: addPoLineButton, orderSaved });
  },
  clickSaveButton({ orderSaved = true } = {}) {
    this.clickCreateOrder({ button: saveAndCloseButton, orderSaved });
  },
  clickCreateOrder({ button, orderSaved }) {
    cy.expect(button.has({ disabled: false }));
    cy.do(button.click());

    if (orderSaved) {
      InteractorsTools.checkCalloutMessage(
        matching(new RegExp(OrderStates.orderSavedSuccessfully)),
      );
    }
    // wait for changes to be applied
    cy.wait(2000);
  },
};
