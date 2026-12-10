import {
  Button,
  Checkbox,
  KeyValue,
  Section,
  Select,
  TextField,
  MultiSelect,
  MultiSelectOption,
  including,
  ValueChipRoot,
  not,
  matching,
} from '../../../../interactors';
import { DEFAULT_WAIT_TIME, POLINE_DETAILS_FIELDS } from '../../constants';
import InteractorsTools from '../../utils/interactorsTools';
import ReceivingStates from './receivingStates';

const receivingEditForm = Section({ id: 'pane-title-form' });
const itemDetailsSection = receivingEditForm.find(Section({ id: 'itemDetails' }));
const lineDetailsSection = receivingEditForm.find(Section({ id: 'lineDetails' }));

const itemDetailsFields = {
  title: itemDetailsSection.find(TextField({ name: 'title', disabled: true })),
  titleInput: itemDetailsSection.find(TextField({ name: 'title' })),
  publisher: itemDetailsSection.find(TextField({ name: 'publisher' })),
  publishedDate: itemDetailsSection.find(TextField({ name: 'publishedDate' })),
  edition: itemDetailsSection.find(TextField({ name: 'edition' })),
  acquisitionUnits: itemDetailsSection.find(MultiSelect({ id: 'title-acq-units' })),
  contributor: (index) => {
    return itemDetailsSection.find(TextField({ name: `contributors[${index}].contributor` }));
  },
  contributorNameType: (index) => {
    return itemDetailsSection.find(
      Select({ name: `contributors[${index}].contributorNameTypeId` }),
    );
  },
  productId: (index) => {
    return itemDetailsSection.find(TextField({ name: `productIds[${index}].productId` }));
  },
  productIdType: (index) => {
    return itemDetailsSection.find(Select({ name: `productIds[${index}].productIdType` }));
  },
};
const addContributorButton = itemDetailsSection.find(Button({ id: 'contributors-add-button' }));
const addProductIdButton = itemDetailsSection.find(Button({ id: 'productIds-add-button' }));

const lineDetailsFields = {
  poLineNumber: lineDetailsSection.find(TextField({ name: 'poLine.poLineNumber', disabled: true })),
  receivingNote: lineDetailsSection.find(KeyValue(POLINE_DETAILS_FIELDS.RECEIVING_NOTE)),
  mustAcknowledgeReceivingNote: lineDetailsSection.find(
    Checkbox(POLINE_DETAILS_FIELDS.MUST_ACKNOWLEDGE_RECEIVING_NOTE),
  ),
};

const cancelButton = receivingEditForm.find(Button('Cancel'));
const saveAndCloseButton = receivingEditForm.find(Button('Save & close'));
const removeFromPackageButton = receivingEditForm.find(Button('Remove from package'));
const claimingActiveCheckbox = receivingEditForm.find(Checkbox({ name: 'claimingActive' }));
const claimingIntervalField = receivingEditForm.find(TextField({ name: 'claimingInterval' }));
const claimingIntervalSelector = '[name="claimingInterval"]';
const acqUnitsInputSelector = '#title-acq-units input';
const acqUnitsRemoveButton = itemDetailsFields.acquisitionUnits.find(
  ValueChipRoot().find(Button({ icon: 'times' })),
);
const acqUnitsToggleButton = itemDetailsFields.acquisitionUnits.find(
  Button({ className: including('multiSelectToggleButton') }),
);

