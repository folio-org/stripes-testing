import { HTML, including, matching } from '@interactors/html';
import {
  Accordion,
  Button,
  Callout,
  Checkbox,
  DropdownMenu,
  KeyValue,
  Link,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListHeader,
  MultiColumnListRow,
  MultiSelect,
  Pane,
  PaneHeader,
  Section,
  Select,
  TextField,
  Layer,
} from '../../../../../../interactors';
import ResultsPane from '../resultsPane';
import FieldMappingProfileEditForm from './fieldMappingProfileEditForm';

const mappingProfileView = Section({ id: 'full-screen-view' });

const summarySection = mappingProfileView.find(Section({ id: 'view-summary' }));
const detailsSection = mappingProfileView.find(Section({ id: 'view-mapping-profile-details' }));
const adminDataSection = detailsSection.find(Section({ id: 'view-administrative-data' }));
const actionProfilesSection = mappingProfileView.find(
  Section({ id: 'view-mappingProfileFormAssociatedActionProfileAccordion' }),
);
const instancesTagsSection = Section({ id: including('Tags') });
const actionsButton = mappingProfileView.find(Button('Actions'));
const deleteButton = Button('Delete');
const collapseAllButton = Button('Collapse all');
const expandAllButton = Button('Expand all');
const fullScreenView = Pane({ id: 'full-screen-view' });
const associatedList = MultiColumnList({ id: 'associated-actionProfiles-list' });
const overrideProtectedSectionAccordion = Accordion({
  id: including('override-protected-section'),
});
const cannotDeleteModal = Modal({ title: 'Cannot delete field mapping profile' });
const actionProfilesAccordion = Accordion('Associated action profiles');

const itemDetailsViews = {
  administrativeData: adminDataSection,
  itemData: detailsSection.find(Section({ id: 'view-item-data' })),
  enumerationData: detailsSection.find(Section({ id: 'view-enumeration-data' })),
  itemCondition: detailsSection.find(Section({ id: 'view-item-condition' })),
  itemNotes: detailsSection.find(Section({ id: 'view-item-notes' })),
  itemLoans: detailsSection.find(Section({ id: 'view-item-loans' })),
  itemLocation: detailsSection.find(Section({ id: 'view-item-location' })),
  itemElectronicAccess: detailsSection.find(Section({ id: 'view-item-electronic-access' })),
};
const holdingDetailsViews = {
  administrativeData: adminDataSection,
  holdingsLOcation: detailsSection.find(Section({ id: 'view-holdings-location' })),
  holdingsDetails: detailsSection.find(Section({ id: 'view-holdings-details' })),
  holdingsNotes: detailsSection.find(Section({ id: 'view-holdings-notes' })),
  holdingsElectronicAccess: detailsSection.find(Section({ id: 'view-holdings-electronic-access' })),
  holdingsReceivingHistory: detailsSection.find(Section({ id: 'view-holdings-receiving-history' })),
};

const invoiceDetailsViews = {
  invoiceInformation: detailsSection.find(Section({ id: 'view-invoice-information' })),
  invoiceAdjustments: detailsSection.find(Section({ id: 'view-invoice-adjustments' })),
  vendorInformation: detailsSection.find(Section({ id: 'view-vendor-information' })),
  extendedInformation: detailsSection.find(Section({ id: 'view-extended-information' })),
  invoiceLineInformation: detailsSection.find(Section({ id: 'view-invoice-line-information' })),
  invoiceLIneFundDistribution: detailsSection.find(
    Section({ id: 'view-invoice-line-fund-distribution' }),
  ),
  invoiceLineAdjustments: detailsSection.find(Section({ id: 'view-invoice-line-adjustments' })),
};

