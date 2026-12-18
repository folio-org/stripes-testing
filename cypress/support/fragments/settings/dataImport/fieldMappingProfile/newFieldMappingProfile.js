import { HTML, including } from '@interactors/html';
import {
  Accordion,
  Button,
  Calendar,
  Callout,
  Checkbox,
  Datepicker,
  DecoratorWrapper,
  Dropdown,
  DropdownMenu,
  Form,
  IconButton,
  Label,
  ListItem,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  Option,
  Pane,
  Popover,
  RepeatableFieldItem,
  Section,
  Select,
  TextArea,
  TextField,
} from '../../../../../../interactors';
import {
  ACQUISITION_METHOD_NAMES_IN_MAPPING_PROFILES,
  EXISTING_RECORD_NAMES,
  FOLIO_RECORD_TYPE,
  INCOMING_RECORD_NAMES,
  INSTANCE_STATUS_TERM_NAMES,
  INVENTORY_ITEMS,
  LOCATION_NAMES,
} from '../../../../constants';
import getRandomPostfix from '../../../../utils/stringTools';

const saveButton = Button('Save as profile & Close');
const searchButton = Button('Search');
const addDonorButton = Button('Add donor');
const organizationLookUpButton = Button('Organization look-up');
const organizationModal = Modal('Select Organization');
const addDonorsModal = Modal('Add donors');
const staffSuppressSelect = Select('Staff suppress');
const suppressFromDiscoverySelect = Select('Suppress from discovery');
const previouslyHeldSelect = Select('Previously held');
const loanAndAvailabilityAccordion = Accordion('Loan and availability');
const orderInformationAccordion = Accordion('Order information');
const locationAccordion = Accordion('Location');
const physicalResourceDetailsAccordion = Accordion('Physical resource details');
const electronicResourceDetailsAccordion = Accordion({ id: 'e-resources-details' });
const eResourcesDetailsAccordion = Accordion('E-resources details');
const donorInformationAccordion = Accordion('Donor information');
const invoiceInformationSection = Section({ id: 'invoice-information' });
const invoiceAdjustmentsSection = Section({ id: 'invoice-adjustments' });
const addAdjustmentButton = Button('Add adjustment');
const nameField = TextField({ name: 'profile.name' });
const searchField = TextField({ id: 'input-record-search' });
const permanentLocationField = TextField('Permanent');
const catalogedDateField = TextField('Cataloged date');
const titleField = TextField('Title*');
const incomingRecordTypeField = Select({ name: 'profile.incomingRecordType' });
const currencyField = TextField('Currency*');
const vendor = TextField('Vendor*');
const purchaseOrderLinesLimit = TextField('Purchase order lines limit setting');
const noteTypeField = TextField('Note type');
const noteField = TextField('Note');
const relationshipField = TextField('Relationship');
const uriField = TextField('URI');
const linkTextField = TextField('Link text');
const materialsSpecifiedField = TextField('Materials specified');
const urlPublicNoteField = TextField('URL public note');
const reEncumberField = TextField('Re-encumber');
const purchaseOrderStatus = TextField('Purchase order status*');
const mustAcknoledgeReceivingNoteField = TextField('Must acknowledge receiving note');
const publicationDateField = TextField('Publication date');
const publisherField = TextField('Publisher');
const editionField = TextField('Edition');
const internalNoteField = TextArea('Internal note');
const acquisitionMethodField = TextField('Acquisition method*');
const orderFormatField = TextField('Order format*');
const orderTypetField = TextField('Order type*');
const receiptStatusField = TextField('Receipt status');
const paymentStatusField = TextField('Payment status');
const selectorField = TextField('Selector');
const rushField = TextField('Rush');
const materialTypeField = TextField('Material type');
const paymentMethodField = TextField('Payment method*');
const batchGroupField = TextField('Batch group*');
const receivingWorkflowField = TextField('Receiving workflow*');
const accountNumberField = TextField('Account number');
const physicalUnitPrice = TextField('Physical unit price');
const cancellationRestrictionField = TextField('Cancellation restriction');
const quantityPhysicalField = TextField('Quantity physical');
const electronicUnitPriceField = TextField('Electronic unit price');
const quantityElectronicField = TextField('Quantity electronic');
const existingRecordType = Select({ name: 'profile.existingRecordType' });
const approvedCheckbox = Checkbox({
  name: 'profile.mappingDetails.mappingFields[1].booleanFieldAction',
});
const mappingProfilesForm = Form({ id: 'mapping-profiles-form' });
const recordTypeselect = Select({ name: 'profile.existingRecordType' });
const closeButton = Button('Close');
const closeWithoutSavingButton = Button('Close without saving');
const linkProfileButton = Button('Link Profile');

const requiredFields = {
  'Purchase order status': purchaseOrderStatus,
  Vendor: vendor,
  'Order type': orderTypetField,
  Title: titleField,
  'Acquisition method': acquisitionMethodField,
  'Order format': orderFormatField,
  'Receiving workflow': receivingWorkflowField,
  Currency: currencyField,
};

const incomingRecordType = {
  marcBib: 'MARC Bibliographic',
  edifact: 'EDIFACT invoice',
  marcAuth: 'MARC Authority',
};
const actions = {
  addTheseToExisting: 'Add these to existing',
  deleteAllExistingValues: 'Delete all existing values',
  deleteAllExistingAndAddThese: 'Delete all existing and add these',
  findAndRemoveThese: 'Find and remove these',
};
const actionsFieldMappingsForMarc = {
  modify: 'Modifications',
  update: 'Updates',
};

const materialType = '"book"';
const permanentLoanType = '"Can circulate"';
const status = '"In process"';
const holdingsType = 'Holdings';
const itemType = 'Item';
const catalogedDate = '###TODAY###';
const defaultMappingProfile = {
  name: `autotest${FOLIO_RECORD_TYPE.INSTANCE}${getRandomPostfix()}`,
  typeValue: FOLIO_RECORD_TYPE.INSTANCE,
  location: `"${LOCATION_NAMES.ANNEX_UI}"`,
  material: materialType,
  loan: permanentLoanType,
  statusField: status,
  fillProfile: '',
};

const getDonorField = (subfieldIndex) => {
  const donorInputName = `profile.mappingDetails.mappingFields[44].subfields.${subfieldIndex}.fields.0.value`;

  return TextField({ name: donorInputName });
};

const save = () => {
  // TODO need to wait until profile to be filled
  cy.wait(3000);
  cy.do(saveButton.click());
  cy.wait(1500);
};
const selectOrganizationByName = (organizationName, accordion = orderInformationAccordion) => {
  cy.do(accordion.find(organizationLookUpButton).click());
  cy.expect(organizationModal.exists());
  cy.do([
    organizationModal.find(searchField).fillIn(organizationName),
    organizationModal.find(searchButton).click(),
  ]);
  cy.expect(MultiColumnListCell(organizationName).exists());
  cy.do(MultiColumnListCell({ content: organizationName }).click());
  cy.expect(TextField({ value: `"${organizationName}"` }).exists());
};

const selectFromResultsList = (rowNumber = 0) =>
  cy.do(organizationModal.find(MultiColumnListRow({ index: rowNumber })).click());

const addContributor = (profile) => {
  if (profile.contributor) {
    cy.do(Button('Add contributor').click());
    cy.wait(1500);
    cy.do([
      TextField('Contributor').focus(),
      TextField('Contributor').fillIn(profile.contributor),
      TextField('Contributor type').focus(),
      TextField('Contributor type').fillIn(`"${profile.contributorType}"`),
    ]);
  }
};

const addProductId = (profile) => {
  if (profile.productId) {
    cy.do(Button('Add product ID and product ID type').click());
    cy.wait(1500);
    cy.do([
      TextField('Product ID').focus(),
      TextField('Product ID').fillIn(profile.productId),
      TextField('Product ID type').focus(),
      TextField('Product ID type').fillIn(`"${profile.productIDType}"`),
    ]);
  }
  if (profile.qualifier) {
    cy.do([TextField('Qualifier').focus(), TextField('Qualifier').fillIn(profile.qualifier)]);
  }
};

const addVendorReferenceNumber = (profile) => {
  if (profile.vendorReferenceNumber) {
    cy.do([
      Button('Add vendor reference number').click(),
      TextField('Vendor reference number').fillIn(profile.vendorReferenceNumber),
      TextField('Vendor reference type').fillIn(`"${profile.vendorReferenceType}"`),
    ]);
  }
};

const addFundDistriction = (profile) => {
  if (profile.fundId) {
    cy.do(Button('Add fund distribution').click());
    cy.wait(1500);
    cy.do([
      TextField('Fund ID').focus(),
      TextField('Fund ID').fillIn(profile.fundId),
      TextField('Expense class').focus(),
      TextField('Expense class').fillIn(profile.expenseClass),
      TextField('Value').focus(),
      TextField('Value').fillIn(
        profile.quoteValue === false ? profile.value : `"${profile.value}"`,
      ),
      Accordion('Fund distribution').find(Button('%')).click(),
    ]);
  }
};

const addLocation = (profile) => {
  if (profile.locationName) {
    cy.do(locationAccordion.find(Button('Add location')).click());
    cy.wait(1500);
    cy.do(TextField('Name (code)').fillIn(profile.locationName));
  }
  if (profile.locationQuantityElectronic) {
    cy.do([
      locationAccordion.find(quantityElectronicField).focus(),
      locationAccordion.find(quantityElectronicField).fillIn(profile.locationQuantityElectronic),
    ]);
  }
  if (profile.locationQuantityPhysical) {
    cy.do([
      locationAccordion.find(quantityPhysicalField).focus(),
      locationAccordion.find(quantityPhysicalField).fillIn(profile.locationQuantityPhysical),
    ]);
  }
};

const addDonorWithExistingStatus = (value, index) => {
  cy.do(addDonorButton.click());
  cy.expect(Button('Donor look-up').exists());
  cy.do(
    Button({
      id: `profile.mappingDetails.mappingFields[44].subfields.${index}.fields.0.value-plugin`,
    }).click(),
  );
  cy.expect(addDonorsModal.exists());
  cy.do(addDonorsModal.find(TextField({ id: 'input-record-search' })).fillIn(value));
  cy.wait(1000);
  cy.do(addDonorsModal.find(searchButton).click());
  cy.expect(addDonorsModal.find(HTML(including('1 record found'))).exists());
  cy.do(MultiColumnListCell(value).click({ row: 0, columnIndex: 0 }));
};

const addDonorWithNewStatus = (value, index) => {
  cy.do([
    addDonorButton.click(),
    TextField({
      name: `profile.mappingDetails.mappingFields[44].subfields.${index}.fields.0.value`,
    }).fillIn(value),
  ]);
};

const addDonor = (profile) => {
  if (profile.donor) {
    for (let i = 0; i < profile.donor.length; i++) {
      const donorFieldIndex = profile.donor[i].index ?? i;

      if (profile.donor[i].existingStatus === true) {
        addDonorWithExistingStatus(profile.donor[i].value, donorFieldIndex);
      } else {
        addDonorWithNewStatus(profile.donor[i].value, donorFieldIndex);
      }
    }
  }
};

const addVendor = (profile) => {
  cy.wait(1000);
  cy.do([
    orderInformationAccordion.find(organizationLookUpButton).click(),
    organizationModal.find(searchField).fillIn(profile.vendor),
    organizationModal.find(searchButton).click(),
  ]);
  cy.expect(MultiColumnListCell(profile.vendor).exists());
  cy.do(MultiColumnListCell({ content: profile.vendor }).click());
};