export default {
  waitLoading({ timeout, waitMs = DEFAULT_WAIT_TIME } = {}) {
    cy.wait(waitMs);
    cy.get('#pane-title-form', { timeout }).should('be.visible');
    cy.expect(receivingEditForm.exists());
  },
  checkReceivingFormContent({ itemDetails, lineDetails }) {
    if (itemDetails) {
      this.checkItemDetailsFields(itemDetails);
    }

    if (lineDetails) {
      this.checkLineDetailsFields(lineDetails);
    }
  },
  checkItemDetailsFields({
    title,
    claimingActive,
    claimingInterval,
    claimingIntervalRequired,
    claimingIntervalError,
  } = {}) {
    if (title) {
      // "Title" field is enabled for package POL titles and disabled for non-package ones
      cy.expect(itemDetailsFields.titleInput.has({ value: title }));
    }
    if (claimingActive !== undefined) {
      cy.expect(claimingActiveCheckbox.has({ checked: claimingActive }));
    }
    if (claimingInterval !== undefined) {
      cy.expect(claimingIntervalField.has({ value: claimingInterval }));
    }
    if (claimingIntervalRequired !== undefined) {
      cy.expect(claimingIntervalField.has({ required: claimingIntervalRequired }));
    }
    if (claimingIntervalError) {
      cy.expect(claimingIntervalField.has({ error: claimingIntervalError, errorBorder: true }));
    }
  },
  blurClaimingIntervalField() {
    cy.do(claimingIntervalField.blur());
  },
  verifyTitleFieldEnabled(isEnabled = true) {
    cy.expect(itemDetailsFields.titleInput.has({ disabled: !isEnabled }));
  },
  checkLineDetailsFields({ poLineNumber, receivingNote, mustAcknowledgeReceivingNote }) {
    if (poLineNumber) {
      cy.expect(lineDetailsFields.poLineNumber.has({ value: poLineNumber }));
    }
    if (receivingNote) {
      cy.expect(lineDetailsFields.receivingNote.has({ value: including(receivingNote) }));
    }
    if (mustAcknowledgeReceivingNote !== undefined) {
      cy.expect(
        lineDetailsFields.mustAcknowledgeReceivingNote.has({
          checked: mustAcknowledgeReceivingNote,
        }),
      );
    }
  },
  fillReceivingsFields({ itemDetails, lineDetails }) {
    if (itemDetails) {
      this.fillItemDetailsFields(itemDetails);
    }

    if (lineDetails) {
      this.fillLineDetailsFields(lineDetails);
    }
  },
  fillItemDetailsFields({
    title,
    publisher,
    publishedDate,
    edition,
    claimingActive,
    claimingInterval,
  }) {
    if (title) {
      cy.do(itemDetailsFields.titleInput.fillIn(title));
      cy.expect(itemDetailsFields.titleInput.has({ value: title }));
    }
    if (publisher) {
      cy.do(itemDetailsFields.publisher.fillIn(publisher));
    }
    if (publishedDate) {
      cy.do(itemDetailsFields.publishedDate.fillIn(publishedDate));
    }
    if (edition) {
      cy.do(itemDetailsFields.edition.fillIn(edition));
    }
    if (claimingActive !== undefined) {
      cy.do(claimingActiveCheckbox.click());
    }
    if (claimingInterval !== undefined) {
      // Interactor fillIn can not pass negative values, so type into the field directly
      cy.get(claimingIntervalSelector).type('{selectall}{backspace}', { delay: 50 });
      cy.get(claimingIntervalSelector).type(claimingInterval, { delay: 100 });
      cy.expect(claimingIntervalField.has({ value: claimingInterval }));
    }
  },
  addContributor({ name, nameType, index = 0 }) {
    cy.do(addContributorButton.click());
    cy.do(itemDetailsFields.contributor(index).fillIn(name));
    cy.do(itemDetailsFields.contributorNameType(index).choose(nameType));
  },
  addProductId({ value, type, index = 0 }) {
    cy.do(addProductIdButton.click());
    cy.do(itemDetailsFields.productId(index).fillIn(value));
    cy.do(itemDetailsFields.productIdType(index).choose(type));
  },
  selectAcquisitionUnit(acquisitionUnitName) {
    cy.do(itemDetailsFields.acquisitionUnits.open());
    cy.do(itemDetailsFields.acquisitionUnits.fillIn(acquisitionUnitName));
    cy.do(MultiSelectOption(acquisitionUnitName).click());
  },
  removeAcquisitionUnit(acquisitionUnitName) {
    cy.do(itemDetailsFields.acquisitionUnits.find(Button({ icon: 'times' })).click());
    cy.wait(1000);
    cy.expect(
      itemDetailsFields.acquisitionUnits.has({ selected: not(including(acquisitionUnitName)) }),
    );
  },
  verifyAcquisitionUnitDisplayed(acquisitionUnitName, shouldExist = true) {
    if (shouldExist) {
      cy.expect(
        itemDetailsFields.acquisitionUnits.has({ selected: including(acquisitionUnitName) }),
      );
    } else {
      cy.expect(itemDetailsFields.acquisitionUnits.has({ selected: [] }));
    }
  },
  clickCancelButton() {
    cy.expect(cancelButton.has({ disabled: false }));
    cy.do(cancelButton.click());
  },
  verifyRemoveFromPackageButtonDisplayed(isDisplayed = true) {
    cy.expect(removeFromPackageButton[isDisplayed ? 'exists' : 'absent']());
  },
  clickRemoveFromPackageButton() {
    cy.do(removeFromPackageButton.click());
  },
  clickSaveButton({ itemSaved = true } = {}) {
    cy.expect(saveAndCloseButton.has({ disabled: false }));
    cy.do(saveAndCloseButton.click());

    if (itemSaved) {
      InteractorsTools.checkCalloutMessage(
        matching(new RegExp(ReceivingStates.itemSavedSuccessfully)),
      );
    }
  },
  openAcquisitionUnitsDropdown() {
    cy.do(itemDetailsFields.acquisitionUnits.open());
  },
  verifyAcquisitionUnitsInDropdown(acquisitionUnits = []) {
    this.openAcquisitionUnitsDropdown();
    acquisitionUnits.forEach((auName) => {
      cy.expect(MultiSelectOption(auName).exists());
    });
  },
  verifySaveButtonEnabled(isEnabled = true) {
    cy.expect(saveAndCloseButton.has({ disabled: !isEnabled }));
  },
  verifyCancelButtonEnabled(isEnabled = true) {
    cy.expect(cancelButton.has({ disabled: !isEnabled }));
  },
  verifyClaimingIntervalEnabled(isEnabled) {
    cy.expect(claimingIntervalField.has({ disabled: !isEnabled }));
  },

  verifyAcquisitionUnitsDropdownDisabled() {
    cy.get(acqUnitsInputSelector).should('be.disabled');
  },
  tryRemoveAcquisitionUnit(acquisitionUnitName) {
    cy.expect(acqUnitsRemoveButton.has({ disabled: true }));
    cy.expect(itemDetailsFields.acquisitionUnits.has({ selected: including(acquisitionUnitName) }));
  },
  tryExpandAcquisitionUnitsDropdown() {
    cy.expect(acqUnitsToggleButton.has({ disabled: true }));
    cy.expect(itemDetailsFields.acquisitionUnits.has({ open: false }));
  },
};