const orderDetailsViews = {
  orderInformation: detailsSection.find(Section({ id: 'view-order-information' })),
  orderLineInformation: detailsSection.find(Section({ id: 'view-order-line-information' })),
  // order line info sub sections
  itemDetails: detailsSection.find(Section({ id: 'view-item-details' })),
  poLineDetails: detailsSection.find(Section({ id: 'view-po-line-details' })),
  donorDetails: detailsSection.find(Section({ id: 'view-order-donors' })),
  vendorDetails: detailsSection.find(Section({ id: 'view-vendor' })),
  costDetails: detailsSection.find(Section({ id: 'view-cost-details' })),
  fundDistributionDetails: detailsSection.find(Section({ id: 'view-fund-distribution' })),
  orderLocationDetails: detailsSection.find(Section({ id: 'view-order-location' })),
  pResourceDetails: detailsSection.find(Section({ id: 'view-physical-resource-details' })),
  eResourceDetails: detailsSection.find(Section({ id: 'view-e-resources-details' })),
};

const closeViewMode = (profileName) => {
  cy.do(
    Pane({ title: profileName })
      .find(Button({ icon: 'times' }))
      .click(),
  );
};

const checkUpdatesSectionOfMappingProfile = () => {
  cy.expect(
    Accordion({ id: 'view-field-mappings-for-marc-updates' })
      .find(HTML(including('-')))
      .exists(),
  );
};

const checkOverrideSectionOfMappingProfile = (field, status) => {
  cy.do(
    MultiColumnListCell({ content: field }).perform((element) => {
      const rowNumber = element.parentElement.parentElement.getAttribute('data-row-index');

      cy.expect(
        fullScreenView
          .find(Accordion({ id: 'override-protected-section' }))
          .find(MultiColumnListRow({ indexRow: rowNumber }))
          .find(Checkbox())
          .has({ disabled: status }),
      );
    }),
  );
};