const fillVendorByFirstResult = (vendorName, accordion = orderInformationAccordion) => {
  cy.do([
    accordion.find(organizationLookUpButton).click(),
    organizationModal.find(searchField).fillIn(vendorName),
    organizationModal.find(searchButton).click(),
  ]);
  selectFromResultsList();
};

const addMaterialSupplier = (profile) => {
  if (profile.materialSupplier) {
    cy.do([
      physicalResourceDetailsAccordion.find(organizationLookUpButton).click(),
      organizationModal.find(searchField).fillIn(profile.materialSupplier),
      organizationModal.find(searchButton).click(),
    ]);
    cy.expect(MultiColumnListCell(profile.materialSupplier).exists());
    cy.do(MultiColumnListCell({ content: profile.materialSupplier }).click());
  }
};

const addAccessProvider = (profile) => {
  if (profile.accessProvider) {
    cy.do([
      Accordion('E-resources details').find(organizationLookUpButton).click(),
      organizationModal.find(searchField).fillIn(profile.accessProvider),
      organizationModal.find(searchButton).click(),
    ]);
    cy.expect(MultiColumnListCell(profile.accessProvider).exists());
    cy.do(MultiColumnListCell({ content: profile.accessProvider }).click());
  }
};

const addVolume = (profile) => {
  if (profile.volume) {
    cy.do([
      physicalResourceDetailsAccordion.find(Button('Add volume')).click(),
      TextField('Volume').fillIn(profile.volume),
    ]);
  }
};
const fillSummaryInMappingProfile = (specialMappingProfile = defaultMappingProfile) => {
  cy.do([
    nameField.fillIn(specialMappingProfile.name),
    incomingRecordTypeField.choose(incomingRecordType.marcBib),
    existingRecordType.choose(specialMappingProfile.typeValue),
  ]);
  cy.wait(1500);
};
const fillSummaryForMarcAuthInMappingProfile = (specialMappingProfile = defaultMappingProfile) => {
  cy.do([
    nameField.fillIn(specialMappingProfile.name),
    incomingRecordTypeField.choose(incomingRecordType.marcAuth),
    existingRecordType.choose(specialMappingProfile.typeValue),
  ]);
  cy.wait(1500);
};
const fillFolioRecordType = (profile) => {
  cy.do(existingRecordType.choose(profile.typeValue));
  cy.wait(1500);
};
const fillInvoiceLineDescription = (description) => {
  cy.do(Accordion('Invoice line information').find(TextField('Description*')).fillIn(description));
};
const fillSummaryDescription = (text) => {
  cy.do(Accordion('Summary').find(TextArea('Description')).fillIn(text));
};
const fillMaterialType = (type) => cy.do(materialTypeField.fillIn(type));
const fillStatus = (itemStatus) => cy.do(TextField('Status').fillIn(itemStatus));
const fillPermanentLoanType = (loanType) =>
  cy.do(TextField('Permanent loan type').fillIn(`"${loanType}"`));
const fillInstanceStatusTerm = (statusTerm = INSTANCE_STATUS_TERM_NAMES.BATCH_LOADED) =>
  cy.do(TextField('Instance status term').fillIn(`"${statusTerm}"`));
// Repeatable holdings mapping field with "Add these to existing" action; rows = array of rows,
// each row is an array of subfields { name, path, value, required? }
const getHoldingsRepeatableMappingField = (name, path, rows) => ({
  name,
  enabled: true,
  path,
  value: '',
  subfields: rows.map((fields, order) => ({
    order,
    path,
    fields: fields.map((field) => ({ enabled: true, ...field })),
  })),
  repeatableFieldAction: 'EXTEND_EXISTING',
});
const fillHoldingsType = (type) => {
  cy.wait(1000);
  cy.do(TextField('Holdings type').fillIn(`"${type}"`));
};
// The form is a redux-form: in the latest Chrome it ignores the value which is set by the
// events dispatched from the code (even "choose" of the interactors), so the option is selected
// with the real key presses (cypress-real-events) of the focused select, like a user does it.
// selectOrName: the name attribute of the select, or a Select interactor
// One key press per step: the select is focused again and its selected option is read again
// before each press, because the form re-renders after a change and the next press of a quick
// series can be lost (the option stopped one step short in CI)
const pressKeysUntilOptionSelected = (select, optionText, pressesLeft) => {
  cy.do(select.focus());
  cy.focused()
    .should('match', 'select')
    .then(($select) => {
      const selectElement = $select[0];
      const steps =
        [...selectElement.options].findIndex((option) => option.label === optionText) -
        selectElement.selectedIndex;

      if (steps !== 0 && pressesLeft > 0) {
        cy.realPress(steps > 0 ? 'ArrowDown' : 'ArrowUp');
        pressKeysUntilOptionSelected(select, optionText, pressesLeft - 1);
      }
    });
};
const chooseOptionWithRealKeys = (selectOrName, optionText) => {
  const select = typeof selectOrName === 'string' ? Select({ name: selectOrName }) : selectOrName;

  pressKeysUntilOptionSelected(select, optionText, 10);
  cy.expect(select.has({ checkedOptionText: optionText }));
};
const selectAdminNotesAction = (numberOfmappingField, action = actions.addTheseToExisting) => {
  // number needs for using this method in filling fields for holdings and item profiles
  const adminNoteFieldName = `profile.mappingDetails.mappingFields[${numberOfmappingField}].repeatableFieldAction`;

  cy.do([
    Select({ name: adminNoteFieldName }).focus(),
    Select({ name: adminNoteFieldName }).choose(action),
  ]);
};
const selectActionForStatisticalCode = (number, action = actions.addTheseToExisting) => {
  // number needs for using this method in filling fields for holdings and item profiles
  chooseOptionWithRealKeys(
    `profile.mappingDetails.mappingFields[${number}].repeatableFieldAction`,
    action,
  );
};
const addStatisticalCode = (name, number, action) => {
  selectActionForStatisticalCode(number, action);
  cy.do(Button('Add statistical code').click());
  cy.wait(1500);
  cy.do(TextField('Statistical code').fillIn(`"${name}"`));
};
// The index of the repeatable field of the notes in the mapping fields of the profile
const noteMappingFieldIndexes = { holdingsNotes: 22, itemNotes: 25, checkInCheckOutNotes: 29 };
// Accordions of the mapping details, specific to each FOLIO record type
const mappingDetailsAccordionIds = {
  [FOLIO_RECORD_TYPE.INSTANCE]: ['title-data', 'identifiers'],
  [FOLIO_RECORD_TYPE.HOLDINGS]: ['holdings-details', 'holdings-location'],
  [FOLIO_RECORD_TYPE.ITEM]: ['item-data', 'enumeration-data'],
};
const getStaffOnlySelectName = (noteSection) => {
  const fieldIndex = noteMappingFieldIndexes[noteSection];

  return `profile.mappingDetails.mappingFields[${fieldIndex}].subfields[0].fields[2].booleanFieldAction`;
};
const getNoteActionSelectName = (noteSection) => {
  const fieldIndex = noteMappingFieldIndexes[noteSection];

  return `profile.mappingDetails.mappingFields[${fieldIndex}].repeatableFieldAction`;
};
const addItemNotes = (noteType, note, staffOnly) => {
  const noteFieldName = 'profile.mappingDetails.mappingFields[25].repeatableFieldAction';
  const selectName =
    'profile.mappingDetails.mappingFields[25].subfields[0].fields[2].booleanFieldAction';

  cy.do([
    Select({ name: noteFieldName }).focus(),
    Select({ name: noteFieldName }).choose(actions.addTheseToExisting),
    Button('Add item note').click(),
  ]);
  cy.wait(1000);
  // staffOnly is optional: the field is required, so a profile without it can't be saved
  if (staffOnly) {
    cy.do([Select({ name: selectName }).focus(), Select({ name: selectName }).choose(staffOnly)]);
  }
  cy.do([
    noteTypeField.focus(),
    noteTypeField.fillIn(noteType),
    noteField.focus(),
    noteField.fillIn(note),
  ]);
};

export default {
  incomingRecordType,
  materialType,
  permanentLoanType,
  statusField: status,
  catalogedDate,
  actions,
  addContributor,
  addProductId,
  addVendorReferenceNumber,
  addFundDistriction,
  addLocation,
  addDonor,
  addVendor,
  addMaterialSupplier,
  addAccessProvider,
  addVolume,
  selectFromResultsList,
  fillSummaryInMappingProfile,
  fillSummaryForMarcAuthInMappingProfile,
  fillSummaryDescription,
  fillInvoiceLineDescription,
  fillFolioRecordType,
  fillMaterialType,
  fillPermanentLoanType,
  fillStatus,
  fillInstanceStatusTerm,
  fillHoldingsType,
  selectOrganizationByName,
  selectAdminNotesAction,
  addStatisticalCode,
  selectActionForStatisticalCode,
  save,
  addItemNotes,
  waitLoading: () => {
    cy.expect(mappingProfilesForm.exists());
    cy.wait(2000);
  },

  fillInstanceMappingProfile: (profile) => {
    // Summary section
    fillSummaryInMappingProfile(profile);
    if (profile.catalogedDate) {
      cy.do(catalogedDateField.fillIn(profile.catalogedDate));
    }
    if (profile.instanceStatusTerm) {
      fillInstanceStatusTerm(profile.instanceStatusTerm);
    }
    if (profile.statisticalCode) {
      addStatisticalCode(profile.statisticalCode, 8);
    }
    save();
    cy.expect(saveButton.absent());
  },

  fillHoldingsMappingProfile: (profile) => {
    // Summary section
    fillSummaryInMappingProfile(profile);
    if (profile.permanentLocation) {
      cy.do(permanentLocationField.fillIn(profile.permanentLocation));
    }
    if (profile.holdingsType) {
      fillHoldingsType(profile.holdingsType);
    }
    if (profile.callNumberType) {
      cy.do(TextField('Call number type').fillIn(`"${profile.callNumberType}"`));
    }
    if (profile.callNumber) {
      cy.do(TextField('Call number').fillIn(profile.callNumber));
    }
    if (profile.relationship) {
      cy.get('[name="profile.mappingDetails.mappingFields[23].repeatableFieldAction"]').select(
        'Add these to existing',
      );
      cy.do([
        Button('Add electronic access').click(),
        relationshipField.fillIn(`"${profile.relationship}"`),
      ]);
    }
    if (profile.uri) {
      cy.do(uriField.fillIn(profile.uri));
    }
    if (profile.linkText) {
      cy.do(linkTextField.fillIn(profile.linkText));
    }
    save();
    cy.expect(saveButton.absent());
  },

  fillItemMappingProfile: (profile) => {
    // Summary section
    fillSummaryInMappingProfile(profile);
    if (profile.materialType) {
      fillMaterialType(profile.materialType);
    }
    if (profile.permanentLoanType) {
      fillPermanentLoanType(profile.permanentLoanType);
    }
    if (profile.status) {
      fillStatus(`"${profile.status}"`);
    }
    if (profile.statisticalCode) {
      addStatisticalCode(profile.statisticalCode, 6);
    }
    if (profile.noteType) {
      addItemNotes(profile.noteType, profile.note, profile.staffOnly);
    }
    save();
    cy.expect(saveButton.absent());
  },

  fillMappingProfile: (specialMappingProfile = defaultMappingProfile) => {
    fillSummaryInMappingProfile(specialMappingProfile);
    if (specialMappingProfile.typeValue === holdingsType) {
      if (specialMappingProfile.permanentLocation) {
        cy.do(permanentLocationField.fillIn(specialMappingProfile.permanentLocation));
      }

      if (specialMappingProfile.electronicAccess) {
        cy.get('[name="profile.mappingDetails.mappingFields[23].repeatableFieldAction"]').select(
          specialMappingProfile.electronicAccess.action,
        );
        cy.do([
          Button('Add electronic access').click(),
          relationshipField.fillIn(specialMappingProfile.electronicAccess.relationship),
          uriField.fillIn(specialMappingProfile.electronicAccess.uri),
          linkTextField.fillIn(specialMappingProfile.electronicAccess.linkText),
        ]);
      }

      if (specialMappingProfile.discoverySuppress) {
        cy.get('[name="profile.mappingDetails.mappingFields[0].booleanFieldAction"]').select(
          specialMappingProfile.discoverySuppress,
        );
      }

      if (specialMappingProfile.callNumberType) {
        cy.do(TextField('Call number type').fillIn(specialMappingProfile.callNumberType));
      }

      if (specialMappingProfile.callNumber) {
        cy.do(TextField('Call number').fillIn(specialMappingProfile.callNumber));
      }
    } else if (specialMappingProfile.typeValue === itemType) {
      cy.wait(1500);
      cy.intercept('loan-types?*').as('getType');
      cy.do(materialTypeField.fillIn(materialType));
      cy.do(TextField('Permanent loan type').fillIn(permanentLoanType));
      cy.wait('@getType');
      // wait accepted values to be filled
      // eslint-disable-next-line cypress/no-unnecessary-waiting
      cy.wait(1800);
      cy.do(TextField('Status').fillIn(status));
    } else if (specialMappingProfile.typeValue === FOLIO_RECORD_TYPE.INSTANCE) {
      if ('update' in specialMappingProfile) {
        cy.wait(1500);
        cy.do([
          catalogedDateField.fillIn(catalogedDate),
          TextField('Instance status term').fillIn(`"${INSTANCE_STATUS_TERM_NAMES.BATCH_LOADED}"`),
        ]);
        // wait accepted values to be filled
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(1800);
      } else {
        cy.do(catalogedDateField.fillIn(catalogedDate));
      }
    }
    save();
  },

  fillMappingProfileForUpdate: (specialMappingProfile = defaultMappingProfile) => {
    fillSummaryInMappingProfile(specialMappingProfile);
    specialMappingProfile.fillProfile();
    save();
    cy.expect(saveButton.absent());
  },

  fillInvoiceMappingProfile: (profile) => {
    // Summary section
    cy.do([
      nameField.fillIn(profile.name),
      incomingRecordTypeField.choose(profile.incomingRecordType),
      existingRecordType.choose(profile.typeValue),
    ]);
    cy.wait(1500);
    cy.get('#mapping-profiles-form').find('textarea[name="profile.description"]').clear();
    cy.wait(1000);
    if (profile.description) {
      fillSummaryDescription(profile.description);
    }
    // Invoice information section
    if (profile.batchGroup) {
      cy.do(batchGroupField.fillIn(profile.batchGroup));
    }
    if (profile.lockTotalAmount) {
      cy.do(TextField('Lock total amount').fillIn(profile.lockTotalAmount));
    }
    if (profile.invoiceNote) {
      cy.do(TextArea('Note').fillIn(profile.invoiceNote));
    }
    if (profile.acquisitionsUnits) {
      cy.do(TextField('Acquisitions units').fillIn(profile.acquisitionsUnits));
    }
    // Vendor information section
    if (profile.organizationName) {
      selectOrganizationByName(profile.organizationName, Accordion('Vendor information'));
    }
    if (profile.accountingCode) {
      cy.do(
        Accordion('Vendor information')
          .find(TextField('Accounting code'))
          .fillIn(`${profile.accountingCode}`),
      );
    }
    // Extended information section
    if (profile.paymentMethod) {
      cy.do(paymentMethodField.fillIn(profile.paymentMethod));
    }
    if (profile.currency) {
      cy.do(currencyField.fillIn(`"${profile.currency}"`));
    }
    // Invoice line information section
    if (profile.invoiceLinePOlDescription) {
      fillInvoiceLineDescription(profile.invoiceLinePOlDescription);
    }
    if (profile.polNumber) {
      cy.do(TextField('PO line number').fillIn(profile.polNumber));
    }
    if (profile.polVendorReferenceNumber) {
      cy.do(TextField('Vendor reference number').fillIn(profile.polVendorReferenceNumber));
    }
    if (profile.subTotal) {
      cy.do(TextField('Sub-total*').fillIn(profile.subTotal));
    }
    if (profile.subscriptionInfo) {
      cy.do(TextField('Subscription info').fillIn(profile.subscriptionInfo));
    }
    if (profile.subscriptionStartDate) {
      cy.do(TextField('Subscription start date').fillIn(profile.subscriptionStartDate));
    }
    if (profile.subscriptionEndDate) {
      cy.do(TextField('Subscription end date').fillIn(profile.subscriptionEndDate));
    }
    if (profile.comment) {
      cy.do(TextField('Comment').fillIn(profile.comment));
    }
    save();
  },

  fillMappingProfileForMatch: (specialMappingProfile = defaultMappingProfile) => {
    fillSummaryInMappingProfile(specialMappingProfile);
    if (specialMappingProfile.typeValue === holdingsType) {
      cy.do(TextField('Holdings type').fillIn('"Monograph"'));
      // wait accepted values to be filed
      cy.wait(1500);
      cy.do(permanentLocationField.fillIn('980$a'));
      cy.do(TextField('Call number type').fillIn('"Library of Congress classification"'));
      // wait accepted values to be filled
      cy.wait(1500);
      cy.do(TextField('Call number').fillIn('980$b " " 980$c'));
    } else if (specialMappingProfile.typeValue === itemType) {
      cy.do(TextField('Barcode').fillIn('981$b'));
      cy.do(TextField('Copy number').fillIn('981$b'));
      cy.do(TextField('Status').fillIn(status));
    } else if (specialMappingProfile.typeValue === FOLIO_RECORD_TYPE.INSTANCE) {
      if ('update' in specialMappingProfile) {
        cy.do([
          catalogedDateField.fillIn(catalogedDate),
          TextField('Instance status term').fillIn(`"${INSTANCE_STATUS_TERM_NAMES.BATCH_LOADED}"`),
        ]);
        // wait accepted values to be filled
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(1800);
      }
    }
    save();
  },

  fillOrderMappingProfile: (profile, options = {}) => {
    const { useFirstVendorResult = false, typeVendorValue = false, skipLocation = false } = options;

    // Summary section
    fillSummaryInMappingProfile(profile);
    // Order information section
    cy.do([
      purchaseOrderStatus.fillIn(`"${profile.orderStatus}"`),
      orderInformationAccordion.find(approvedCheckbox).click(),
    ]);
    if (typeVendorValue) {
      cy.do(vendor.fillIn(`"${profile.vendor}"`));
    } else if (useFirstVendorResult) {
      fillVendorByFirstResult(profile.vendor);
    } else {
      addVendor(profile);
    }
    if (profile.reEncumber) {
      cy.do(reEncumberField.fillIn(`"${profile.reEncumber}"`));
    }
    if (profile.acquisitionsUnits) {
      cy.do(TextField('Acquisitions units').fillIn(`"${profile.acquisitionsUnits}"`));
    }
    // Order line information
    cy.do(titleField.fillIn(profile.title));
    if (profile.mustAcknowledgeReceivingNote) {
      cy.do(mustAcknoledgeReceivingNoteField.fillIn(`"${profile.mustAcknowledgeReceivingNote}"`));
    }
    if (profile.publicationDate) {
      cy.do([
        publicationDateField.fillIn(profile.publicationDate),
        publisherField.fillIn(profile.publisher),
      ]);
    }
    if (profile.edition) {
      cy.do(editionField.fillIn(profile.edition));
    }
    addContributor(profile);
    addProductId(profile);
    if (profile.internalNote) {
      cy.do(internalNoteField.fillIn(profile.internalNote));
    }
    cy.do([
      acquisitionMethodField.fillIn(`"${profile.acquisitionMethod}"`),
      orderFormatField.fillIn(`"${profile.orderFormat}"`),
    ]);
    if (profile.receiptStatus) {
      cy.do(receiptStatusField.fillIn(`"${profile.receiptStatus}"`));
    }
    if (profile.paymentStatus) {
      cy.do(paymentStatusField.fillIn(`"${profile.paymentStatus}"`));
    }
    if (profile.selector) {
      cy.do(selectorField.fillIn(profile.selector));
    }
    if (profile.cancellationRestriction) {
      cy.do(cancellationRestrictionField.fillIn(`"${profile.cancellationRestriction}"`));
    }
    if (profile.rush) {
      cy.do(rushField.fillIn(profile.rush));
    }
    cy.do(receivingWorkflowField.fillIn(`"${profile.receivingWorkflow}"`));
    addVendorReferenceNumber(profile);
    if (profile.instructionsToVendor) {
      cy.do(TextArea('Instructions to vendor').fillIn(profile.instructionsToVendor));
    }
    if (profile.accountNumber) {
      cy.do(accountNumberField.fillIn(profile.accountNumber));
    }
    if (profile.physicalUnitPrice) {
      cy.do([
        physicalUnitPrice.fillIn(profile.physicalUnitPrice),
        quantityPhysicalField.fillIn(profile.quantityPhysical),
      ]);
    }
    cy.do(currencyField.fillIn(`"${profile.currency}"`));
    if (profile.quantityElectronic) {
      cy.do(quantityElectronicField.fillIn(profile.quantityElectronic));
    }
    if (profile.electronicUnitPrice) {
      cy.do(electronicUnitPriceField.fillIn(profile.electronicUnitPrice));
    }
    addFundDistriction(profile);
    if (!skipLocation) {
      addLocation(profile);
    }
    addMaterialSupplier(profile);
    if (profile.createInventory) {
      cy.do(
        physicalResourceDetailsAccordion
          .find(TextField('Create inventory'))
          .fillIn(`"${profile.createInventory}"`),
      );
    }
    if (profile.createInventoryElectronic) {
      cy.do(
        electronicResourceDetailsAccordion
          .find(TextField('Create inventory'))
          .fillIn(`"${profile.createInventoryElectronic}"`),
      );
    }
    if (profile.materialType) {
      cy.do(
        physicalResourceDetailsAccordion
          .find(materialTypeField)
          .fillIn(`"${profile.materialType}"`),
      );
    }
    if (profile.materialTypeElectronic) {
      cy.do(
        electronicResourceDetailsAccordion
          .find(materialTypeField)
          .fillIn(`"${profile.materialTypeElectronic}"`),
      );
    }
    addVolume(profile);
    if (profile.accessProvider) {
      cy.do(TextField('Access provider').fillIn(`"${profile.accessProvider}"`));
    }
    addDonor(profile);
  },

  fillTextFieldInAccordion: (accordionName, fieldName, value) => {
    cy.do(Accordion(accordionName).find(TextField(fieldName)).fillIn(value));
  },
  addName: (name) => cy.do(nameField.fillIn(name)),
  addIncomingRecordType: (type) => cy.do(incomingRecordTypeField.choose(type)),
  addFolioRecordType: (folioType) => {
    cy.do(existingRecordType.choose(folioType));
    cy.wait(1500);
  },
  fillTemporaryLocation: (location) => cy.do(TextField('Temporary').fillIn(location)),
  fillDigitizationPolicy: (policy) => cy.do(TextField('Digitization policy').fillIn(policy)),
  fillCallNumber: (number) => cy.do(TextField('Call number').fillIn(number)),
  fillNumberOfPieces: (number) => cy.do(TextField('Number of pieces').fillIn(number)),
  fillBarcode: (barcode) => cy.do(TextField('Barcode').fillIn(barcode)),
  fillItemIdentifier: (identifier) => cy.do(TextField('Item identifier').fillIn(identifier)),
  fillAccessionNumber: (number) => cy.do(TextField('Accession number').fillIn(number)),
  fillCopyNumber: (number) => cy.do(TextField('Copy number').fillIn(number)),
  fillEnumeration: (value) => cy.do(TextField(INVENTORY_ITEMS.ENUMERATION).fillIn(value)),
  fillVendorInvoiceNumber: (number) => cy.do(TextField('Vendor invoice number*').fillIn(number)),
  fillQuantity: (quantity) => cy.do(TextField('Quantity*').fillIn(quantity)),
  fillSubTotal: (number) => cy.do(TextField('Sub-total*').fillIn(number)),
  fillPurchaseOrderStatus: (orderStatus) => cy.do(purchaseOrderStatus.fillIn(`"${orderStatus}"`)),
  fillMaterialTypeForElectronicResource: (type) => {
    cy.do(eResourcesDetailsAccordion.find(TextField('Material type')).fillIn(type));
  },
  fillMaterialTypeForPhysicalResource: (type) => {
    cy.do(physicalResourceDetailsAccordion.find(TextField('Material type')).fillIn(type));
  },
  fillOrderFormat: (format) => cy.do(orderFormatField.fillIn(format)),
  fillCreateInventoryForElectronicResource: (inventory) => {
    cy.do(eResourcesDetailsAccordion.find(TextField('Create inventory')).fillIn(inventory));
  },
  fillCreateInventoryForPhysicalResource: (inventory) => {
    cy.do(physicalResourceDetailsAccordion.find(TextField('Create inventory')).fillIn(inventory));
  },

  fillMappingProfileForUpdatesMarc: (specialMappingProfile = defaultMappingProfile) => {
    fillSummaryInMappingProfile(specialMappingProfile);
    cy.do(
      Select({ name: 'profile.mappingDetails.marcMappingOption' }).choose(
        actionsFieldMappingsForMarc.update,
      ),
    );
  },

  fillMappingProfileForUpdatesMarcAuthority: (specialMappingProfile = defaultMappingProfile) => {
    fillSummaryForMarcAuthInMappingProfile(specialMappingProfile);
    cy.do(
      Select({ name: 'profile.mappingDetails.marcMappingOption' }).choose(
        actionsFieldMappingsForMarc.update,
      ),
    );
  },

  addStatisticalCodeWithSeveralCodes(firstCode, secondCode, number, action) {
    selectActionForStatisticalCode(number, action);
    cy.do([
      Button('Add statistical code').click(),
      TextField({
        name: `profile.mappingDetails.mappingFields[${number}].subfields.0.fields.0.value`,
      }).fillIn(`"${firstCode}"`),
      Button('Add statistical code').click(),
      TextField({
        name: `profile.mappingDetails.mappingFields[${number}].subfields.1.fields.0.value`,
      }).fillIn(`"${secondCode}"`),
    ]);
  },

  addAdministrativeNote: (note, numberOfmappingField, action) => {
    selectAdminNotesAction(numberOfmappingField, action);
    cy.do(Button('Add administrative note').click());
    cy.wait(1000);
    cy.do(TextField('Administrative note').fillIn(`"${note}"`));
  },

  changedExistingAdminNote(notes, numberOfmappingField) {
    for (let i = 0; i < notes.length; i++) {
      const subfieldIndex = i;
      const adminNoteNextFieldName = `profile.mappingDetails.mappingFields[${numberOfmappingField}].subfields.${subfieldIndex}.fields.0.value`;

      cy.do(TextField({ name: `${adminNoteNextFieldName}` }).fillIn(notes[i]));
    }
  },

  addAdminNoteAndValidateCorrectValue(notes, numberOfmappingField) {
    selectAdminNotesAction(numberOfmappingField);
    for (let i = 0; i < notes.length; i++) {
      const subfieldIndex = i;
      const adminNoteNextFieldName = `profile.mappingDetails.mappingFields[${numberOfmappingField}].subfields.${subfieldIndex}.fields.0.value`;

      cy.do([
        Button('Add administrative note').click(),
        TextField({ name: `${adminNoteNextFieldName}` }).fillIn(notes[i]),
      ]);
      cy.expect(
        TextField({ name: `${adminNoteNextFieldName}` }).has({
          error: 'Non-MARC value must use quotation marks',
        }),
      );
    }
  },

  addElectronicAccess: (
    typeValue,
    relationship,
    uri,
    linkText = '',
    materialsSpecified = '',
    urlPublicNote = '',
  ) => {
    cy.do([Button('Add electronic access').click()]);
    cy.wait(1500);
    cy.do([
      relationshipField.focus(),
      relationshipField.fillIn(relationship),
      uriField.focus(),
      uriField.fillIn(uri),
      linkTextField.focus(),
      linkTextField.fillIn(linkText),
      materialsSpecifiedField.focus(),
      materialsSpecifiedField.fillIn(materialsSpecified),
      urlPublicNoteField.focus(),
      urlPublicNoteField.fillIn(urlPublicNote),
    ]);
    if (typeValue === 'Holdings') {
      cy.wait(1000);
      cy.do([
        Select({ name: 'profile.mappingDetails.mappingFields[23].repeatableFieldAction' }).focus(),
        Select({ name: 'profile.mappingDetails.mappingFields[23].repeatableFieldAction' }).choose(
          actions.addTheseToExisting,
        ),
      ]);
    }
    if (typeValue === 'Item') {
      cy.do([
        Select({ name: 'profile.mappingDetails.mappingFields[32].repeatableFieldAction' }).focus(),
        Select({ name: 'profile.mappingDetails.mappingFields[32].repeatableFieldAction' }).choose(
          actions.addTheseToExisting,
        ),
      ]);
    }
  },

  addHoldingsStatements: (statement, action = actions.addTheseToExisting) => {
    cy.do([
      Select({ name: 'profile.mappingDetails.mappingFields[16].repeatableFieldAction' }).focus(),
      Select({ name: 'profile.mappingDetails.mappingFields[16].repeatableFieldAction' }).choose(
        action,
      ),
      Button('Add holdings statement').click(),
      TextField('Holdings statement').fillIn(`"${statement}"`),
      TextField('Statement public note').fillIn(`"${statement}"`),
    ]);
  },

  addSuppressFromDiscovery: (suppressFromDiscavery = 'Mark for all affected records') => {
    chooseOptionWithRealKeys(suppressFromDiscoverySelect, suppressFromDiscavery);
  },

  addStaffSuppress: (staffSuppress) => {
    chooseOptionWithRealKeys(staffSuppressSelect, staffSuppress);
  },

  addPreviouslyHeld: (previouslyHeld) => {
    chooseOptionWithRealKeys(previouslyHeldSelect, previouslyHeld);
  },

  addNatureOfContentTerms: (value) => {
    const contentTerms = 'profile.mappingDetails.mappingFields[22].repeatableFieldAction';

    chooseOptionWithRealKeys(contentTerms, actions.addTheseToExisting);
    cy.do(Button('Add nature of content term').click());
    cy.wait(1000);
    cy.do(TextField('Nature of content term').fillIn(value));
  },

  fillPermanentLocation: (location) => cy.do(permanentLocationField.fillIn(location)),
  fillCatalogedDate: (date = catalogedDate) => {
    cy.do(catalogedDateField.fillIn(date));
    cy.wait(1500);
  },
  fillCallNumberType: (type) => cy.do(TextField('Call number type').fillIn(type)),
  fillCallNumberPrefix: (prefix) => cy.do(TextField('Call number prefix').fillIn(prefix)),
  fillcallNumberSuffix: (sufix) => cy.do(TextField('Call number suffix').fillIn(sufix)),
  fillTemporaryLoanType: (loanType) => cy.do(TextField('Temporary loan type').fillIn(loanType)),
  fillIllPolicy: (policy) => cy.do(TextField('ILL policy').fillIn(`"${policy}"`)),
  fillBatchGroup: (group) => cy.do(batchGroupField.fillIn(group)),
  // "Batch group" lives in the "Invoice information" accordion (Section id="invoice-information",
  // per fieldMappingProfileEditForm.js) - same "last matching button" pattern as
  // verifyProductIdTypeDropdown uses for its own accordion's Accepted values button
  openBatchGroupAcceptedValues: () => {
    cy.get('#invoice-information').find('button:contains("Accepted values"):last').click();
    cy.expect(DropdownMenu({ visible: true }).exists());
  },
  // "Acquisitions units" lives in the same "Invoice information" accordion - it is the 3rd
  // "Accepted values" button rendered in that accordion
  openAcquisitionsUnitsAcceptedValues: () => {
    cy.get('#invoice-information').find('button:contains("Accepted values"):eq(2)').click();
    cy.expect(DropdownMenu({ visible: true }).exists());
  },
  // "Accounting code" lives in the "Vendor information" accordion (Section id="vendor-information",
  // per fieldMappingProfileEditForm.js) - it is the only "Accepted values" button rendered there
  openAccountingCodeAcceptedValues: () => {
    cy.get('#vendor-information').find('button:contains("Accepted values"):last').click();
    cy.expect(DropdownMenu({ visible: true }).exists());
  },
  getAcceptedValuesDropdownItems: () => {
    return cy
      .then(() => DropdownMenu({ visible: true }).buttons())
      .then((buttons) => {
        return [...buttons].map((button) => button.textContent.trim()).filter(Boolean);
      });
  },
  fillPaymentMethod: (method) => cy.do(paymentMethodField.fillIn(method)),
  fillCurrency: (currency) => cy.do(currencyField.fillIn(currency)),
  fillInvoiceDate: (date) => cy.do(TextField('Invoice date*').fillIn(date)),

  addHoldingsNotes: (type, note, staffOnly) => {
    const holdingsNoteTypeFieldName =
      'profile.mappingDetails.mappingFields[22].repeatableFieldAction';
    const selectName =
      'profile.mappingDetails.mappingFields[22].subfields[0].fields[2].booleanFieldAction';

    cy.do([
      Select({ name: holdingsNoteTypeFieldName }).focus(),
      Select({ name: holdingsNoteTypeFieldName }).choose(actions.addTheseToExisting),
      Button('Add holdings note').click(),
    ]);
    cy.wait(1000);
    // staffOnly is optional: the field is required, so a profile without it can't be saved
    if (staffOnly) {
      cy.do([Select({ name: selectName }).focus(), Select({ name: selectName }).choose(staffOnly)]);
    }
    cy.do([
      noteField.focus(),
      noteField.fillIn(`"${note}"`),
      noteTypeField.focus(),
      noteTypeField.fillIn(type),
    ]);
  },

  addCheckInCheckOutNote: (noteType, note, staffOnly) => {
    const noteFieldName = 'profile.mappingDetails.mappingFields[29].repeatableFieldAction';
    const selectName =
      'profile.mappingDetails.mappingFields[29].subfields[0].fields[2].booleanFieldAction';

    cy.do([
      Select({ name: noteFieldName }).focus(),
      Select({ name: noteFieldName }).choose(actions.addTheseToExisting),
      Button('Add check in / check out note').click(),
      loanAndAvailabilityAccordion.find(noteTypeField).fillIn(noteType),
      loanAndAvailabilityAccordion.find(noteField).fillIn(note),
    ]);
    // staffOnly is optional: the field is required, so a profile without it can't be saved
    if (staffOnly) {
      cy.do([Select({ name: selectName }).focus(), Select({ name: selectName }).choose(staffOnly)]);
    }
  },

  // The "Staff only" field of a note is required (the browser validates it on saving): the
  // profile is not saved, the field is invalid and focused, the browser asks to select an item.
  // noteSection: 'holdingsNotes' | 'itemNotes' | 'checkInCheckOutNotes'
  verifyStaffOnlyRequired: (noteSection) => {
    const selectName = getStaffOnlySelectName(noteSection);

    cy.expect(Select({ name: selectName }).has({ required: true, hasValue: false, focused: true }));
    cy.get(`select[name="${selectName}"]`).should(($select) => {
      expect($select[0].validationMessage).to.contain('Please select an item in the list');
    });
  },

  selectStaffOnly: (noteSection, option) => {
    chooseOptionWithRealKeys(getStaffOnlySelectName(noteSection), option);
  },

  // The "Select action" of the notes ("Add these to existing" by default); the methods which add
  // the notes choose it too, but the latest Chrome doesn't keep that value - see
  // chooseOptionWithRealKeys. Nothing is pressed when the option is selected already
  selectNoteAction: (noteSection, action = actions.addTheseToExisting) => {
    chooseOptionWithRealKeys(getNoteActionSelectName(noteSection), action);
  },

  addNextCheckInCheckOutNote: (noteType, note, staffOnly, rowIndex) => {
    const targetRow = loanAndAvailabilityAccordion.find(RepeatableFieldItem({ index: rowIndex }));

    cy.do(Button('Add check in / check out note').click());
    cy.do([targetRow.find(noteTypeField).fillIn(noteType), targetRow.find(noteField).fillIn(note)]);
    cy.expect([
      targetRow.find(noteTypeField).has({ value: noteType }),
      targetRow.find(noteField).has({ value: note }),
    ]);
    cy.do([
      targetRow.find(Select(including('Staff only'))).focus(),
      targetRow.find(Select(including('Staff only'))).choose(staffOnly),
    ]);
    cy.expect(
      targetRow.find(Select(including('Staff only'))).has({ checkedOptionText: staffOnly }),
    );
  },

  fillVendorName: (vendorName) => {
    selectOrganizationByName(vendorName, Accordion('Vendor information'));
  },

  addFieldMappingsForMarc: () => {
    cy.do(
      Select({ name: 'profile.mappingDetails.marcMappingOption' }).choose(
        actionsFieldMappingsForMarc.modify,
      ),
    );
  },

  fillModificationSectionWithAdd: ({
    action,
    field,
    ind1,
    ind2,
    subfield,
    data,
    subaction,
    subfieldInd1,
    subfieldData,
  }) => {
    cy.do([
      Select({ name: 'profile.mappingDetails.marcMappingDetails[0].action' }).choose(action),
      TextField({ name: 'profile.mappingDetails.marcMappingDetails[0].field.field' }).fillIn(field),
      TextField({ name: 'profile.mappingDetails.marcMappingDetails[0].field.indicator1' }).fillIn(
        ind1,
      ),
      TextField({ name: 'profile.mappingDetails.marcMappingDetails[0].field.indicator2' }).fillIn(
        ind2,
      ),
      TextField({
        name: 'profile.mappingDetails.marcMappingDetails[0].field.subfields[0].subfield',
      }).fillIn(subfield),
      TextArea({
        name: 'profile.mappingDetails.marcMappingDetails[0].field.subfields[0].data.text',
      }).fillIn(data),
    ]);
    // TODO need to wait until row will be filled
    cy.wait(2000);
    if (subaction) {
      cy.do([
        Select({
          name: 'profile.mappingDetails.marcMappingDetails[0].field.subfields[0].subaction',
        }).choose(subaction),
        TextField({
          name: 'profile.mappingDetails.marcMappingDetails[0].field.subfields[1].subfield',
        }).fillIn(subfieldInd1),
        TextArea({
          name: 'profile.mappingDetails.marcMappingDetails[0].field.subfields[1].data.text',
        }).fillIn(subfieldData),
      ]);
    }
  },

  fillModificationSectionWithDelete: (action, fieldNumber, number) => {
    cy.do(
      Select({ name: `profile.mappingDetails.marcMappingDetails[${number}].action` }).choose(
        action,
      ),
    );
    cy.do(
      TextField({
        name: `profile.mappingDetails.marcMappingDetails[${number}].field.field`,
      }).fillIn(fieldNumber),
    );
    cy.expect(
      TextField({ name: `profile.mappingDetails.marcMappingDetails[${number}].field.field` }).has({
        value: fieldNumber,
      }),
    );
    cy.wait(1500);
  },

  addNewFieldInModificationSection: () => {
    cy.get('div[class^="tableRow-"]')
      .last()
      .then((elem) => {
        elem[0].querySelector('button[icon="plus-sign"]').click();
      });
  },

  addFormerHoldings: (name, action = actions.addTheseToExisting) => {
    // number needs for using this method in filling fields for holdings and item profiles
    const formerHoldingsFieldName = 'profile.mappingDetails.mappingFields[2].repeatableFieldAction';

    cy.do([
      Select({ name: formerHoldingsFieldName }).focus(),
      Select({ name: formerHoldingsFieldName }).choose(action),
      Button('Add former holdings identifier').click(),
    ]);
    cy.wait(1000);
    cy.do(TextField('Former holdings ID').fillIn(`"${name}"`));
  },

  addExpenseClass: (fundDistributionSource) => {
    cy.do([
      Select({
        name: 'profile.mappingDetails.mappingFields[27].subfields.0.fields.14.value',
      }).focus(),
      Select({
        name: 'profile.mappingDetails.mappingFields[27].subfields.0.fields.14.value',
      }).choose(fundDistributionSource),
    ]);
    cy.expect(
      Select({ name: 'profile.mappingDetails.mappingFields[27].subfields.0.fields.14.value' }).has({
        error: 'One or more values must be added before the profile can be saved.',
      }),
    );
    cy.do(Button('Add fund distribution').click());
    cy.wait(3000);
    cy.get('#invoice-line-fund-distribution [class*=repeatableFieldItem]')
      .find('button:contains("Accepted values"):last')
      .click();
  },

  addFormerIdentifier: (value, action = actions.addTheseToExisting) => {
    cy.do([
      Select({ name: 'profile.mappingDetails.mappingFields[5].repeatableFieldAction' }).focus(),
      Select({ name: 'profile.mappingDetails.mappingFields[5].repeatableFieldAction' }).choose(
        action,
      ),
      Button('Add former identifier').click(),
      TextField('Former Identifier').fillIn(`"${value}"`),
    ]);
  },

  addFieldToMarcBibUpdate({ field, ind1, ind2, subfield }) {
    cy.do([
      Accordion({ id: 'edit-field-mappings-for-marc-updates' }).find(Button('Add field')).click(),
      TextField({ name: 'profile.mappingDetails.marcMappingDetails[0].field.field' }).fillIn(field),
      TextField({ name: 'profile.mappingDetails.marcMappingDetails[0].field.indicator1' }).fillIn(
        ind1,
      ),
      TextField({ name: 'profile.mappingDetails.marcMappingDetails[0].field.indicator2' }).fillIn(
        ind2,
      ),
      TextField({
        name: 'profile.mappingDetails.marcMappingDetails[0].field.subfields[0].subfield',
      }).fillIn(subfield),
    ]);
  },

  fillMissingPieces: (value) => cy.do(TextField('Missing pieces').fillIn(value)),

  verifyExpenseClassesIsPresentedInDropdown: (value) => {
    cy.expect(DropdownMenu({ visible: true }).find(HTML(value)).exists());
  },

  markFieldForProtection: (field) => {
    cy.get('div[class^="mclRow--"]')
      .find('div[class^="mclCell-"]')
      .contains(field)
      .then((elem) => {
        elem.parent()[0].querySelector('input[type="checkbox"]').click();
      });
    // TODO wait until checkbox will be marked
    cy.wait(2000);
  },

  createModifyMarcBibMappingProfileViaApi: (profile) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name: profile.name,
            incomingRecordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
            existingRecordType: EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
            mappingDetails: {
              name: 'marcBib',
              recordType: 'MARC_BIBLIOGRAPHIC',
              marcMappingDetails: [
                {
                  order: 0,
                  field: {
                    subfields: [
                      {
                        subaction: null,
                        data: {
                          text: profile.updatingText,
                        },
                        subfield: profile.subfield,
                      },
                    ],
                    field: profile.fieldNumber,
                    indicator2: profile.indicator2,
                  },
                  action: 'ADD',
                },
              ],
              marcMappingOption: 'MODIFY',
            },
          },
          addedRelations: [],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  // MARC modifications profile (MARC Bibliographic -> MARC Bibliographic) with a "Delete" action for
  // each of profile.deleteFields (tags, e.g. ['977', '978']); indicators and subfield of the rows
  // are "*" (all) - the shape was captured from the UI form (fillModificationSectionWithDelete)
  createDeleteFieldsMarcBibMappingProfileViaApi: (profile) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name: profile.name,
            incomingRecordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
            existingRecordType: EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
            mappingDetails: {
              name: 'marcBib',
              recordType: 'MARC_BIBLIOGRAPHIC',
              marcMappingDetails: profile.deleteFields.map((tag, index) => ({
                order: index,
                field: {
                  subfields: [{ subaction: null, position: null, data: null, subfield: '*' }],
                  indicator1: '*',
                  indicator2: '*',
                  field: tag,
                },
                action: 'DELETE',
              })),
              marcMappingOption: 'MODIFY',
            },
          },
          addedRelations: [],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  createInstanceMappingProfileViaApi: (profile) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name: profile.name,
            incomingRecordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
            existingRecordType: EXISTING_RECORD_NAMES.INSTANCE,
            mappingDetails: {
              name: 'instance',
              recordType: EXISTING_RECORD_NAMES.INSTANCE,
              // optional: profile.catalogedDate, e.g. '###TODAY###'
              mappingFields: profile.catalogedDate
                ? [
                    {
                      name: 'catalogedDate',
                      enabled: true,
                      path: 'instance.catalogedDate',
                      value: profile.catalogedDate,
                      subfields: [],
                    },
                  ]
                : [],
            },
          },
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  // holdingsType and electronic access (relationship/uri/linkText/materialsSpecified/urlPublicNote)
  // are optional, additive to the base permanentLocationId field - shapes captured via a live
  // network probe of the UI form (NewFieldMappingProfile.fillHoldingsType/addElectronicAccess).
  // permanentLocation must be the bare location name (e.g. LOCATION_NAMES.ANNEX) - this method
  // already wraps it in quotes itself, so a pre-quoted value here double-quotes and fails to
  // resolve during import
  createHoldingsMappingProfileViaApi: (profile) => {
    // eslint-disable-next-line no-unused-vars
    let locationId;

    if (profile.permanentLocation === LOCATION_NAMES.MAIN_LIBRARY_UI) {
      cy.getLocations({ query: `name="${LOCATION_NAMES.MAIN_LIBRARY}"` }).then((res) => {
        locationId = res.id;
      });
    }
    if (profile.permanentLocation === LOCATION_NAMES.ANNEX_UI) {
      cy.getLocations({ query: `name="${LOCATION_NAMES.ANNEX}"` }).then((res) => {
        locationId = res.id;
      });
    }
    if (profile.permanentLocation === LOCATION_NAMES.ONLINE_UI) {
      cy.getLocations({ query: `name="${LOCATION_NAMES.ONLINE}"` }).then((res) => {
        locationId = res.id;
      });
    }

    const mappingFields = [
      {
        name: 'permanentLocationId',
        enabled: true,
        path: 'holdings.permanentLocationId',
        value: `"${profile.permanentLocation}"`,
        subfields: [],
        acceptedValues: {
          locationId: profile.permanentLocation,
        },
      },
    ];

    if (profile.holdingsType) {
      mappingFields.push({
        name: 'holdingsTypeId',
        enabled: true,
        path: 'holdings.holdingsTypeId',
        value: `"${profile.holdingsType}"`,
        subfields: [],
      });
    }

    if (profile.temporaryLocation) {
      mappingFields.push({
        name: 'temporaryLocationId',
        enabled: true,
        path: 'holdings.temporaryLocationId',
        value: `"${profile.temporaryLocation}"`,
        subfields: [],
        acceptedValues: {
          locationId: profile.temporaryLocation,
        },
      });
    }

    // Values are mapping expressions as typed in the UI form: a MARC reference ('981$a'),
    // a quoted default value or a cascade ('985$a; else "default value"')
    if (profile.formerHoldingsId) {
      mappingFields.push(
        getHoldingsRepeatableMappingField('formerIds', 'holdings.formerIds[]', [
          [{ name: 'formerId', path: 'holdings.formerIds[]', value: profile.formerHoldingsId }],
        ]),
      );
    }

    // statisticalCodes: array of the codes as shown in the UI dropdown ('type: code - name')
    if (profile.statisticalCodes?.length) {
      mappingFields.push(
        getHoldingsRepeatableMappingField(
          'statisticalCodeIds',
          'holdings.statisticalCodeIds[]',
          profile.statisticalCodes.map((code) => [
            {
              name: 'statisticalCodeId',
              path: 'holdings.statisticalCodeIds[]',
              value: `"${code}"`,
            },
          ]),
        ),
      );
    }

    // each statements option: array of { statement, note, staffNote } mapping expressions
    [
      'holdingsStatements',
      'holdingsStatementsForSupplements',
      'holdingsStatementsForIndexes',
    ].forEach((statementsType) => {
      if (profile[statementsType]?.length) {
        const path = `holdings.${statementsType}[]`;

        mappingFields.push(
          getHoldingsRepeatableMappingField(
            statementsType,
            path,
            profile[statementsType].map(({ statement, note, staffNote }) => [
              { name: 'statement', path: `${path}.statement`, value: statement },
              { name: 'note', path: `${path}.note`, value: note },
              { name: 'staffNote', path: `${path}.staffNote`, value: staffNote },
            ]),
          ),
        );
      }
    });

    if (profile.digitizationPolicy) {
      mappingFields.push({
        name: 'digitizationPolicy',
        enabled: true,
        path: 'holdings.digitizationPolicy',
        value: profile.digitizationPolicy,
        subfields: [],
      });
    }

    // electronic access rows: either the single row given with uri/relationship/... of the profile
    // or the electronicAccess array of such rows
    const electronicAccessRows =
      profile.electronicAccess ||
      (profile.uri
        ? [
            {
              relationship: profile.relationship,
              uri: profile.uri,
              linkText: profile.linkText,
              materialsSpecified: profile.materialsSpecified,
              urlPublicNote: profile.urlPublicNote,
            },
          ]
        : []);

    if (electronicAccessRows.length) {
      const path = 'holdings.electronicAccess[]';

      mappingFields.push(
        getHoldingsRepeatableMappingField(
          'electronicAccess',
          path,
          electronicAccessRows.map((row) => [
            { name: 'relationshipId', path: `${path}.relationshipId`, value: row.relationship },
            { name: 'uri', path: `${path}.uri`, value: row.uri, required: true },
            { name: 'linkText', path: `${path}.linkText`, value: row.linkText },
            {
              name: 'materialsSpecification',
              path: `${path}.materialsSpecification`,
              value: row.materialsSpecified,
            },
            { name: 'publicNote', path: `${path}.publicNote`, value: row.urlPublicNote },
          ]),
        ),
      );
    }

    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name: profile.name,
            incomingRecordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
            existingRecordType: EXISTING_RECORD_NAMES.HOLDINGS,
            mappingDetails: {
              name: 'holdings',
              recordType: 'HOLDINGS',
              mappingFields,
            },
          },
          addedRelations: [],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  createItemMappingProfileViaApi: (profile) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name: profile.name,
            incomingRecordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
            existingRecordType: EXISTING_RECORD_NAMES.ITEM,
            mappingDetails: {
              name: 'item',
              recordType: 'ITEM',
              mappingFields: [
                {
                  name: 'materialType.id',
                  enabled: true,
                  path: 'item.materialType.id',
                  value: `"${profile.materialType}"`,
                  subfields: [],
                  acceptedValues: { '1a54b431-2e4f-452d-9cae-9cee66c9a892': profile.materialType },
                },
                {
                  name: 'permanentLoanType.id',
                  enabled: true,
                  path: 'item.permanentLoanType.id',
                  value: `"${profile.permanentLoanType}"`,
                  subfields: [],
                  acceptedValues: {
                    '2b94c631-fca9-4892-a730-03ee529ffe27': profile.permanentLoanType,
                  },
                },
                {
                  name: 'status.name',
                  enabled: true,
                  path: 'item.status.name',
                  value: `"${profile.status}"`,
                  subfields: [],
                },
              ],
            },
          },
          addedRelations: [],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  // marcFieldProtectionSettings: protection rules (as returned by MarcFieldProtection.createViaApi,
  // i.e. {id, field, indicator1, indicator2, subfield, data, source}) this profile should override -
  // matches the "Override protected fields" grid on the UI form, captured via a live network probe
  createMappingProfileForUpdateMarcBibViaApi: (profile, marcFieldProtectionSettings = []) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name: profile.name,
            incomingRecordType: 'MARC_BIBLIOGRAPHIC',
            existingRecordType: 'MARC_BIBLIOGRAPHIC',
            description: '',
            mappingDetails: {
              name: 'marcBib',
              recordType: 'MARC_BIBLIOGRAPHIC',
              marcMappingDetails: [],
              marcMappingOption: 'UPDATE',
            },
            marcFieldProtectionSettings: marcFieldProtectionSettings.map((rule) => ({
              ...rule,
              override: true,
            })),
          },
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  createMappingProfileForUpdateMarcAuthViaApi: ({ name }) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name,
            incomingRecordType: 'MARC_AUTHORITY',
            existingRecordType: 'MARC_AUTHORITY',
            description: '',
            mappingDetails: {
              name: 'marcAuthority',
              recordType: 'MARC_AUTHORITY',
              marcMappingOption: 'UPDATE',
              mappingFields: [
                {
                  name: 'discoverySuppress',
                  enabled: true,
                  path: 'marcAuthority.discoverySuppress',
                  value: null,
                  booleanFieldAction: 'IGNORE',
                  subfields: [],
                },
                {
                  name: 'hrid',
                  enabled: true,
                  path: 'marcAuthority.hrid',
                  value: '',
                  subfields: [],
                },
              ],
            },
          },
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  acquisitionMethodsDropdownListIsVisible: () => {
    const acquisitionMethodSection = HTML({
      className: including('col-'),
      text: including('Acquisition method'),
    });
    cy.do(acquisitionMethodSection.find(Dropdown()).open());
    Object.values(ACQUISITION_METHOD_NAMES_IN_MAPPING_PROFILES).forEach((method) => {
      cy.expect(DropdownMenu().find(Button(method)).exists());
    });
  },

  checkErrorMessageIsPresented: (textFieldName) => {
    const fieldName = TextField(textFieldName);

    cy.do(fieldName.click());
    cy.expect(fieldName.has({ error: 'Please enter a value' }));
  },

  checkCalloutMessage: (message) => {
    cy.expect(Callout({ textContent: including(message) }).exists());
  },

  checkNewMatchProfileFormIsOpened: () => {
    cy.expect(Pane('New field mapping profile').exists());
  },

  checkPreviouslyPopulatedDataIsDisplayed: (profile) => {
    cy.expect([
      nameField.has({ value: profile.name }),
      incomingRecordTypeField.has({ value: profile.incomingRecordType }),
      existingRecordType.has({ value: including(profile.recordType) }),
      TextArea({ name: 'profile.description' }).has({ value: profile.description }),
    ]);
  },

  checkOrganizationsAddedToFields: (profile) => {
    cy.expect([
      TextField('Vendor*').has({ value: `"${profile.vendor}"` }),
      TextField('Material supplier').has({ value: `"${profile.materialSupplier}"` }),
      TextField('Access provider').has({ value: `"${profile.accessProvider}"` }),
    ]);
  },

  verifyFieldsMarkedWithAsterisks(fields = []) {
    fields.forEach(({ label, conditions }) => {
      cy.expect(requiredFields[label].has(conditions));
    });
  },

  verifyFOLIORecordTypeOptionExists(type) {
    cy.expect(recordTypeselect.find(Option(type)).exists());
  },

  // The mapping details of the selected record type are displayed (no error screen instead),
  // the ones specific to the other record types are not
  verifyMappingDetailsOfRecordType(recordType) {
    Object.entries(mappingDetailsAccordionIds).forEach(([type, accordionIds]) => {
      accordionIds.forEach((id) => {
        cy.expect(type === recordType ? Accordion({ id }).exists() : Accordion({ id }).absent());
      });
    });
  },

  clickClose: () => cy.do(closeButton.click()),

  verifyShelvingOrderFieldDisabled: (isDisabled = true) =>
    cy.expect(TextField('Shelving order', { disabled: isDisabled }).exists()),

  confirmCloseWithoutSaving: () => cy.do(closeWithoutSavingButton.click()),

  verifyAcquisitionsUnitsInfoMessage: (message) => {
    cy.do(
      Label('Acquisitions units')
        .find(IconButton({ icon: 'info' }))
        .click(),
    );
    cy.expect(Popover({ content: including(message) }).exists());
  },

  verifyInfoIconClickable: (accordionName, fieldLabel, message) => {
    const fieldLabelElement = Accordion(accordionName).find(Label(including(fieldLabel)));
    const infoIcon = fieldLabelElement.find(IconButton({ icon: 'info' }));

    cy.do(fieldLabelElement.perform((element) => element.scrollIntoView({ block: 'center' })));
    // No popover may be left open, otherwise the check below could match it instead of this one
    cy.expect(Popover().absent());
    cy.do(infoIcon.click());
    cy.expect(Popover(message ? { content: including(message) } : {}).exists());
    // Close the popover so it does not affect the next info icon check
    cy.do(infoIcon.click());
    cy.expect(Popover().absent());
  },

  verifyFieldValue: (accordionName, fieldName, value, { isDisabled } = {}) => {
    const conditions = isDisabled === undefined ? { value } : { value, disabled: isDisabled };

    cy.expect(Accordion(accordionName).find(TextField(fieldName)).has(conditions));
  },

  verifyFieldEnabled: (accordionName, fieldName) => {
    cy.expect(Accordion(accordionName).find(TextField(fieldName)).has({ disabled: false }));
  },

  verifyFieldEmptyAndDisabled: (accordionName, fieldName) => {
    cy.expect(
      Accordion(accordionName).find(TextField(fieldName)).has({ value: '', disabled: true }),
    );
  },

  verifyRowFieldValue: (rowIndex, accordionName, fieldName, value) => {
    cy.expect(
      Accordion(accordionName)
        .find(ListItem({ index: rowIndex }))
        .find(TextField(fieldName))
        .has({ value }),
    );
  },

  verifyRowFieldEmptyAndDisabled: (rowIndex, accordionName, fieldName) => {
    cy.expect(
      Accordion(accordionName)
        .find(ListItem({ index: rowIndex }))
        .find(TextField(fieldName))
        .has({ value: '', disabled: true }),
    );
  },

  verifyFieldsInAccordion: (accordionName, labels = []) => {
    labels.forEach((label) => {
      cy.expect(Accordion(accordionName).has({ content: including(label) }));
    });
  },

  verifyCheckboxUnchecked: (accordionName, fieldName) => {
    cy.expect(Accordion(accordionName).find(Checkbox(fieldName)).has({ checked: false }));
  },

  verifyAddButtonRevealsFields: (
    accordionName,
    buttonName,
    labels = [],
    { isRepeatable = true } = {},
  ) => {
    const accordion = Accordion(accordionName);

    cy.do(accordion.find(Button(buttonName)).click());

    labels.forEach((label) => {
      cy.expect(accordion.has({ content: including(label) }));
    });

    if (isRepeatable) {
      cy.expect([
        accordion.find(Button({ icon: 'trash' })).exists(),
        accordion.find(Button(buttonName)).has({ disabled: false }),
      ]);
    }
  },

  verifyCheckboxEnabled: (accordionName, fieldName) => {
    cy.expect(Accordion(accordionName).find(Checkbox(fieldName)).has({ disabled: false }));
  },

  verifyCheckboxEmptyAndDisabled: (accordionName, fieldName) => {
    cy.expect(Accordion(accordionName).find(Checkbox(fieldName)).has({ disabled: true }));
  },

  verifyOrganizationLookUpButtonEnabled: (accordionName, buttonName) => {
    const lookUpButton = buttonName ? Button(buttonName) : organizationLookUpButton;

    cy.expect(Accordion(accordionName).find(lookUpButton).has({ disabled: false }));
  },

  verifyOrganizationLookUpModalOpens: (accordionName) => {
    cy.do(Accordion(accordionName).find(organizationLookUpButton).click());
    cy.expect(organizationModal.exists());
    cy.do(organizationModal.dismiss());
    cy.expect(organizationModal.absent());
  },

  verifyDonorLookUpModalOpens: () => {
    cy.do(Button('Donor look-up').click());
    cy.expect(addDonorsModal.exists());
    cy.do(addDonorsModal.dismiss());
    cy.expect(addDonorsModal.absent());
  },

  verifyOrganizationLookUpButtonDisabled: (accordionName) => {
    cy.expect(Accordion(accordionName).find(organizationLookUpButton).has({ disabled: true }));
  },

  verifyAssignedToUserLookUp: () => {
    const findUserButton = orderInformationAccordion.find(
      Button({ id: 'clickable-plugin-find-user' }),
    );
    const selectUserModal = Modal('Select User');

    cy.expect(findUserButton.has({ disabled: false }));
    cy.do(findUserButton.click());
    cy.expect(selectUserModal.exists());
    cy.do(selectUserModal.dismiss());
    cy.expect(selectUserModal.absent());
  },

  verifyAddLocationButtonEnabled: () => {
    cy.expect(locationAccordion.find(Button('Add location')).has({ disabled: false }));
  },

  addAdditionalProductInfo: (product) => {
    cy.do([
      Button('Add product ID and product ID type').click(),
      TextField({
        name: 'profile.mappingDetails.mappingFields[26].subfields.1.fields.0.value',
      }).fillIn(product.id),
      TextField({
        name: 'profile.mappingDetails.mappingFields[26].subfields.1.fields.1.value',
      }).fillIn(product.qualifier),
      TextField({
        name: 'profile.mappingDetails.mappingFields[26].subfields.1.fields.2.value',
      }).fillIn(`"${product.idType}"`),
    ]);
  },

  clickAddLocationButton: () => {
    cy.do([locationAccordion.find(Button('Add location')).click()]);
  },

  isPurchaseOrderStatusFieldFocused: (value) => {
    purchaseOrderStatus.has({ focused: value });
  },

  verifyAddVolumeButtonDisabled: () => {
    cy.expect(physicalResourceDetailsAccordion.find(Button('Add volume')).has({ disabled: true }));
  },

  verifyDefaultPurchaseOrderLinesLimit(value) {
    cy.expect(purchaseOrderLinesLimit.has({ value, disabled: true }));
  },

  verifyPermanentFieldInfoMessage: (message) => {
    cy.do(
      Label('Permanent')
        .find(Button({ icon: 'info' }))
        .triggerClick(),
    );
    cy.expect(Popover({ content: including(message) }).exists());
    cy.do(
      Label('Permanent')
        .find(Button({ icon: 'info' }))
        .triggerClick(),
    );
    cy.expect(Popover({ content: including(message) }).absent());
  },

  verifyProductIdTypeDropdown: (...names) => {
    cy.do(Button('Add product ID and product ID type').click());
    cy.get('#item-details').find('button:contains("Accepted values"):last').click();
    names.forEach((name) => {
      cy.expect([DropdownMenu({ visible: true }).find(HTML(name)).exists()]);
    });
  },

  verifyPurchaseOrderStatusInfoMessage: (message) => {
    cy.get('[name="profile.name"]').scrollIntoView();
    cy.do(
      Label('Purchase order status*')
        .find(IconButton({ icon: 'info' }))
        .click(),
    );
    cy.expect(Popover({ content: including(message) }).exists());
  },

  verifyElectronicalResourcesCreateInventoryInfoMessage: (message) => {
    cy.get('#accordion-toggle-button-location').scrollIntoView();
    cy.do(
      electronicResourceDetailsAccordion
        .find(Label('Create inventory').find(IconButton({ icon: 'info' })))
        .click(),
    );
    cy.expect(Popover({ content: including(message) }).exists());
  },

  verifyPhysicalResourceCreateInventoryInfoMessage: (message) => {
    cy.get('#accordion-toggle-button-location').scrollIntoView();
    cy.do(
      Accordion({ id: 'physical-resource-details' })
        .find(Label('Create inventory').find(IconButton({ icon: 'info' })))
        .click(),
    );
    cy.expect(Popover({ content: including(message) }).exists());
  },

  verifyPaymentStatusDropdownOptions: (...names) => {
    cy.get('#po-line-details')
      .find('label:contains("Payment status") + div button[aria-haspopup]')
      .click();
    names.forEach((name) => {
      cy.expect([DropdownMenu({ visible: true }).find(HTML(name)).exists()]);
    });
    cy.get('#po-line-details')
      .find('label:contains("Payment status") + div button[aria-haspopup]')
      .click();
  },

  verifyAcceptedValuesOptions: (accordionName, fieldLabel, options = []) => {
    const acceptedValuesButton = Accordion(accordionName)
      .find(DecoratorWrapper({ label: including(fieldLabel) }))
      .find(Button(including('Accepted values')));

    cy.do(acceptedValuesButton.click());

    options.forEach((option) => {
      cy.expect(DropdownMenu({ visible: true }).find(HTML(option)).exists());
    });

    cy.do(acceptedValuesButton.click());
    cy.expect(DropdownMenu({ visible: true }).absent());
  },

  verifyFolioRecordTypeOptions: (options) => {
    options.forEach((option) => {
      cy.expect(recordTypeselect.has({ allOptionsText: including(option) }));
    });
  },

  selectPaymentStatusFromDropdown: (name) => {
    cy.get('#po-line-details')
      .find('label:contains("Payment status") + div button[aria-haspopup]')
      .click();
    cy.do(
      DropdownMenu({ visible: true })
        .find(Button(`${name}`))
        .click(),
    );
  },

  fillDiscountAmount: (amount) => {
    cy.do(TextField('Discount').fillIn(amount));
  },

  selectDiscountType: (type) => {
    cy.do(
      Accordion('Cost details')
        .find(Button(`${type}`))
        .click(),
    );
  },

  verifyTypeToggleSelected: (accordionName, type) => {
    cy.expect(
      Accordion(accordionName)
        .find(Button({ text: type }))
        .has({ className: including('primary') }),
    );
  },

  selectFundDistributionType: (type) => {
    cy.do(
      Accordion('Fund distribution')
        .find(Button(`${type}`))
        .click(),
    );
  },

  clickLinkProfileButton() {
    cy.do(linkProfileButton.click());
  },

  createInstanceMappingProfileForUpdateViaApi: (profile) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name: profile.name,
            incomingRecordType: 'MARC_BIBLIOGRAPHIC',
            existingRecordType: 'INSTANCE',
            description: '',
            mappingDetails: {
              name: 'instance',
              recordType: 'INSTANCE',
              mappingFields: [
                {
                  name: 'discoverySuppress',
                  enabled: true,
                  path: 'instance.discoverySuppress',
                  value: '',
                  subfields: [],
                },
                {
                  name: 'staffSuppress',
                  enabled: true,
                  path: 'instance.staffSuppress',
                  value: '',
                  subfields: [],
                },
                {
                  name: 'previouslyHeld',
                  enabled: true,
                  path: 'instance.previouslyHeld',
                  value: '',
                  subfields: [],
                },
                { name: 'hrid', enabled: false, path: 'instance.hrid', value: '', subfields: [] },
                {
                  name: 'source',
                  enabled: false,
                  path: 'instance.source',
                  value: '',
                  subfields: [],
                },
                {
                  name: 'catalogedDate',
                  enabled: true,
                  path: 'instance.catalogedDate',
                  value: profile.catalogedDate,
                  subfields: [],
                },
                {
                  name: 'statusId',
                  enabled: true,
                  path: 'instance.statusId',
                  value: `"${profile.statusTerm}"`,
                  subfields: [],
                  acceptedValues: { '52a2ff34-2a12-420d-8539-21aa8d3cf5d8': 'Batch Loaded' },
                },
                {
                  name: 'administrativeNotes',
                  enabled: true,
                  path: 'instance.administrativeNotes[]',
                  value: '',
                  subfields: [
                    {
                      order: 0,
                      path: 'instance.administrativeNotes[]',
                      fields: [
                        {
                          name: 'administrativeNote',
                          enabled: true,
                          path: 'instance.administrativeNotes[]',
                          value: `"${profile.administrativeNote}"`,
                        },
                      ],
                    },
                  ],
                  repeatableFieldAction: 'EXTEND_EXISTING',
                },
              ],
            },
          },
          addedRelations: [],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  // Updates ONLY the Instance's statistical codes (Add these to existing) - a single, narrowly
  // scoped mapping profile, for tests that chain several independent single-field Update
  // actions off one match (unlike createInstanceMappingProfileForUpdateViaApi, which always
  // enables several fields together)
  createInstanceStatisticalCodeMappingProfileViaApi: ({ name, statisticalCode }) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name,
            incomingRecordType: 'MARC_BIBLIOGRAPHIC',
            existingRecordType: 'INSTANCE',
            description: '',
            mappingDetails: {
              name: 'instance',
              recordType: 'INSTANCE',
              mappingFields: [
                {
                  name: 'statisticalCodeIds',
                  enabled: true,
                  path: 'instance.statisticalCodeIds[]',
                  value: '',
                  subfields: [
                    {
                      order: 0,
                      path: 'instance.statisticalCodeIds[]',
                      fields: [
                        {
                          name: 'statisticalCodeId',
                          enabled: true,
                          path: 'instance.statisticalCodeIds[]',
                          value: `"${statisticalCode}"`,
                        },
                      ],
                    },
                  ],
                  repeatableFieldAction: 'EXTEND_EXISTING',
                },
              ],
            },
          },
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  // Updates ONLY the Instance's administrative notes (Add these to existing) - see note on
  // createInstanceStatisticalCodeMappingProfileViaApi above
  // administrativeNote - a literal text (one note); administrativeNotes - mapping expressions
  // (e.g. ['980$c', '980$u']), one note each; catalogedDate is optional, e.g. '###TODAY###'
  createInstanceAdministrativeNoteMappingProfileViaApi: ({
    name,
    administrativeNote,
    administrativeNotes,
    catalogedDate,
  }) => {
    const noteValues = administrativeNotes ?? [`"${administrativeNote}"`];
    const mappingFields = [
      {
        name: 'administrativeNotes',
        enabled: true,
        path: 'instance.administrativeNotes[]',
        value: '',
        subfields: noteValues.map((value, order) => ({
          order,
          path: 'instance.administrativeNotes[]',
          fields: [
            {
              name: 'administrativeNote',
              enabled: true,
              path: 'instance.administrativeNotes[]',
              value,
            },
          ],
        })),
        repeatableFieldAction: 'EXTEND_EXISTING',
      },
    ];

    if (catalogedDate) {
      mappingFields.unshift({
        name: 'catalogedDate',
        enabled: true,
        path: 'instance.catalogedDate',
        value: catalogedDate,
        subfields: [],
      });
    }

    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name,
            incomingRecordType: 'MARC_BIBLIOGRAPHIC',
            existingRecordType: 'INSTANCE',
            description: '',
            mappingDetails: {
              name: 'instance',
              recordType: 'INSTANCE',
              mappingFields,
            },
          },
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  // Updates ONLY the Instance status term - see note on
  // createInstanceStatisticalCodeMappingProfileViaApi above
  // catalogedDate is optional - a mapping expression, e.g. '###TODAY###'
  createInstanceStatusTermMappingProfileViaApi: ({ name, statusTerm, catalogedDate }) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name,
            incomingRecordType: 'MARC_BIBLIOGRAPHIC',
            existingRecordType: 'INSTANCE',
            description: '',
            mappingDetails: {
              name: 'instance',
              recordType: 'INSTANCE',
              mappingFields: [
                ...(catalogedDate
                  ? [
                      {
                        name: 'catalogedDate',
                        enabled: true,
                        path: 'instance.catalogedDate',
                        value: catalogedDate,
                        subfields: [],
                      },
                    ]
                  : []),
                {
                  name: 'statusId',
                  enabled: true,
                  path: 'instance.statusId',
                  value: `"${statusTerm}"`,
                  subfields: [],
                },
              ],
            },
          },
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  // Updates ONLY the given Holdings fields: adminNote - administrative note ("Add these to
  // existing"), statisticalCode - "<type>: <code> - <name>" combination ("Add these to
  // existing"), holdingsType - the name of the holdings type
  createHoldingsMappingProfileForUpdateViaApi: ({
    name,
    adminNote,
    statisticalCode,
    holdingsType,
  }) => {
    const extendExisting = (fieldName, path, subfields) => ({
      name: fieldName,
      enabled: true,
      path,
      value: '',
      subfields: [{ order: 0, path, fields: subfields }],
      repeatableFieldAction: 'EXTEND_EXISTING',
    });
    const mappingFields = [];

    if (holdingsType) {
      mappingFields.push({
        name: 'holdingsTypeId',
        enabled: true,
        path: 'holdings.holdingsTypeId',
        value: `"${holdingsType}"`,
        subfields: [],
      });
    }
    if (statisticalCode) {
      mappingFields.push(
        extendExisting('statisticalCodeIds', 'holdings.statisticalCodeIds[]', [
          {
            name: 'statisticalCodeId',
            enabled: true,
            path: 'holdings.statisticalCodeIds[]',
            value: `"${statisticalCode}"`,
          },
        ]),
      );
    }
    if (adminNote) {
      mappingFields.push(
        extendExisting('administrativeNotes', 'holdings.administrativeNotes[]', [
          {
            name: 'administrativeNote',
            enabled: true,
            path: 'holdings.administrativeNotes[]',
            value: `"${adminNote}"`,
          },
        ]),
      );
    }

    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name,
            incomingRecordType: 'MARC_BIBLIOGRAPHIC',
            existingRecordType: 'HOLDINGS',
            description: '',
            mappingDetails: {
              name: 'holdings',
              recordType: 'HOLDINGS',
              mappingFields,
            },
          },
          addedRelations: [],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  // Updates ONLY the given Item fields - each of them with "Add these to existing" (the default
  // Item mapping fields are in mappingDetails.js):
  // adminNote - administrative note, statisticalCode - "<type>: <code> - <name>" combination,
  // itemNote - { noteType, note, staffOnly = true } (the note type is given by its name)
  createItemMappingProfileForUpdateViaApi: ({ name, adminNote, statisticalCode, itemNote }) => {
    const extendExisting = (fieldName, path, subfields) => ({
      name: fieldName,
      enabled: true,
      path,
      value: '',
      subfields: [{ order: 0, path, fields: subfields }],
      repeatableFieldAction: 'EXTEND_EXISTING',
    });
    const mappingFields = [];

    if (statisticalCode) {
      mappingFields.push(
        extendExisting('statisticalCodeIds', 'item.statisticalCodeIds[]', [
          {
            name: 'statisticalCodeId',
            enabled: true,
            path: 'item.statisticalCodeIds[]',
            value: `"${statisticalCode}"`,
          },
        ]),
      );
    }
    if (adminNote) {
      mappingFields.push(
        extendExisting('administrativeNotes', 'item.administrativeNotes[]', [
          {
            name: 'administrativeNote',
            enabled: true,
            path: 'item.administrativeNotes[]',
            value: `"${adminNote}"`,
          },
        ]),
      );
    }
    if (itemNote) {
      mappingFields.push(
        extendExisting('notes', 'item.notes[]', [
          {
            name: 'itemNoteTypeId',
            enabled: true,
            required: true,
            path: 'item.notes[].itemNoteTypeId',
            value: `"${itemNote.noteType}"`,
          },
          {
            name: 'note',
            enabled: true,
            required: true,
            path: 'item.notes[].note',
            value: `"${itemNote.note}"`,
          },
          {
            name: 'staffOnly',
            enabled: true,
            path: 'item.notes[].staffOnly',
            value: null,
            booleanFieldAction: itemNote.staffOnly === false ? 'ALL_FALSE' : 'ALL_TRUE',
          },
        ]),
      );
    }

    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/mappingProfiles',
        body: {
          profile: {
            name,
            incomingRecordType: 'MARC_BIBLIOGRAPHIC',
            existingRecordType: 'ITEM',
            description: '',
            mappingDetails: {
              name: 'item',
              recordType: 'ITEM',
              mappingFields,
            },
          },
          addedRelations: [],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  verifySectionOverrideProtectedFields() {
    cy.expect([
      Accordion({ id: 'mapping-profile-details' }).exists(),
      Accordion({ id: 'edit-override-protected-section' }).has({ open: true }),
      Accordion({ id: 'edit-override-protected-section' }).has({
        label: including('Override protected fields'),
      }),
      Accordion({ id: 'edit-override-protected-section' })
        .find(
          HTML(
            including(
              'If any protected field should be updated by this profile, check the appropriate box here',
            ),
          ),
        )
        .exists(),
      Accordion({ id: 'edit-override-protected-section' })
        .find(MultiColumnList())
        .has({ columns: ['Field', 'In.1', 'In.2', 'Subfield', 'Data', 'Override'] }),
    ]);
    cy.get('#edit-override-protected-section input[type="checkbox"]').each(($checkbox) => {
      cy.wrap($checkbox).should('not.be.disabled');
    });
  },

  verifyDonorInformationAccordionVisibility() {
    cy.expect([
      donorInformationAccordion.exists(),
      donorInformationAccordion.has({ open: true }),
      addDonorButton.exists(),
      addDonorButton.has({ disabled: false }),
    ]);
  },

  changeDonorInformationField: (subfieldIndex, value) => {
    const donorField = getDonorField(subfieldIndex);

    cy.do(donorField.fillIn(value));
  },

  verifyDonorInformationFieldError: (subfieldIndex, shouldBeFocused) => {
    const donorField = getDonorField(subfieldIndex);

    cy.expect(
      donorField.has({
        error: 'Non-MARC value must use quotation marks',
      }),
    );

    if (shouldBeFocused) {
      cy.expect(donorField.has({ focused: true }));
    }
  },

  fillFundDistributionValue: (value) => {
    cy.do(Accordion('Fund distribution').find(TextField('Value')).fillIn(value));
  },

  verifyFundDistributionValueError: (isErrorShown) => {
    cy.expect(
      Accordion('Fund distribution')
        .find(TextField('Value'))
        .has(
          isErrorShown
            ? { error: 'Non-MARC value must use quotation marks', errorBorder: true }
            : { error: undefined, errorBorder: false },
        ),
    );
  },

  // Invoice date calendar interactions
  setInvoiceDateToChooseDate: () => {
    // Invoice date has a unique [data-test-date-picker] wrapper; its "Accepted values" button
    // is the first such button in the invoice-information section (options: Today / Choose date)
    cy.get('#invoice-information [data-test-date-picker] [data-test-accepted-values-list] button')
      .first()
      .click();
    cy.expect(DropdownMenu({ visible: true }).exists());
    cy.do(DropdownMenu({ visible: true }).find(Button('Choose date')).click());
  },
  openInvoiceDateCalendar: () => {
    cy.do(invoiceInformationSection.find(Datepicker()).openCalendar());
    cy.expect(Calendar().exists());
  },
  selectCalendarActiveDay: (day) => {
    cy.do(Calendar().clickActiveDay(day));
    cy.expect(Calendar().absent());
  },
  verifyInvoiceDateHasNoError: () => {
    cy.expect(invoiceInformationSection.find(Datepicker()).has({ error: false }));
  },

  // C358992 - Invoice adjustments Pro rate / Relation to total
  addInvoiceLevelAdjustment: () => {
    cy.do(invoiceAdjustmentsSection.find(addAdjustmentButton).click());
  },
  openProRateAcceptedValues: () => {
    // Pro rate is the first [data-test-accepted-values-list] in the adjustment row
    cy.get(
      '#invoice-adjustments [data-test-repeatable-field-list-item]:first [data-test-accepted-values-list]:eq(0) > button',
    ).click();
    cy.expect(DropdownMenu({ visible: true }).exists());
  },
  openRelationToTotalAcceptedValues: () => {
    // Relation to total is the second [data-test-accepted-values-list] in the adjustment row
    cy.get(
      '#invoice-adjustments [data-test-repeatable-field-list-item]:first [data-test-accepted-values-list]:eq(1) > button',
    ).click();
    cy.expect(DropdownMenu({ visible: true }).exists());
  },
  selectAdjustmentAcceptedValue: (value) => {
    cy.do(DropdownMenu({ visible: true }).find(Button(value)).click());
  },
  closeAcceptedValuesDropdown: () => {
    cy.do(invoiceAdjustmentsSection.click());
    cy.expect(DropdownMenu({ visible: true }).absent());
  },
  clearProRateField: () => {
    cy.do(
      invoiceAdjustmentsSection
        .find(RepeatableFieldItem({ index: 0 }))
        .find(TextField('Pro rate'))
        .fillIn(''),
    );
  },

  // C365107 - fund distribution inside an invoice adjustment
  verifyProRateFieldValue: (value) => {
    // accepted values are inserted wrapped in quotes
    cy.expect(
      invoiceAdjustmentsSection
        .find(RepeatableFieldItem({ index: 0 }))
        .find(TextField('Pro rate'))
        .has({ value: including(value) }),
    );
  },
  clickAddAdjustmentFundDistribution: () => {
    const addFundDistributionButton = invoiceAdjustmentsSection.find(
      Button('Add fund distribution'),
    );
    cy.expect(addFundDistributionButton.has({ disabled: false }));
    cy.do(addFundDistributionButton.click());
  },
  openAdjustmentExpenseClassAcceptedValues: () => {
    // The fund distribution row is nested in the adjustment row; its accepted values lists are
    // "Fund ID" (first) and "Expense Class" (second)
    cy.get(
      '#invoice-adjustments [data-test-repeatable-field-list-item] [data-test-repeatable-field-list-item] [data-test-accepted-values-list]:eq(1) > button',
    ).click();
    cy.expect(DropdownMenu({ visible: true }).exists());
  },
};