export default {
  verifyAssociatedActionProfileIsTextLink: (actionProfileName) => {
    ResultsPane.verifyAssociatedProfileIsTextLink(associatedList, actionProfileName);
  },

  orderDetailsViews,
  checkUpdatesSectionOfMappingProfile,
  checkOverrideSectionOfMappingProfile,
  closeViewMode,
  waitLoading() {
    cy.expect(mappingProfileView.exists());
  },
  verifyFormView({ type } = {}) {
    cy.expect([summarySection.exists(), actionProfilesSection.exists()]);

    if (type === 'ITEM') {
      Object.values(itemDetailsViews).forEach((view) => cy.expect(view.exists()));
    }

    if (type === 'HOLDINGS') {
      Object.values(holdingDetailsViews).forEach((view) => cy.expect(view.exists()));
    }

    if (type === 'INVOICE') {
      Object.values(invoiceDetailsViews).forEach((view) => cy.expect(view.exists()));
    }
  },
  verifyAccordionByNameExpanded(accordionName, status = true) {
    cy.expect(Accordion(accordionName).has({ open: status }));
  },
  checkFieldsConditions({ fields, section } = {}) {
    fields.forEach(({ label, conditions }) => {
      cy.expect(section.find(KeyValue(label)).has(conditions));
    });
  },
  verifyLinkedActionProfile: (profileName) => {
    cy.expect(
      actionProfilesAccordion
        .find(associatedList)
        .find(MultiColumnListCell({ content: profileName }))
        .exists(),
    );
  },
  checkPhysicalResourceDetailsFieldsConditions(fields = []) {
    this.checkFieldsConditions({ fields, section: orderDetailsViews.pResourceDetails });
  },
  checkElectronicResourceDetailsFieldsConditions(fields = []) {
    this.checkFieldsConditions({ fields, section: orderDetailsViews.eResourceDetails });
  },
  collapseAll() {
    cy.do(collapseAllButton.click());
    cy.wrap(['Order information', 'Order line information']).each((accordion) => {
      cy.expect(Button(accordion).has({ ariaExpanded: 'false' }));
    });
    cy.expect([collapseAllButton.absent(), expandAllButton.exists()]);
  },
  expandAll() {
    cy.do(expandAllButton.click());
    cy.wrap(['Order information', 'Order line information']).each((accordion) => {
      cy.expect(Button(accordion).has({ ariaExpanded: 'true' }));
    });
  },
  clickX() {
    cy.do(Button({ icon: 'times' }).click());
    cy.wait(1000);
  },
  checkSummaryFieldsConditions(fields = []) {
    this.checkFieldsConditions({ fields, section: summarySection });
  },
  checkInvoiceVendorInformationFieldsConditions(fields = []) {
    this.checkFieldsConditions({ fields, section: invoiceDetailsViews.vendorInformation });
  },
  checkOrderFieldsConditions(fields = []) {
    this.checkFieldsConditions({ fields, section: orderDetailsViews.orderInformation });
  },
  checkOrderLineFieldsConditions(fields = []) {
    this.checkFieldsConditions({ fields, section: orderDetailsViews.orderLineInformation });
  },
  checkAdminDataFieldsConditions(fields = []) {
    this.checkFieldsConditions({ fields, section: adminDataSection });
  },
  checkElectronicAccessFieldsConditions(fields = []) {
    this.checkFieldsConditions({
      fields,
      section: detailsSection.find(
        Section({ id: matching('view-(?:holdings|item)-electronic-access') }),
      ),
    });
  },
  expandActionsDropdown() {
    cy.do(actionsButton.click());
  },
  clickEditButton() {
    this.expandActionsDropdown();
    cy.do(Button('Edit').click());

    FieldMappingProfileEditForm.waitLoading();
    FieldMappingProfileEditForm.verifyFormView();

    return FieldMappingProfileEditForm;
  },
  clickTagsAccordion() {
    cy.do([
      Button({ id: 'accordion-toggle-button-tag-accordion' }).click(),
      instancesTagsSection.find(TextField()).exists,
    ]);
  },
  clickDuplicateButton() {
    this.expandActionsDropdown();
    cy.do(Button('Duplicate').click());

    FieldMappingProfileEditForm.waitLoading();
    FieldMappingProfileEditForm.verifyFormView();

    return FieldMappingProfileEditForm;
  },
  clickCloseButton() {
    cy.do(mappingProfileView.find(Button({ icon: 'times' })).click());
    cy.expect(mappingProfileView.absent());
  },

  checkCreatedMappingProfile: (
    profileName,
    firstField,
    secondField,
    firstFieldStatus = true,
    secondFieldStatus = true,
  ) => {
    checkUpdatesSectionOfMappingProfile();
    cy.do(overrideProtectedSectionAccordion.clickHeader());
    checkOverrideSectionOfMappingProfile(firstField, firstFieldStatus);
    checkOverrideSectionOfMappingProfile(secondField, secondFieldStatus);
    closeViewMode(profileName);
  },

  checkOverrideProtectedSection: (profileName) => {
    cy.do(overrideProtectedSectionAccordion.clickHeader());
    cy.expect(overrideProtectedSectionAccordion.find(HTML({ text: matching(/[-]|\d*/) })).exists());
    closeViewMode(profileName);
  },

  edit: () => {
    cy.expect(fullScreenView.exists());
    cy.do([actionsButton.click(), Button('Edit').click()]);
  },

  delete: (name) => {
    cy.do([
      Layer({ ariaLabel: 'Mapping profile details' }).find(actionsButton).click(),
      deleteButton.click(),
      Modal(including(name)).find(deleteButton).click(),
    ]);
  },

  duplicate: () => {
    cy.do([
      Layer({ ariaLabel: 'Mapping profile details' }).find(actionsButton).click(),
      Button('Duplicate').click(),
    ]);
    cy.expect(Pane({ title: 'New field mapping profile' }).exists());
    cy.wait(1500);
  },

  addFieldForUpdates: () => {
    cy.do(
      Accordion({ id: 'edit-field-mappings-for-marc-updates' }).find(Button('Add field')).click(),
    );
  },

  openAssociatedActionProfile: () => {
    cy.do(
      associatedList
        .find(Link({ href: including('/settings/data-import/action-profiles/view') }))
        .perform((elem) => {
          const linkForVisit = elem.getAttribute('href');
          cy.visit(linkForVisit);
        }),
    );
  },
  closeCannotDeleteModal: () => cy.do(cannotDeleteModal.find(Button('Close')).click()),

  checkCalloutMessage: (message) => {
    cy.expect(
      Callout({
        textContent: including(message),
      }).exists(),
    );
  },

  verifyProfileName: (profileName) => cy.expect(PaneHeader(profileName).exists()),
  verifyHeaderIcon: () => {
    cy.expect(fullScreenView.find(HTML({ className: including('appIcon') })).exists());
  },
  verifyViewIsReadOnly: () => {
    cy.expect([
      summarySection.find(TextField()).absent(),
      summarySection.find(Select()).absent(),
      detailsSection.find(TextField()).absent(),
      detailsSection.find(Select()).absent(),
    ]);
  },
  verifyRecordLastUpdatedCollapsed: () => {
    cy.expect(
      summarySection
        .find(Button(matching(/^Record last updated: \d{1,2}\/\d{1,2}\/\d{2,4}/)))
        .has({ ariaExpanded: 'false' }),
    );
  },
  verifyTagsMultiSelect: () => {
    cy.expect(MultiSelect({ id: 'input-tag' }).exists());
  },
  verifyDetailsSubtitle: (recordType) => {
    cy.expect(
      detailsSection.find(HTML(matching(new RegExp(`Field mapping.{1,3}${recordType}`)))).exists(),
    );
  },
  verifyAssociatedActionProfilesSearchBox: () => {
    cy.expect([
      actionProfilesSection.find(TextField()).exists(),
      actionProfilesSection.find(Button('Search')).has({ disabled: true }),
    ]);
  },
  verifyValueBySection: (sectionName, value) =>
    cy.expect(KeyValue(sectionName).has({ value: `"${value}"` })),
  verifyValueByAccordionAndSection: (accordion, sectionName, value) => {
    cy.expect(Accordion(accordion).find(KeyValue(sectionName)).has({ value }));
  },
  verifyInstanceStatusTerm: (status) =>
    cy.expect(KeyValue('Instance status term').has({ value: status })),
  verifyActionMenuAbsent: () =>
    cy.expect(Layer({ ariaLabel: 'Mapping profile details' }).find(actionsButton).absent()),
  verifyMappingProfileOpened: () => {
    cy.wait(500);
    cy.expect(Layer({ ariaLabel: 'Mapping profile details' }).exists());
  },
  verifyVendorName: (vendorName) => cy.expect(KeyValue('Vendor name').has({ value: vendorName })),
  verifyCurrency: (value) => cy.expect(KeyValue('Currency').has({ value })),
  verifyDefaultPurchaseOrderLinesLimit: (value) =>
    cy.expect(KeyValue('Purchase order lines limit setting').has({ value })),
  verifyPaymentStatus: (value) => cy.expect(KeyValue('Payment status').has({ value })),
  verifyMappingProfileTitleName: (profileName) =>
    cy.get('#full-screen-view-content h2').should('have.text', profileName),
  verifyCannotDeleteModalOpened: () => cy.expect(cannotDeleteModal.exists()),
  verifyEnabledIndicatorSetToTrueViaApi: (profileId, batchGroupString = '"FOLIO"') => {
    cy.okapiRequest({
      path: `data-import-profiles/mappingProfiles/${profileId}`,
      searchParams: {
        limit: 1000,
      },
    }).then((responce) => {
      const expectedValues = {
        enabled: 'true',
        name: 'batchGroupId',
        path: 'invoice.batchGroupId',
        subfields: [],
        value: batchGroupString,
      };

      const existingValues = {
        enabled: responce.body.mappingDetails.mappingFields[9].enabled,
        name: responce.body.mappingDetails.mappingFields[9].name,
        path: responce.body.mappingDetails.mappingFields[9].path,
        subfields: responce.body.mappingDetails.mappingFields[9].subfields,
        value: responce.body.mappingDetails.mappingFields[9].value,
      };

      expect(existingValues).to.eql(expectedValues);
    });
  },

  verifyDiscount: (discount) => {
    cy.expect(KeyValue('Discount').has({ value: discount }));
  },

  verifyFundDistributionValue: (val) => {
    cy.expect(
      Accordion('Fund distribution')
        .find(MultiColumnListCell({ content: val }))
        .exists(),
    );
  },

  verifyLocationFieldValue: (rowIndex, columnName, value) => {
    cy.expect(
      Accordion('Location')
        .find(MultiColumnListCell({ row: rowIndex, column: columnName }))
        .has({ content: value }),
    );
  },
  verifyAssociatedActionProfileShownColumns: (columns) => {
    columns.forEach((column) => {
      cy.expect(
        actionProfilesSection
          .find(associatedList)
          .find(MultiColumnListHeader({ content: column }))
          .exists(),
      );
    });
  },
  verifyAssociatedActionProfileHiddenColumns: (columns) => {
    columns.forEach((column) => {
      cy.expect(
        actionProfilesSection
          .find(associatedList)
          .find(MultiColumnListHeader({ content: column }))
          .absent(),
      );
    });
  },

  verifyDonorsInformationDisplayed: (donors) => {
    donors.forEach((donor) => {
      cy.expect(
        orderDetailsViews.donorDetails.find(MultiColumnListCell({ content: donor })).exists(),
      );
    });
  },

  verifyActionProfileAbsent: (profileName) => {
    cy.expect(
      actionProfilesAccordion
        .find(associatedList)
        .find(MultiColumnListCell({ content: profileName }))
        .absent(),
    );
  },

  verifyActionsMenuOptionsDisabled(optionNames, { isDisabled = true, openMenu = true } = {}) {
    if (openMenu) this.expandActionsDropdown();
    const options = Array.isArray(optionNames) ? optionNames : [optionNames];
    cy.expect(
      options.map((option) => DropdownMenu().find(Button(option)).has({ disabled: isDisabled })),
    );
  },

  verifySectionOverrideProtectedFields() {
    cy.expect([
      detailsSection.exists(),
      overrideProtectedSectionAccordion.has({ open: true }),
      overrideProtectedSectionAccordion.has({ label: including('Override protected fields') }),
      overrideProtectedSectionAccordion
        .find(MultiColumnList())
        .has({ columns: ['Field', 'In.1', 'In.2', 'Subfield', 'Data', 'Override'] }),
      overrideProtectedSectionAccordion.find(Checkbox({ disabled: true })).exists(),
      overrideProtectedSectionAccordion.find(Checkbox({ disabled: false })).absent(),
    ]);
  },

  verifyAccountingCodeEnabledViaApi: ({
    profileId,
    accountingCode,
    isEnabled = true,
    isRequired = false,
  } = {}) => {
    cy.okapiRequest({
      path: `data-import-profiles/mappingProfiles/${profileId}`,
    }).then(({ body }) => {
      const accountingCodeField = body.mappingDetails.mappingFields.find(
        (field) => field.name === 'accountingCode',
      );
      expect(accountingCodeField.enabled).to.equal(`${isEnabled}`);
      expect(accountingCodeField.required).to.equal(isRequired);
      expect(accountingCodeField.path).to.equal('invoice.accountingCode');
      expect(accountingCodeField.value).to.equal(`${accountingCode}`);
      expect(accountingCodeField.subfields).to.eql([]);
    });
  },
};
