import {
  Accordion,
  Button,
  Card,
  Checkbox,
  HTML,
  including,
  KeyValue,
  Link,
  matching,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  MultiSelect,
  Pane,
  PaneContent,
  PaneHeader,
  SearchField,
  Section,
  Select,
  SelectionOption,
  TextArea,
  TextField,
} from '../../../../interactors';
import {
  ACQUISITION_METHOD_NAMES,
  COMMON_BUTTON_LABELS,
  MATERIAL_TYPE_NAMES,
  ORDER_FORMAT_NAMES,
  ORDER_PAYMENT_STATUS,
  RECEIPT_STATUS_SELECTED,
  RECEIVING_WORKFLOW_NAMES,
  POL_CREATE_INVENTORY_SETTINGS_VIEW,
  ORDER_EXPORT_CSV_FIELDS,
  ORDER_LINE_EXPORT_CSV_FIELDS,
  ORDER_LINE_FILTER_LABELS,
  RESULTS_PANE_CHOOSE_FILTER_MESSAGE,
  RESULTS_PANE_NOT_FOUND_MESSAGE,
  THE_LIST_CONTAINS_NO_ITEMS,
} from '../../constants';
import InteractorsTools from '../../utils/interactorsTools';
import getRandomPostfix from '../../utils/stringTools';
import FiltersPaneHelper from '../filtersPane';
import OrderStates from './orderStates';
import SearchHelper from '../finance/financeHelper';
import MultiColumnListHelper from '../multiColumnList';
import SelectUser from '../invoices/modal/selectUser';
import SelectInstanceModal from './modals/selectInstanceModal';
import SelectLocationModal from './modals/selectLocationModal';
import SelectDonorModal from './modals/selectDonorModal';
import OrderLineDetails from './orderLineDetails';
import SelectOrganizationModal from './modals/selectOrganizationModal';
import AcqVersionHistory from '../acqVersionHistory';

const path = require('path');

const filtersPane = PaneContent({ id: 'order-lines-filters-pane-content' });
const createdByFilterSection = filtersPane.find(Accordion(ORDER_LINE_FILTER_LABELS.CREATED_BY));
const findUserButton = createdByFilterSection.find(
  Button({ id: 'metadata.createdByUserId-button' }),
);
const updatedByFilterSection = filtersPane.find(Accordion(ORDER_LINE_FILTER_LABELS.UPDATED_BY));
const findUpdatedByUserButton = updatedByFilterSection.find(
  Button({ id: 'metadata.updatedByUserId-button' }),
);
const receivedtitleDetails = PaneContent({ id: 'receiving-results-pane-content' });
const resetButton = Button('Reset all');
const saveAndCloseButton = Button('Save & close');
const cancelButton = Button('Cancel');
const actionsButton = Button('Actions');
const searchButton = Button('Search');
const saveButton = Button('Save and close');
const searchField = SearchField({ id: 'input-record-search' });
const buttonLocationFilter = Button({ id: 'accordion-toggle-button-pol-location-filter' });
const buttonFundCodeFilter = Button({ id: 'accordion-toggle-button-fundCode' });
const buttonOrderFormatFilter = Button({ id: 'accordion-toggle-button-orderFormat' });
const buttonFVendorFilter = Button({ id: 'accordion-toggle-button-purchaseOrder.vendor' });
const buttonRushFilter = Button({ id: 'accordion-toggle-button-rush' });
const physicalUnitPrice = '10';
const quantityPhysical = '5';
const electronicUnitPrice = '10';
const quantityElectronic = '5';
const physicalUnitPriceTextField = TextField({ name: 'cost.listUnitPrice' });
const orderLineButton = Button('Order lines');
const quantityPhysicalTextField = TextField({ name: 'cost.quantityPhysical' });
const electronicUnitPriceTextField = TextField({ name: 'cost.listUnitPriceElectronic' });
const quantityElectronicTextField = TextField({ name: 'cost.quantityElectronic' });
const searchForm = SearchField({ id: 'input-record-search' });
const contibutor = 'Autotest,Contributor_name';
const orderLineTitle = `Autotest Title_${getRandomPostfix()}`;
const orderLineTitleField = TextField({ name: 'titleOrPackage' });
const orderFormatSelect = Select({ name: 'orderFormat' });
const acquisitionMethodButton = Button({ id: 'acquisition-method' });
const receivingWorkflowSelect = Select({ name: 'checkinItems' });
const materialTypeSelect = Select({ name: 'physical.materialType' });
const addLocationButton = Button({ text: 'Add location' });
const locationSelect = Button({ id: 'field-locations[0].locationId' });
const holdingSelect = Button({ id: 'field-locations[0].holdingId' });
const onlineLocationOption = SelectionOption('Online (E)');
const quantityPhysicalLocationField = TextField({ name: 'locations[0].quantityPhysical' });
const addFundDistributionButton = Button({ id: 'fundDistribution-add-button' });
const fundDistributionSelect = Button({ id: 'fundDistribution[0].fundId' });
const fundDistributionExpenseClass = Button({ id: 'fundDistribution[0].expenseClassId' });
const fundDistributionField = TextField({ name: 'fundDistribution[0].value' });
const secondFundDistributionSelect = Button({ id: 'fundDistribution[1].fundId' });
const secondFundDistributionExpenseClass = Button({ id: 'fundDistribution[1].expenseClassId' });
const secondFundDistributionField = TextField({ name: 'fundDistribution[1].value' });
const itemDetailsSection = Section({ id: 'ItemDetails' });
const packageTitlesSection = Section({ id: 'linkedInstances' });
const poLineInfoSection = Section({ id: 'poLine' });
const fundDistributionSection = Section({ id: 'FundDistribution' });
const locationSection = Section({ id: 'location' });
const selectInstanceModal = Modal('Select instance');
const createNewLocationButton = Button('Create new holdings for location');
const paneHeaderOrderLinesDetailes = PaneHeader({ id: 'paneHeaderorder-lines-details' });
const orderLineDetailsPane = Pane({ id: 'order-lines-details' });
const physicalResourceDetailsAccordion = Accordion('Physical resource details');
const eResourcesDetails = Accordion('E-resources details');
const linkedInstanceAccordion = Accordion('Linked instance');
const fundDistributionAccordion = Accordion({ id: 'FundDistribution' });
const polListingAccordion = Section({ id: 'POListing' });
const breakInstanceConnectionModal = Modal({ id: 'break-instance-connection-confirmation' });
const breakInstanceConnectionCancelButton = breakInstanceConnectionModal.find(
  Button({ id: 'clickable-break-instance-connection-confirmation-cancel' }),
);
const breakInstanceConnectionConfirmButton = breakInstanceConnectionModal.find(
  Button({ id: 'clickable-break-instance-connection-confirmation-confirm' }),
);
const quantityElectronicField = TextField({ name: 'locations[0].quantityElectronic' });
const noteTitle = `Autotest Title_${getRandomPostfix()}`;
const orderHistorySection = Section({ id: 'versions-history-pane-order-line' });
const agreementLinesSection = Section({ id: 'relatedAgreementLines' });
const invoiceLinesSection = Section({ id: 'relatedInvoiceLines' });
const notesSection = Section({ id: 'notes' });
const trashButton = Button({ icon: 'trash' });
const note = 'Edited by AQA team';
const currencyButton = Button({ id: 'currency' });
const orderLineList = MultiColumnList({ id: 'order-line-list' });
const addDonorsModal = Modal('Add donors');
const titleLookUpButton = Button('Title look-up');
const donorsInformationSection = Section({ id: 'donorsInformation' });
// Results pane
const searchResultsPane = Pane({ id: 'order-lines-results-pane' });
const locationLookUpButton = Button('Location look-up');
const organizationLookupTrigger = Button('Organization look-up');

// Edit form
// PO Line details section
const lineDetails = Section({ id: 'lineDetails' });
const poLineDetails = {
  receiptStatus: lineDetails.find(Select('Receipt status')),
};
const submitOrderLine = () => {
  cy.wait(4000);
  const submitButton = Button('Submit');
  cy.get('body').then(($body) => {
    if ($body.find('[id=line-is-not-unique-confirmation]').length) {
      cy.wait(4000);
      cy.do([
        Modal({ id: 'line-is-not-unique-confirmation' }).find(submitButton).focus(),
        Modal({ id: 'line-is-not-unique-confirmation' }).find(submitButton).click(),
      ]);
    } else {
      // do nothing if modal is not displayed
    }
  });
};
const titleLookupTrigger = Button({ id: 'find-instance-trigger' });

// Filters
const donorFilterAccordion = Accordion(ORDER_LINE_FILTER_LABELS.DONOR);
const donorLookUpTrigger = donorFilterAccordion.find(Button('Donor look-up'));
const linkedPackagePolFilterAccordion = filtersPane.find(
  Accordion(ORDER_LINE_FILTER_LABELS.LINKED_PACKAGE_POL),
);
const linkedPackagePolTextField = linkedPackagePolFilterAccordion.find(TextField());
const linkedPackagePolLookUpTrigger = linkedPackagePolFilterAccordion.find(
  Button('Linked package POL lookup'),
);

const checkQuantityPhysical = (quantity) => {
  cy.expect(Accordion('Cost details').find(KeyValue('Quantity physical')).has({ value: quantity }));
};
const checkQuantityElectronic = (quantity) => {
  cy.expect(
    Accordion('Cost details').find(KeyValue('Quantity electronic')).has({ value: quantity }),
  );
};
const expandActionsDropdownInPOL = () => {
  cy.do(
    orderLineDetailsPane
      .find(PaneHeader({ id: 'paneHeaderorder-lines-details' }).find(actionsButton))
      .click(),
  );
};
const save = () => {
  cy.do(saveAndCloseButton.click());
  cy.wait(2000);
};
const fillTitleInPOLine = (title) => {
  cy.do(orderLineTitleField.fillIn(title));
};

export default {
  save,
  fillTitleInPOLine,
  checkExistingPOLInOrderLinesList: (POL) => {
    cy.wait(4000);
    cy.expect(searchResultsPane.find(MultiColumnListCell(POL)).exists());
  },
  submitOrderLine,
  checkQuantityPhysical,
  checkQuantityElectronic,
  checkTitle(title) {
    cy.expect(Link(title).exists());
  },
  searchByParameter: (parameter, value) => {
    cy.do([searchForm.selectIndex(parameter), searchForm.fillIn(value), searchButton.click()]);
  },

  receiveOrderLinesViaActions: () => {
    expandActionsDropdownInPOL();
    cy.do([Button('Receive').click()]);
  },

  clickOnOrderLines: () => {
    cy.do([orderLineButton.click()]);
  },
  waitLoading(ms = 6000) {
    cy.wait(ms);
    cy.expect([
      Pane({ id: 'order-lines-filters-pane' }).exists(),
      Pane({ id: 'order-lines-results-pane' }).exists(),
    ]);
    cy.wait(4000);
  },
  waitResultsListLoading() {
    MultiColumnListHelper.waitLoadingComplete(orderLineList);
  },

  selectFund: (fundName) => {
    cy.wait(4000);
    cy.get('#FundDistribution').find('a').contains(fundName).invoke('removeAttr', 'target').click();
  },

  resetFilters: () => {
    cy.wait(4000);
    cy.do(filtersPane.find(Button('Reset all')).click());
  },

  resetFiltersIfActive: () => {
    cy.do(
      resetButton.has({ disabled: false }).then((enabled) => {
        if (enabled) {
          cy.do([resetButton.click(), cy.expect(resetButton.is({ disabled: true }))]);
        }
      }),
    );
  },

  checkOrderlineSearchResults: ({ poLineNumber, title } = {}) => {
    if (poLineNumber) {
      cy.expect(
        orderLineList
          .find(MultiColumnListRow({ index: 0 }))
          .find(MultiColumnListCell({ columnIndex: 0 }))
          .has({ content: poLineNumber }),
      );
    }

    if (title) {
      cy.expect(
        orderLineList
          .find(MultiColumnListRow({ index: 0 }))
          .find(MultiColumnListCell({ columnIndex: 2 }))
          .has({ content: title }),
      );
    }
  },

  checkOrderLineFilterInList: (orderLineNumber) => {
    cy.expect(orderLineList.find(Link(orderLineNumber)).exists());
  },

  assertOrderLineAbsent(orderLineNumber) {
    cy.expect(orderLineList.find(Link(orderLineNumber)).absent());
  },

  checkCreatedPOLineResource: (orderLineTitleName, recourceName, fund) => {
    cy.expect([
      orderLineDetailsPane.exists(),
      itemDetailsSection.find(KeyValue({ value: orderLineTitleName })).exists(),
      poLineInfoSection.find(KeyValue({ value: recourceName })).exists(),
      fundDistributionSection
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .has({ content: `${fund.name}(${fund.code})` }),
    ]);
  },
  checkPOLReceiptStatus(receiptStatus) {
    cy.expect([
      orderLineDetailsPane.exists(),
      poLineInfoSection.find(KeyValue({ value: receiptStatus })).exists(),
    ]);
  },
  checkPOLReceivingWorkflow(receivingWorkflow) {
    cy.expect([
      orderLineDetailsPane.exists(),
      poLineInfoSection.find(KeyValue({ value: receivingWorkflow })).exists(),
    ]);
  },
  checkCreatedPOLineOtherResource(orderLineTitleName, fund) {
    this.checkCreatedPOLineResource(orderLineTitleName, ORDER_FORMAT_NAMES.OTHER, fund);
  },
  checkCreatedPOLinePhysicalResource(orderLineTitleName, fund) {
    this.checkCreatedPOLineResource(orderLineTitleName, ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE, fund);
    cy.expect(locationSection.find(KeyValue({ value: quantityPhysical })).exists());
  },
  checkCreatedPOLineElectronicResource(orderLineTitleName, fund) {
    this.checkCreatedPOLineResource(
      orderLineTitleName,
      ORDER_FORMAT_NAMES.ELECTRONIC_RESOURCE,
      fund,
    );
    cy.expect(locationSection.find(KeyValue({ value: quantityElectronic })).exists());
  },

  closeThirdPane: () => {
    cy.do(
      PaneHeader({ id: 'paneHeaderorder-details' })
        .find(Button({ icon: 'times' }))
        .click(),
    );
  },

  closePOLEditForm: () => {
    cy.do(Button({ icon: 'clickable-close-new-line-dialog' }).click());
  },

  getSearchParamsMap(orderNumber, currentDate) {
    const searchParamsMap = new Map();
    // 'date opened' parameter verified separately due to different condition
    searchParamsMap
      .set('PO number', orderNumber)
      .set('Keyword', orderNumber)
      .set('Date created', currentDate);
    return searchParamsMap;
  },
  checkPoSearch(searchParamsMap, orderNumber) {
    for (const [key, value] of searchParamsMap.entries()) {
      cy.do([searchField.selectIndex(key), searchField.fillIn(value), searchButton.click()]);
      // verify that first row in the result list contains related order line title
      this.checkSearchResults(orderNumber);
      this.resetFilters();
      // TODO: remove waiter - currenty it's a workaround for incorrect selection from search list
      cy.wait(1000);
    }
  },

  addPOLine: () => {
    cy.wait(1000);
    cy.do([
      polListingAccordion.find(actionsButton).focus(),
      polListingAccordion.find(actionsButton).click(),
      Button('Add PO line').click(),
    ]);
    cy.wait(2000);
  },

  expandPackageTitles: () => {
    cy.do(Button({ id: 'accordion-toggle-button-linkedInstances' }).click());
  },

  clickAddPackageTitleButton: () => {
    cy.do(packageTitlesSection.find(Button('Add')).click());
  },

  clickInstanceTitleLookup() {
    cy.do(titleLookupTrigger.click());
  },

  varifyAddingInstanceTPackageTitle: (instanceTitle, polNumber) => {
    InteractorsTools.checkCalloutMessage(
      `The title ${instanceTitle} has been successfully added for PO line ${polNumber}-1`,
    );
    cy.expect(packageTitlesSection.find(Link(instanceTitle)).exists());
  },

  verifyPackageTitleExists: (instanceTitle, shouldExist = true) => {
    cy.expect(packageTitlesSection.find(Link(instanceTitle))[shouldExist ? 'exists' : 'absent']());
  },

  // clicks a non-link cell of the row (not the title link) to open the related receiving title edit form
  clickPackageTitleRow: (instanceTitle) => {
    cy.do(
      packageTitlesSection
        .find(MultiColumnListRow({ content: including(instanceTitle), isContainer: false }))
        .find(MultiColumnListCell({ columnIndex: 1 }))
        .click(),
    );
  },

  verifyPackageTitlesAccordionExists: () => {
    cy.expect(Accordion({ id: 'linkedInstances' }).exists());
  },

  verifyPackageTitlesCount: (count) => {
    if (count === 0) {
      // empty list is rendered as a message instead of a multi column list
      cy.expect(packageTitlesSection.find(HTML(including(THE_LIST_CONTAINS_NO_ITEMS))).exists());
    } else {
      cy.expect(packageTitlesSection.find(MultiColumnList()).has({ rowCount: count }));
    }
  },

  backToEditingOrder: () => {
    cy.wait(4000);
    cy.do(Button({ id: 'clickable-backToPO' }).click());
    cy.wait(4000);
  },

  openVersionHistory() {
    cy.do(orderLineDetailsPane.find(Button({ icon: 'clock' })).click());
    cy.wait(2000);
    cy.expect([
      agreementLinesSection.absent(),
      invoiceLinesSection.absent(),
      notesSection.absent(),
      orderHistorySection.exists(),
    ]);
  },

  checkVersionHistoryCard(date, textInformation) {
    cy.expect([
      orderHistorySection.find(Card({ headerStart: date })).has({ text: textInformation }),
    ]);
  },

  assertVersionHistoryCard({ index = 0, changedFields = [], eventDate, source } = {}) {
    AcqVersionHistory.assertVersionHistoryCard('order-line', {
      index,
      changedFields,
      eventDate,
      source,
    });
  },

  verifyVersionsCount(count) {
    AcqVersionHistory.verifyVersionsCount('order-line', count);
  },

  selectVersionHistoryCard(date) {
    cy.do([
      orderHistorySection
        .find(Card({ headerStart: date }))
        .find(Button({ icon: 'clock' }))
        .click(),
    ]);
  },

  closeVersionHistory: () => {
    cy.do(orderHistorySection.find(Button({ icon: 'times' })).click());
    cy.wait(2000);
    cy.expect(orderHistorySection.absent());
  },

  deleteOrderLine: ({ poLineNumber, checkDeleteSuccessMessage = false } = {}) => {
    cy.do(paneHeaderOrderLinesDetailes.find(actionsButton).click());
    cy.do(Button('Delete').click());

    if (poLineNumber) {
      cy.expect(Modal(`Delete ${poLineNumber}?`).exists());
    }
    cy.expect(Modal().has({ content: including('Delete purchase order line?') }));
    cy.do(Button({ id: 'clickable-delete-line-confirmation-confirm' }).click());

    if (checkDeleteSuccessMessage) {
      InteractorsTools.checkCalloutMessage(
        matching(new RegExp(OrderStates.orderLineDeletedSuccessfully)),
      );
    }
  },

  POLineInfodorPhysicalMaterial: (orderLineTitleName) => {
    cy.wait(4000);
    cy.do([
      orderLineTitleField.fillIn(orderLineTitleName),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantityPhysical),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      locationSelect.click(),
      onlineLocationOption.click(),
      quantityPhysicalLocationField.fillIn(quantityPhysical),
      saveAndCloseButton.click(),
    ]);
    cy.wait(4000);
  },

  POLineInfodorPhysicalMaterialForRecieve: (orderLineTitleName) => {
    cy.wait(4000);
    cy.do([
      orderLineTitleField.fillIn(orderLineTitleName),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn('1'),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      locationSelect.click(),
      onlineLocationOption.click(),
      quantityPhysicalLocationField.fillIn('1'),
      saveAndCloseButton.click(),
    ]);
  },
  POLineInfodorPhysicalMaterialWithLocation: (orderLineTitleName, institutionId) => {
    cy.do([
      orderLineTitleField.fillIn(orderLineTitleName),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantityPhysical),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      locationLookUpButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionId);
    cy.do([quantityPhysicalLocationField.fillIn(quantityPhysical), saveAndCloseButton.click()]);
  },

  POLineInfoWithReceiptNotRequiredStatus(institutionId) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      Select({ name: 'receiptStatus' }).choose(RECEIPT_STATUS_SELECTED.RECEIPT_NOT_REQUIRED),
    ]);
    cy.expect(receivingWorkflowSelect.disabled());
    cy.do([
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantityPhysical),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
    ]);
    cy.wait(4000);
    cy.do(createNewLocationButton.click());
    SelectLocationModal.selectLocation(institutionId);
    cy.do([
      quantityPhysicalLocationField.fillIn(quantityPhysical),
      Select('Create inventory*').choose('Instance, holdings, item'),
      saveAndCloseButton.click(),
    ]);
    submitOrderLine();
  },

  POLineInfoWithReceiptNotRequiredStatuswithSelectLocation: (locationName) => {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      Select({ name: 'receiptStatus' }).choose(RECEIPT_STATUS_SELECTED.RECEIPT_NOT_REQUIRED),
    ]);
    cy.expect(receivingWorkflowSelect.disabled());
    cy.do([
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantityPhysical),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
    ]);
    cy.wait(4000);
    cy.do(locationLookUpButton.click());
    SelectLocationModal.selectLocation(locationName);
    cy.do([
      quantityPhysicalLocationField.fillIn(quantityPhysical),
      Select('Create inventory*').choose('Instance, holdings, item'),
      saveAndCloseButton.click(),
    ]);
  },

  POLineInfoEditWithPendingReceiptStatus() {
    cy.do([
      Select({ name: 'receiptStatus' }).choose(RECEIPT_STATUS_SELECTED.PENDING),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      saveAndCloseButton.click(),
    ]);
    submitOrderLine();
  },

  viewPO: () => {
    cy.wait(6000);
    cy.do([
      orderLineDetailsPane.find(paneHeaderOrderLinesDetailes.find(actionsButton)).click(),
      Button('View PO').click(),
    ]);
  },

  checkCalloutMessageInEditedPOL: (orderNumber, numberOfPOL) => {
    InteractorsTools.checkCalloutMessage(
      `The purchase order line ${orderNumber}-${numberOfPOL} was successfully updated`,
    );
  },

  POLineInfodorPhysicalMaterialWithFund: (orderLineTitleName, fund) => {
    cy.do([
      orderLineTitleField.fillIn(orderLineTitleName),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.INDEPENDENT_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantityPhysical),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      fundDistributionField.fillIn('100'),
      addLocationButton.click(),
      locationSelect.click(),
      onlineLocationOption.click(),
      quantityPhysicalLocationField.fillIn(quantityPhysical),
      saveAndCloseButton.click(),
    ]);
  },

  POLineInfodorOtherMaterialWithFund: (orderLineTitleName, fund) => {
    cy.do([
      orderLineTitleField.fillIn(orderLineTitleName),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.OTHER),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.INDEPENDENT_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantityPhysical),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      fundDistributionField.fillIn('100'),
      addLocationButton.click(),
      locationSelect.click(),
      onlineLocationOption.click(),
      quantityPhysicalLocationField.fillIn(quantityPhysical),
      saveAndCloseButton.click(),
    ]);
  },

  rolloverPOLineInfoforPhysicalMaterialWithFund(fund, unitPrice, quantity, value, institutionId) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionId);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
    cy.wait(4000);
  },

  binderyActivePhysicalPOLineInfo(fund, resource, unitPrice, quantity, value, institutionId) {
    cy.do([orderFormatSelect.choose(resource), acquisitionMethodButton.click()]);
    cy.wait(2000);
    cy.do([
      Checkbox({ name: 'details.isBinderyActive' }).click(),
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionId);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  binderyIsNotActiveForElectronicPOLineInfo(
    fund,
    resource,
    unitPrice,
    quantity,
    value,
    institutionId,
  ) {
    cy.do(orderFormatSelect.choose(resource));
    cy.wait(2000);
    cy.get('label:contains("Bindery active")').within(() => {
      cy.get('input[type="checkbox"]').should('be.disabled');
    });
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      Checkbox({ name: 'details.isBinderyActive' }).click(),
    ]);
    cy.get('select[name="orderFormat"]')
      .find('option')
      .then((options) => {
        const actualOptions = [...options].map((option) => option.text.trim());
        const expectedOptions = ['Physical resource', 'P/E mix'];
        const unexpectedOptions = ['Other', 'Electronic'];

        expectedOptions.forEach((option) => {
          expect(actualOptions).to.include(option);
        });

        unexpectedOptions.forEach((option) => {
          expect(actualOptions).not.to.include(option);
        });
      });
    cy.do([
      acquisitionMethodButton.click(),
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionId);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  rolloverPOLineInfoforPhysicalMaterialWithFundInPercents(
    fund,
    unitPrice,
    quantity,
    value,
    institutionId,
  ) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('%')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionId);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  rolloverPOLineInfoForPhysicalMaterialWithFundAndExpClass(
    fund,
    expClass,
    unitPrice,
    quantity,
    value,
    institutionId,
  ) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Button({ id: 'fundDistribution[0].expenseClassId' }).click(),
      SelectionOption(`${expClass}`).click(),
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionId);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  fillInPOLineInfoforPEMIXWithFund(fund, unitPrice, quantity, value, institutionId) {
    cy.do([orderFormatSelect.choose(ORDER_FORMAT_NAMES.PE_MIX), acquisitionMethodButton.click()]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      electronicUnitPriceTextField.fillIn(unitPrice),
      quantityElectronicTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionId);
    cy.do([
      quantityPhysicalLocationField.fillIn(quantity),
      quantityElectronicField.fillIn(quantity),
      saveAndCloseButton.click(),
    ]);
    cy.wait(4000);
    submitOrderLine();
  },

  fillInPOLineInfoforOtherWithFund(fund, unitPrice, quantity, value, location) {
    cy.do([orderFormatSelect.choose(ORDER_FORMAT_NAMES.OTHER), acquisitionMethodButton.click()]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      locationLookUpButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do(quantityPhysicalLocationField.fillIn(quantity));
    save();
    cy.wait(4000);
    submitOrderLine();
  },

  fillInPOLineInfoForElectronicWithFund(fund, unitPrice, quantity, value, location) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.ELECTRONIC_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      electronicUnitPriceTextField.fillIn(unitPrice),
      quantityElectronicTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      Select({ name: 'eresource.materialType' }).choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      Button({ id: 'location-lookup-locations[0].locationId' }).click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityElectronicField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  fillInPOLineInfoForElectronicWithThreeFunds(fund, unitPrice, quantity, value, location) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.ELECTRONIC_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      electronicUnitPriceTextField.fillIn(unitPrice),
      quantityElectronicTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      Select({ name: 'eresource.materialType' }).choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      Button({ id: 'location-lookup-locations[0].locationId' }).click(),
    ]);
    SelectLocationModal.waitLoading();
    SelectLocationModal.selectLocation(location);
  },

  addReceivingNoteToItemDetailsAndSave() {
    cy.do([TextArea('Receiving note').fillIn(note), saveAndCloseButton.click()]);
    submitOrderLine();
  },

  rolloverPOLineInfoforPhysicalMaterialWith2Funds(
    firstFund,
    unitPrice,
    quantity,
    firstFundValue,
    secondFund,
    secondFundValueInPercentage,
    institutionId,
  ) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${firstFund.name} (${firstFund.code})`).click(),
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(firstFundValue),
      addFundDistributionButton.click(),
      Button({ id: 'fundDistribution[1].fundId' }).click(),
      SelectionOption(`${secondFund.name} (${secondFund.code})`).click(),
    ]);
    cy.wait(4000);
    cy.do([
      TextField({ name: 'fundDistribution[1].value' }).fillIn(secondFundValueInPercentage),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionId);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  rolloverPOLineInfoforPhysicalMaterialWith2FundsInPercents(
    firstFund,
    unitPrice,
    quantity,
    firstFundValue,
    secondFund,
    secondFundValueInPercentage,
    location,
  ) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${firstFund.name} (${firstFund.code})`).click(),
    ]);
    cy.wait(4000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('%')).click(),
      fundDistributionField.fillIn(firstFundValue),
      addFundDistributionButton.click(),
      Button({ id: 'fundDistribution[1].fundId' }).click(),
      SelectionOption(`${secondFund.name} (${secondFund.code})`).click(),
    ]);
    cy.wait(4000);
    cy.do([
      TextField({ name: 'fundDistribution[1].value' }).fillIn(secondFundValueInPercentage),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  add2NewFundsToPol(firstFund, firstFundValue, secondFund, secondFundValueInPercentage) {
    cy.do([
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${firstFund.name} (${firstFund.code})`).click(),
    ]);
    cy.wait(4000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('%')).click(),
      fundDistributionField.fillIn(firstFundValue),
      addFundDistributionButton.click(),
      Button({ id: 'fundDistribution[1].fundId' }).click(),
      SelectionOption(`${secondFund.name} (${secondFund.code})`).click(),
    ]);
    cy.wait(4000);
    cy.do(TextField({ name: 'fundDistribution[1].value' }).fillIn(secondFundValueInPercentage));
    cy.wait(4000);
    save();
    cy.wait(4000);
    submitOrderLine();
  },

  addFundToPolInPercentsWithoutSave(fund, fundValue) {
    cy.do([
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('%')).click(),
      fundDistributionField.fillIn(fundValue),
    ]);
  },

  changePercentsValueInFundDistribution(value) {
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('%')).click(),
      fundDistributionField.fillIn(value),
    ]);
  },

  fillInPOLineInfoforPhysicalMaterialWithFundAndEC(
    fund,
    unitPrice,
    quantity,
    expenseClass,
    value,
    location,
  ) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Button({ id: 'fundDistribution[0].expenseClassId' }).click(),
      SelectionOption(`${expenseClass}`).click(),
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  fillInPOLineInfoforPhysicalMaterialWithFundWithoutECAndCheckRequiredField(
    fund,
    unitPrice,
    quantity,
    value,
    location,
  ) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Button({ id: 'fundDistribution[0].expenseClassId' }).click(),
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.expect(Section({ id: 'fundDistributionAccordion' }).has({ error: 'Required!' }));
  },

  editFundInPOL(fund, unitPrice, value) {
    cy.wait(4000);
    cy.do([
      physicalUnitPriceTextField.fillIn(unitPrice),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(4000);
    cy.do(fundDistributionField.fillIn(value));
    cy.wait(4000);
    save();
    cy.wait(6000);
    submitOrderLine();
  },

  changeFundInPOLWithoutSaveInPercents(indexOfPreviusFund, fund, value) {
    cy.do([
      Button({ id: `fundDistribution[${indexOfPreviusFund}].fundId` }).click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(4000);
    cy.do([TextField({ name: `fundDistribution[${indexOfPreviusFund}].value` }).fillIn(value)]);
  },

  selectOrderline: (POlinenumber) => {
    cy.do(searchResultsPane.find(Link(POlinenumber)).click());
  },

  verifyOrderLineInResultsList: (POlinenumber) => {
    cy.expect(searchResultsPane.find(Link(POlinenumber)).exists());
  },

  selectOrderLineByIndex(rowIndex = 0) {
    cy.do(
      searchResultsPane
        .find(MultiColumnListCell({ row: rowIndex, columnIndex: 0 }))
        .find(Link())
        .click(),
    );

    return OrderLineDetails;
  },
  selectOrderLineByPolNumber(poLineNumber) {
    this.searchByParameter('Keyword', poLineNumber);
    cy.wait(4000);
    this.selectOrderline(poLineNumber);

    return OrderLineDetails;
  },
  selectreceivedTitleName: (title) => {
    cy.do(receivedtitleDetails.find(Link(title)).click());
  },

  openInstanceInPOL: (instanceTitle) => {
    cy.do(itemDetailsSection.find(Link(instanceTitle)).click());
  },

  selectInstanceInPackageTitles: (instanceTitle) => {
    cy.do(packageTitlesSection.find(Link(instanceTitle)).click());
  },

  addFundToPOL(fund, value) {
    cy.do([
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      saveAndCloseButton.click(),
    ]);
    cy.wait(6000);
    submitOrderLine();
  },

  addSecondFundToPOLWithPersentrageValue(fund, value) {
    cy.do([
      addFundDistributionButton.click(),
      secondFundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      TextField({ name: 'fundDistribution[1].value' }).perform((el) => {
        const li = el.closest('li');
        li?.querySelector('[data-test-fund-distr-type-percent="true"]')?.click();
      }),
      secondFundDistributionField.fillIn(value),
      saveAndCloseButton.click(),
    ]);
    cy.wait(6000);
    submitOrderLine();
  },

  addFundToPOLWithoutSave(indexOfPreviusFund, fund, value, amountType = false) {
    cy.do([
      addFundDistributionButton.click(),
      Button({ id: `fundDistribution[${indexOfPreviusFund}].fundId` }).click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(4000);
    if (amountType) {
      cy.do([Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click()]);
    }
    // Use cy.get().type() to allow entering decimals; .fillIn() only works with integers
    cy.get(`[name="fundDistribution[${indexOfPreviusFund}].value"]`).type(
      '{selectall}{backspace}',
      { delay: 50 },
    );
    cy.get(`[name="fundDistribution[${indexOfPreviusFund}].value"]`)
      .type(value, { delay: 100 })
      .blur();
  },

  addLocationToPOLWithoutSave({ index = 0, location, physicalQuantity, electronicQuantity } = {}) {
    cy.do(Button({ id: `field-locations[${index}].locationId` }).click());
    cy.do(SelectionOption(`${location.name} (${location.code})`).click());

    if (physicalQuantity) {
      cy.do(TextField({ name: `locations[${index}].quantityPhysical` }).fillIn(physicalQuantity));
    }

    if (electronicQuantity) {
      cy.do(
        TextField({ name: `locations[${index}].quantityElectronic` }).fillIn(electronicQuantity),
      );
    }
  },

  addTwoFundsToPOLinPercent(
    fund,
    firstPercentValue,
    firstExpenseClass,
    secondExpenseClass,
    secondPercentValue,
  ) {
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(trashButton).click(),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
      cy.wait(2000),
      fundDistributionExpenseClass.click(),
      SelectionOption(`${firstExpenseClass}`).click(),
      fundDistributionField.fillIn(firstPercentValue),
    ]);
    cy.wait(2000);
    cy.do([
      addFundDistributionButton.click(),
      secondFundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
      cy.wait(2000),
      secondFundDistributionExpenseClass.click(),
      SelectionOption(`${secondExpenseClass}`).click(),
      secondFundDistributionField.fillIn(secondPercentValue),
    ]);
    cy.wait(2000);
    cy.do([saveAndCloseButton.click()]);
    cy.wait(6000);
    submitOrderLine();
  },

  rolloverPOLineInfoforElectronicResourceWithFund: (
    orderLineTitleName,
    fund,
    unitPrice,
    quantity,
    value,
  ) => {
    cy.do([
      orderLineTitleField.fillIn(orderLineTitleName),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.ELECTRONIC_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.OTHER).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      electronicUnitPriceTextField.fillIn(unitPrice),
      quantityElectronicTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      addLocationButton.click(),
      locationSelect.click(),
      onlineLocationOption.click(),
      quantityElectronicField.fillIn(quantity),
      saveAndCloseButton.click(),
    ]);
  },

  POLineInfoforElectronicResource: (orderLineTitleName, fund) => {
    cy.do([
      orderLineTitleField.fillIn(orderLineTitleName),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.ELECTRONIC_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.OTHER).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      electronicUnitPriceTextField.fillIn(electronicUnitPrice),
      quantityElectronicTextField.fillIn(quantityElectronic),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      fundDistributionField.fillIn('100'),
      addLocationButton.click(),
      locationSelect.click(),
      onlineLocationOption.click(),
      quantityElectronicField.fillIn(quantityElectronic),
      saveAndCloseButton.click(),
    ]);
  },

  fillInPOLineInfoWithFund: (fund) => {
    cy.do([
      orderLineTitleField.fillIn(orderLineTitle),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn('2'),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      locationSelect.click(),
      SelectionOption('Main Library (KU/CC/DI/M)').click(),
      quantityPhysicalLocationField.fillIn('2'),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([fundDistributionField.fillIn('100'), saveAndCloseButton.click()]);
  },

  fillPolWithEuroCurrency(fund, unitPrice, quantity, location) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      currencyButton.click(),
      SelectionOption('Euro (EUR)').click(),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      fundDistributionField.fillIn('100'),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  fillPolWithPLNCurrency(fund, unitPrice, quantity, location) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      currencyButton.click(),
      SelectionOption('Polish Zloty (PLN)').click(),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      fundDistributionField.fillIn('100'),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  fillInPOLineInfoViaUi: (title = orderLineTitle) => {
    cy.do([
      orderLineTitleField.fillIn(title),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PE_MIX),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.INDEPENDENT_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantityPhysical),
      electronicUnitPriceTextField.fillIn(electronicUnitPrice),
      quantityElectronicTextField.fillIn(quantityElectronic),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      locationSelect.click(),
      onlineLocationOption.click(),
      quantityPhysicalLocationField.fillIn(quantityPhysical),
      quantityElectronicField.fillIn(quantityElectronic),
    ]);
    cy.expect([
      physicalUnitPriceTextField.has({ value: physicalUnitPrice }),
      quantityPhysicalTextField.has({ value: quantityPhysical }),
      electronicUnitPriceTextField.has({ value: electronicUnitPrice }),
      quantityElectronicTextField.has({ value: quantityElectronic }),
    ]);
    save();
  },

  fillInPOLineInfoForExport(AUMethod) {
    cy.do([
      orderLineTitleField.fillIn(orderLineTitle),
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PE_MIX),
    ]);
    cy.wait(2000);
    cy.do([acquisitionMethodButton.click()]);
    cy.wait(2000);
    cy.do([SelectionOption(AUMethod).click()]);
    cy.wait(2000);
    cy.do([
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.INDEPENDENT_ORDER_AND_RECEIPT_QUANTITY,
      ),
    ]);
    cy.do([
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantityPhysical),
      electronicUnitPriceTextField.fillIn(electronicUnitPrice),
      quantityElectronicTextField.fillIn(quantityElectronic),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      locationSelect.click(),
      onlineLocationOption.click(),
      quantityPhysicalLocationField.fillIn(quantityPhysical),
      quantityElectronicField.fillIn(quantityElectronic),
    ]);
    cy.expect([
      physicalUnitPriceTextField.has({ value: physicalUnitPrice }),
      quantityPhysicalTextField.has({ value: quantityPhysical }),
      electronicUnitPriceTextField.has({ value: electronicUnitPrice }),
      quantityElectronicTextField.has({ value: quantityElectronic }),
    ]);
    save();
  },

  fillInPOLineInfoForExportWithLocation(AUMethod, location) {
    cy.wait(4000);
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.ELECTRONIC_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(AUMethod).click(),
      electronicUnitPriceTextField.fillIn(electronicUnitPrice),
      quantityElectronicTextField.fillIn(quantityElectronic),
      Select({ name: 'eresource.materialType' }).choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityElectronicField.fillIn(quantityElectronic)]);
    cy.expect([
      electronicUnitPriceTextField.has({ value: electronicUnitPrice }),
      quantityElectronicTextField.has({ value: quantityElectronic }),
    ]);
    save();
    // If purchase order line will be dublicate, Modal with button 'Submit' will be activated
    cy.wait(2000);
    submitOrderLine();
  },

  fillInPOLineInfoForExportWithLocationAndAccountNumber(
    AUMethod,
    location,
    accountNumber,
    { automaticExport = false } = {},
  ) {
    cy.wait(4000);
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.ELECTRONIC_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(AUMethod).click(),
      Select({ name: 'vendorDetail.vendorAccount' }).choose(accountNumber),
      electronicUnitPriceTextField.fillIn(electronicUnitPrice),
      quantityElectronicTextField.fillIn(quantityElectronic),
      Select({ name: 'eresource.materialType' }).choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do(quantityElectronicField.fillIn(quantityElectronic));
    cy.expect([
      electronicUnitPriceTextField.has({ value: electronicUnitPrice }),
      quantityElectronicTextField.has({ value: quantityElectronic }),
    ]);
    if (automaticExport) {
      cy.do(Checkbox({ name: 'automaticExport' }).checkIfNotSelected());
    }
    save();
    // If purchase order line will be dublicate, Modal with button 'Submit' will be activated
    cy.wait(2000);
    submitOrderLine();
  },

  fillInPOLineInfoForExportWithLocationForPhysicalResource(AUMethod, location, quantity) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(3000);
    cy.do([
      SelectionOption(AUMethod).click(),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do(quantityPhysicalLocationField.fillIn(quantity));
    cy.expect([
      physicalUnitPriceTextField.has({ value: physicalUnitPrice }),
      quantityPhysicalLocationField.has({ value: quantity }),
    ]);
    save();
    // If purchase order line will be dublicate, Modal with button 'Submit' will be activated
    cy.wait(2000);
    submitOrderLine();
  },

  fillInPOLineInfoForPhysicalResourceWithPaymentNotRequired(
    fund,
    unitPrice,
    quantity,
    value,
    location,
  ) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      Select({ name: 'paymentStatus' }).choose(ORDER_PAYMENT_STATUS.PAYMENT_NOT_REQUIRED),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
    ]);
    cy.wait(2000);
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(Button('$')).click(),
      fundDistributionField.fillIn(value),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  deleteButtonInOrderLineIsAbsent: () => {
    cy.wait(4000);
    expandActionsDropdownInPOL();
    cy.expect(Button('Delete').absent());
  },

  editPOLineInfoAndChangeLocation(institutionName, quantity) {
    cy.do([
      locationSection.find(trashButton).click(),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionName);
    cy.do([quantityPhysicalLocationField.fillIn(quantity)]);
    cy.expect([
      physicalUnitPriceTextField.has({ value: physicalUnitPrice }),
      quantityPhysicalLocationField.has({ value: quantity }),
    ]);
    save();
    // If purchase order line will be dublicate, Modal with button 'Submit' will be activated
    cy.wait(2000);
    submitOrderLine();
  },

  fillInPOLineInfoWithLocationForPEMIXResource(accountNumber, AUMethod, institutionName, quantity) {
    cy.do([orderFormatSelect.choose(ORDER_FORMAT_NAMES.PE_MIX), acquisitionMethodButton.click()]);
    cy.wait(2000);
    cy.do([
      SelectionOption(AUMethod).click(),
      Select({ name: 'vendorDetail.vendorAccount' }).choose(accountNumber),
    ]);
    cy.do([
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(physicalUnitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      electronicUnitPriceTextField.fillIn(electronicUnitPrice),
      quantityElectronicTextField.fillIn(quantity),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      Select({ name: 'eresource.materialType' }).choose(MATERIAL_TYPE_NAMES.DVD),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(institutionName);
    cy.do([
      quantityPhysicalLocationField.fillIn(quantity),
      quantityElectronicField.fillIn(quantity),
      physicalResourceDetailsAccordion
        .find(Select({ name: 'physical.createInventory' }))
        .choose('Instance, holdings, item'),
      eResourcesDetails
        .find(Select({ name: 'eresource.createInventory' }))
        .choose('Instance, holdings'),
      saveAndCloseButton.click(),
    ]);
    // If purchase order line will be dublicate, Modal with button 'Submit' will be activated
    cy.wait(2000);
    submitOrderLine();
  },

  selectFilterMainLibraryLocationsPOL: () => {
    cy.do([
      buttonLocationFilter.click(),
      locationLookUpButton.click(),
      Select({ name: 'campusId' }).choose('City Campus'),
      Button({ id: 'locationId' }).click(),
      SelectionOption('Main Library (KU/CC/DI/M) ').click(),
      saveButton.click(),
      buttonLocationFilter.click(),
    ]);
  },

  selectFilterFundCodeUSHISTPOL: () => {
    cy.do([
      buttonFundCodeFilter.click(),
      Button({ id: 'fundCode-selection' }).click(),
      SelectionOption('USHIST').click(),
      buttonFundCodeFilter.click(),
    ]);
  },

  selectFilterOrderFormatPhysicalResourcePOL: () => {
    cy.do([
      buttonOrderFormatFilter.click(),
      Checkbox({ id: 'clickable-filter-orderFormat-physical-resource' }).click(),
      buttonOrderFormatFilter.click(),
    ]);
  },

  selectFilterVendorPOL: (invoice) => {
    cy.do([
      buttonFVendorFilter.click(),
      Button({ id: 'purchaseOrder.vendor-button' }).click(),
      Modal('Select Organization').find(searchField).fillIn(invoice.vendorName),
      Modal('Select Organization').find(searchButton).click(),
    ]);
    SearchHelper.selectFromResultsList();
    cy.do(buttonFVendorFilter.click());
    cy.wait(3000);
  },

  selectFilterNoInRushPOL: () => {
    cy.do([
      buttonRushFilter.click(),
      Checkbox({ id: 'clickable-filter-rush-false' }).click(),
      buttonRushFilter.click(),
    ]);
  },

  selectFilterOngoingPaymentStatus: () => {
    cy.do(Checkbox({ id: 'clickable-filter-paymentStatus-ongoing' }).click());
  },

  selectPOLInOrder: (index = 0) => {
    cy.do(
      polListingAccordion
        .find(MultiColumnListRow({ index }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .click(),
    );
  },

  addPolToOrder(
    { title, method, format, price, quantity, inventory, location, materialType },
    shouldSave = true,
  ) {
    cy.wait(2000);
    this.addPOLine();
    this.fillPolByLinkTitle(title);
    this.addAcquisitionMethod(method);
    this.addOrderFormat(format);
    this.fillPhysicalUnitPrice(price);
    this.fillPhysicalUnitQuantity(quantity);
    this.addCreateInventory(inventory);
    this.addHolding(location, quantity);
    this.addMaterialType(materialType);
    if (shouldSave) {
      this.savePol();
    }
  },

  editPOLInOrder: () => {
    cy.do(orderLineDetailsPane.find(paneHeaderOrderLinesDetailes.find(actionsButton)).click());
    cy.wait(4000);
    cy.do(Button('Edit').click());
    cy.wait(4000);
  },

  changeInstanceConnectionInActions: () => {
    cy.do([
      orderLineDetailsPane.find(paneHeaderOrderLinesDetailes.find(actionsButton)).click(),
      Button('Change instance connection').click(),
    ]);
    cy.wait(4000);
  },

  fillPOLineDetails({ receiptStatus }) {
    if (receiptStatus) {
      cy.do(poLineDetails.receiptStatus.focus());
      cy.do(poLineDetails.receiptStatus.choose(receiptStatus));
      cy.expect(
        poLineDetails.receiptStatus.has({ value: matching(new RegExp(receiptStatus, 'i')) }),
      );
    }
  },

  deleteFundInPOL() {
    cy.do([
      Section({ id: 'fundDistributionAccordion' }).find(trashButton).click(),
      saveAndCloseButton.click(),
    ]);
    cy.wait(6000);
    submitOrderLine();
    cy.wait(4000);
  },

  clickAddFundDistributionButton() {
    cy.do(Button('Add fund distribution').click());
  },

  fillFundInPOLWithoutExpenseClass(fund) {
    cy.do(fundDistributionSelect.click());
    cy.do([
      SelectionOption(`${fund.name} (${fund.code})`).click(),
      // need to click for activating checking of required Expense class field
      fundDistributionExpenseClass.click(),
    ]);
  },

  deleteFundInPOLwithoutSave(index = 0) {
    cy.get('#fundDistributionAccordion').find('button[icon="trash"]').eq(index).click();
  },

  deleteFundsInPOL() {
    cy.get('#fundDistributionAccordion').find('button[icon="trash"]').first().click();
  },

  deleteLocationsInPOL(index = 0) {
    cy.get('#location').find('button[icon="trash"]').eq(index).click();
  },

  addContributorToPOL: () => {
    cy.do([
      Button('Add contributor').click(),
      TextField('Contributor*').fillIn(contibutor),
      Select('Contributor type*').choose('Personal name'),
    ]);
  },

  changePaymentStatus: (paymantStatus) => {
    cy.do(Select({ name: 'paymentStatus' }).choose(paymantStatus));
  },

  saveOrderLine() {
    cy.wait(4000);
    cy.expect(saveAndCloseButton.has({ disabled: false }));
    save();
    this.submitOrderLine();
    cy.wait(4000);
  },

  openInstance: () => {
    cy.do(
      Section({ id: 'ItemDetails' })
        .find(Link({ href: including('/inventory/view/') }))
        .click(),
    );
  },

  openReceiving: () => {
    cy.do([paneHeaderOrderLinesDetailes.find(actionsButton).click(), Button('Receive').click()]);
  },

  fillPolByLinkTitle: (instanceTitle) => {
    cy.do(titleLookUpButton.click());
    SelectInstanceModal.searchByName(instanceTitle);
    SelectInstanceModal.selectInstance(instanceTitle);
  },

  addAcquisitionMethod: (method) => {
    cy.do(acquisitionMethodButton.click());
    cy.do(SelectionOption(method).click());
  },

  addOrderFormat: (format) => {
    cy.wait(2000);
    cy.do(orderFormatSelect.choose(format));
  },

  fillPhysicalUnitPrice: (price) => {
    cy.do(physicalUnitPriceTextField.fillIn(price));
  },

  fillPhysicalUnitQuantity: (quantity) => {
    cy.do(quantityPhysicalTextField.fillIn(quantity));
  },

  addCreateInventory: (inventory) => {
    cy.do(Select('Create inventory*').choose(inventory));
  },

  addMaterialType: (type) => {
    cy.do(Select({ name: 'physical.materialType' }).choose(type));
    // need to wait upload product types
    cy.wait(1000);
  },
  addHolding(location, quantity = quantityPhysical) {
    if (location) {
      cy.do(addLocationButton.click());
      this.selectLocation(location, quantity);
    }
  },
  selectLocation(location, quantity) {
    cy.do([
      holdingSelect.click(),
      SelectionOption(including(location)).click(),
      quantityPhysicalLocationField.fillIn(quantity),
    ]);
  },
  setPhysicalQuantity({ quantity, index = 0, changeQuantity = true } = {}) {
    cy.wait(1500);
    const quantityField = TextField({ name: `locations[${index}].quantityPhysical` });

    if (changeQuantity) {
      cy.do([quantityField.clear(), quantityField.fillIn(quantity)]);
    } else {
      cy.do(quantityField.fillIn(quantity));
    }
    cy.expect(quantityField.has({ value: quantity }));
  },

  setElectronicQuantity(quantity) {
    cy.wait(1500);
    cy.do([quantityElectronicField.clear(), quantityElectronicField.fillIn(quantity)]);
    cy.expect(quantityElectronicField.has({ value: quantity }));
  },
  openCreateHoldingForLocation() {
    cy.do([addLocationButton.click(), createNewLocationButton.click()]);
    return SelectLocationModal;
  },
  savePol: () => {
    save();
    cy.expect(Pane({ id: 'pane-poLineForm' }).absent());
  },

  createPOLineViaUi(instanceTitle, locationName, physicalPrice, physicalQuantity) {
    this.fillPolByLinkTitle(instanceTitle);
    cy.do([orderFormatSelect.choose(ORDER_FORMAT_NAMES.OTHER), acquisitionMethodButton.click()]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(physicalPrice),
      quantityPhysicalTextField.fillIn(physicalQuantity),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      addLocationButton.click(),
    ]);
    cy.wait(4000);
    cy.do(locationLookUpButton.click());
    SelectLocationModal.selectLocation(locationName);
    cy.do([quantityPhysicalLocationField.fillIn(physicalQuantity), saveAndCloseButton.click()]);
  },

  changePhysicalUnitPrice: (unitPrice) => {
    cy.do([physicalUnitPriceTextField.fillIn(unitPrice)]);
  },

  selectRandomInstanceInTitleLookUP: (instanceName, rowNumber = 0) => {
    cy.wait(4000);
    cy.do([
      titleLookupTrigger.click(),
      selectInstanceModal.find(TextField({ name: 'query' })).fillIn(instanceName),
      selectInstanceModal.find(searchButton).click(),
      selectInstanceModal.find(MultiColumnListRow({ index: rowNumber })).click(),
    ]);
    // Need to wait,while entering data loading on page
    cy.wait(2000);
  },

  preparePOLToPackage: (titleName) => {
    cy.wait(4000);
    cy.do([Checkbox({ name: 'isPackage' }).click(), orderLineTitleField.fillIn(titleName)]);
    // Need to wait,while entering data loading on page
    cy.wait(2000);
  },

  submitMoveInChangeTitleModal: () => {
    cy.wait(4000);
    cy.do([
      Modal('Change title').find(Select('How to update Holdings*')).choose('Move'),
      Button('Submit').click(),
    ]);
    // Need to wait,while entering data loading on page
    cy.wait(2000);
    InteractorsTools.checkCalloutMessage('Order instance connection has been successfully updated');
  },

  submitCreateNewInChangeTitleModal: (holdingsButton) => {
    cy.wait(4000);
    cy.do([
      Modal('Change title').find(Select('How to update Holdings*')).choose('Create new'),
      Button('Submit').click(),
      Modal('Delete Holdings').find(Button(holdingsButton)).click(),
    ]);
    // Need to wait,while entering data loading on page
    cy.wait(2000);
    InteractorsTools.checkCalloutMessage('Order instance connection has been successfully updated');
  },

  selectInstanceInSelectInstanceModal: (instanceName, rowNumber = 0) => {
    cy.wait(4000);
    cy.do([
      selectInstanceModal.find(TextField({ name: 'query' })).fillIn(instanceName),
      selectInstanceModal.find(searchButton).click(),
      selectInstanceModal.find(MultiColumnListRow({ index: rowNumber })).click(),
    ]);
    // Need to wait,while entering data loading on page
    cy.wait(2000);
  },

  checkConnectedInstance: () => {
    cy.expect(Link('Connected').exists());
  },

  fillInInvalidDataForPublicationDate: () => {
    cy.do(TextField({ text: 'Publication date' }).fillIn('Invalid date'));
  },

  clickNotConnectionInfoButton: () => {
    cy.do(itemDetailsSection.find(Button({ icon: 'info' })).click());
  },

  verifyRemoveInstanceConnectionModal: (instanceTitle) => {
    cy.expect([
      breakInstanceConnectionModal.has({ header: 'Remove instance connection' }),
      breakInstanceConnectionModal.has({
        message: including(
          'Making this change will remove the link between the POL and selected inventory instance. Are you sure you would like to proceed with making this change and unlink this POL from the inventory instance',
        ),
      }),
      breakInstanceConnectionModal.has({ message: including(instanceTitle) }),
      breakInstanceConnectionCancelButton.has({ disabled: false }),
      breakInstanceConnectionConfirmButton.has({ disabled: false }),
    ]);
  },

  removeInstanceConnectionModal: () => {
    cy.do(breakInstanceConnectionConfirmButton.click());
    cy.wait(4000);
  },

  cancelRemoveInstanceConnectionModal: () => {
    cy.do(breakInstanceConnectionCancelButton.click());
    cy.wait(6000);
  },

  cancelEditingPOL: () => {
    cy.do(Button({ id: 'clickable-close-new-line-dialog-footer' }).click());
    cy.wait(6000);
  },

  confirmCancelingPOLChanges: () => {
    cy.do(
      Modal({ id: 'cancel-editing-confirmation' })
        .find(Button({ id: 'clickable-cancel-editing-confirmation-cancel' }))
        .click(),
    );
    cy.wait(2000);
  },

  selectCurrentEncumbrance: (currentEncumbrance) => {
    cy.do(fundDistributionSection.find(Link(currentEncumbrance)).click());
  },

  openPageCurrentEncumbranceInFund: (fund, linkText) => {
    cy.get('#FundDistribution')
      .contains('div[class^="mclCell-"]', fund)
      .parent()
      .find('a')
      .contains(linkText)
      .invoke('removeAttr', 'target')
      .click();
  },

  openPageCurrentEncumbrance(fundText) {
    cy.get('#FundDistribution')
      .find('a[data-test-text-link="true"]')
      .contains(fundText)
      .invoke('removeAttr', 'target')
      .click();
  },

  checkCurrentEncumbranceIsBlank() {
    cy.get('#FundDistribution [role="gridcell"]')
      .eq(5)
      .then(($cell) => {
        const noValue = $cell.find('[data-test-no-value="true"]').length > 0;
        if (noValue) {
          cy.wrap(noValue).should('be.true');
        } else {
          const text = $cell.text().trim().replace(/\s+/g, ' ');
          expect(text).to.equal('$0.00');
        }
      });
  },

  openPageConnectedInstance: () => {
    cy.get('#itemDetails').find('a').contains('Connected').invoke('removeAttr', 'target').click();
  },

  cancelPOL: () => {
    cy.do([
      orderLineDetailsPane.find(paneHeaderOrderLinesDetailes.find(actionsButton)).click(),
      cancelButton.click(),
      Button('Cancel order line').click(),
    ]);
  },

  changeFundInPOL: (fund) => {
    cy.wait(4000);
    cy.do([fundDistributionSelect.click(), SelectionOption(`${fund.name} (${fund.code})`).click()]);
    cy.wait(2000);
    cy.do([saveAndCloseButton.click()]);
  },

  checkFundInPOL: (fund) => {
    cy.expect(fundDistributionSection.find(Link(`${fund.name}(${fund.code})`)).exists());
  },

  checkCurrencyInPOL: () => {
    cy.get('[id=FundDistribution]').contains('a', '$').should('exist');
  },

  checkDownloadedFile({ fileName, expectedFields, content }) {
    cy.wait(10000);

    const downloadsFolder =
      Cypress.config('downloadsFolder') || Cypress.env('downloadsFolder') || 'cypress/downloads';

    // globby requires forward slashes even on Windows
    const globMask = downloadsFolder.replace(/\\/g, '/') + '/*.csv';

    const handleListRow = (jsonData, row, i) => {
      const fileRowData = jsonData[i];

      Object.entries(row).forEach(([key, value]) => {
        const cellValue = fileRowData[key];
        expect(cellValue).to.equal(value === undefined ? '' : value);
      });
    };

    cy.task('findFiles', globMask, { timeout: 15000 }).then((files) => {
      if (!files || files.length === 0) {
        throw new Error(`No CSV files found in ${downloadsFolder}`);
      }

      const filePath = `${downloadsFolder}/${fileName || path.basename(files.toSorted().at(-1))}`;

      cy.readFile(filePath).then((fileContent) => {
        cy.task('convertCsvToJson', fileContent).then((jsonData) => {
          const headersSet = new Set(Object.keys(jsonData[0]));
          const expectedFieldsSet = new Set(
            expectedFields || [
              ...Object.values(ORDER_EXPORT_CSV_FIELDS),
              ...Object.values(ORDER_LINE_EXPORT_CSV_FIELDS),
            ],
          );

          cy.expect(expectedFieldsSet.difference(headersSet).size).to.equal(0);

          if (content) {
            cy.expect(jsonData.length).to.equal(content.length);
            content.forEach(handleListRow.bind(null, jsonData));
          }
        });
      });
    });
  },

  checkCreateInventory() {
    cy.expect([
      physicalResourceDetailsAccordion
        .find(KeyValue({ value: POL_CREATE_INVENTORY_SETTINGS_VIEW.INSTANCE_HOLDING_ITEM }))
        .exists(),
      eResourcesDetails
        .find(KeyValue({ value: POL_CREATE_INVENTORY_SETTINGS_VIEW.INSTANCE_HOLDING_ITEM }))
        .exists(),
    ]);
  },

  openLinkedInstance({ shouldExpand = true } = {}) {
    if (shouldExpand) {
      cy.do(linkedInstanceAccordion.clickHeader());
    }
    cy.do(linkedInstanceAccordion.find(Link({ href: including('/inventory/view') })).click());
  },

  getAssignedPOLNumber: () =>
    cy.then(() => Accordion('Purchase order line').find(KeyValue('POL number')).value()),

  verifyPOLDetailsIsOpened: () => {
    cy.expect(orderLineDetailsPane.find(paneHeaderOrderLinesDetailes).exists());
  },

  verifyOrderTitle(title) {
    cy.expect(KeyValue('Title').has({ value: title }));
  },

  addNewNote() {
    cy.do([
      Section({ id: 'notes' })
        .find(Button({ id: 'note-create-button' }))
        .click(),
      TextField({ name: 'title' }).fillIn(noteTitle),
      saveAndCloseButton.click(),
    ]);
    cy.wait(4000);
  },

  receiveOrderLineViaActions() {
    cy.do([
      PaneHeader({ id: 'paneHeaderorder-lines-details' }).find(actionsButton).click(),
      Button('Receive').click(),
    ]);
  },

  checkCreatedInventoryInPhysicalRecourceDetails: (value) => {
    cy.expect(
      Accordion('Physical resource details').find(KeyValue('Create inventory')).has({ value }),
    );
  },

  checkCreatedInventoryInElectronicRecourceDetails: (value) => {
    cy.expect(Accordion('E-resources details').find(KeyValue('Create inventory')).has({ value }));
  },

  checkCreatedInventoryInOtherRecourceDetails: (value) => {
    cy.expect(
      Accordion('Other resource details').find(KeyValue('Create inventory')).has({ value }),
    );
  },

  checkPaymentStatusInPOL: (paymentStatus) => {
    cy.expect(KeyValue('Payment status').has({ value: paymentStatus }));
  },

  verifyOrderFieldContent: (orderData) => {
    cy.expect([KeyValue(orderData.name).has({ value: orderData.value })]);
  },
  checkIsOrderCreatedWithDataFromImportedFile: (orderData) => {
    cy.expect([
      KeyValue('Title').has({ value: orderData.title }),
      KeyValue('Publication date').has({ value: orderData.publicationDate }),
      KeyValue('Publisher').has({ value: orderData.publisher }),
      KeyValue('Internal note').has({ value: orderData.internalNote }),
      KeyValue('Acquisition method').has({ value: orderData.acquisitionMethod }),
      KeyValue('Order format').has({ value: orderData.orderFormat }),
      KeyValue('Receipt status').has({ value: orderData.receiptStatus }),
      KeyValue('Payment status').has({ value: orderData.paymentStatus }),
      KeyValue('Source').has({ value: orderData.source }),
      KeyValue('Selector').has({ value: orderData.selector }),
      KeyValue('Receiving workflow').has({ value: orderData.receivingWorkflow }),
      KeyValue('Account number').has({ value: orderData.accountNumber }),
      KeyValue('Physical unit price').has({ value: orderData.physicalUnitPrice }),
      Accordion('Cost details')
        .find(KeyValue('Quantity physical'))
        .has({ value: orderData.quantityPhysical }),
      KeyValue('Currency').has({ value: orderData.currency }),
      KeyValue('Material supplier').has({ value: orderData.materialSupplier }),
      KeyValue('Create inventory').has({ value: orderData.createInventory }),
      KeyValue('Material type').has({ value: orderData.materialType }),
    ]);
    cy.expect(
      MultiColumnList({ id: 'list-item-contributors' })
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .has({ content: orderData.contributor }),
    );
    cy.expect(
      MultiColumnList({ id: 'list-item-contributors' })
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 1 }))
        .has({ content: orderData.contributorType }),
    );
    cy.expect(
      MultiColumnList({ id: 'list-product-ids' })
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .has({ content: orderData.productId }),
    );
    cy.expect(
      MultiColumnList({ id: 'list-product-ids' })
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 2 }))
        .has({ content: orderData.productIDType }),
    );
    cy.expect(
      MultiColumnList({ id: 'list-item-reference-numbers' })
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .has({ content: orderData.vendorReferenceNumber }),
    );
    cy.expect(
      MultiColumnList({ id: 'list-item-reference-numbers' })
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 1 }))
        .has({ content: orderData.vendorReferenceType }),
    );
    cy.expect([
      KeyValue('Name (code)').has({ value: orderData.locationName }),
      Pane({ id: 'order-lines-details' })
        .find(Accordion('Location'))
        .find(KeyValue('Quantity physical'))
        .has({ value: orderData.locationQuantityPhysical }),
    ]);
    cy.expect(
      fundDistributionAccordion
        .find(MultiColumnList())
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .has({ content: orderData.fund }),
    );
    cy.expect(
      fundDistributionAccordion
        .find(MultiColumnList())
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 2 }))
        .has({ content: orderData.value }),
    );
  },

  checkFundAndExpenseClassPopulated(fundInformation) {
    cy.expect(
      fundDistributionAccordion
        .find(MultiColumnList())
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .has({ content: fundInformation.fund }),
    );
    cy.expect(
      fundDistributionAccordion
        .find(MultiColumnList())
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 1 }))
        .has({ content: fundInformation.expenseClass }),
    );
    cy.expect(
      fundDistributionAccordion
        .find(MultiColumnList())
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 2 }))
        .has({ content: fundInformation.value }),
    );
    cy.expect(
      fundDistributionAccordion
        .find(MultiColumnList())
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 3 }))
        .has({ content: fundInformation.amount }),
    );
  },

  checkErrorToastMessage: (message) => {
    cy.wait(4000);
    InteractorsTools.checkOneOfCalloutsContainsErrorMessage(message);
  },

  checkLocationRestrictedErrorMessage: () => {
    InteractorsTools.checkCalloutErrorMessage(
      'Location-restricted fund applied to invalid location',
    );
  },

  checkPhysicalQuantityInLocation: (quantity) => {
    const arrayOfQuantityRows = [];
    cy.get('#location')
      .find('[class*="col-"]:nth-child(2)')
      .each(($row) => {
        cy.get('[class*="kvValue-"]', { withinSubject: $row })
          // extract its text content
          .invoke('text')
          .then((cellValue) => {
            arrayOfQuantityRows.push(cellValue);
          });
      })
      .then(() => {
        expect(quantity).to.equal(arrayOfQuantityRows.length);
      });
  },
  checkElectronicQuantityInLocation: (quantity) => {
    const arrayOfQuantityRows = [];
    cy.get('#location')
      .find('[class*="col-"]:nth-child(3)')
      .each(($row) => {
        cy.get('[class*="kvValue-"]', { withinSubject: $row })
          // extract its text content
          .invoke('text')
          .then((cellValue) => {
            arrayOfQuantityRows.push(cellValue);
          });
      })
      .then(() => {
        expect(quantity).to.equal(arrayOfQuantityRows.length);
      });
  },
  getOrderLineViaApi(searchParams) {
    return cy
      .okapiRequest({
        path: 'orders/order-lines',
        searchParams,
      })
      .then(({ body }) => body.poLines);
  },
  getOrderLineByIdViaApi(orderLineId) {
    return cy
      .okapiRequest({
        path: `orders/order-lines/${orderLineId}`,
      })
      .then(({ body }) => body);
  },
  createOrderLineViaApi(orderLine) {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'orders/order-lines',
        body: orderLine,
      })
      .then(({ body }) => body);
  },
  updateOrderLineViaApi(orderLine) {
    return cy.okapiRequest({
      method: 'PUT',
      path: `orders/order-lines/${orderLine.id}`,
      body: orderLine,
    });
  },
  deleteOrderLineViaApi(orderLineId, failOnStatusCode) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `orders/order-lines/${orderLineId}`,
      failOnStatusCode,
    });
  },
  verifyPOlineListIncludesLink: (POlinenumber) => {
    cy.expect(searchResultsPane.find(Link(POlinenumber)).exists());
  },

  verifyNoResultsMessage() {
    cy.expect(HTML('Choose a filter or enter a search query to show results.').exists());
  },

  verifyOrderTitlePOL(title) {
    cy.expect(
      orderLineDetailsPane.find(paneHeaderOrderLinesDetailes).has({ text: including(title) }),
    );
  },

  selectStatusInSearchOrderLine: (orderStatus) => {
    cy.do(Accordion({ id: 'receiptStatus' }).clickHeader());
    switch (orderStatus) {
      case 'Awaiting receipt':
        cy.do(
          Checkbox({ id: 'clickable-filter-receiptStatus-awaiting-receipt' }).checkIfNotSelected(),
        );
        break;
      case 'Cancelled':
        cy.do(Checkbox({ id: 'clickable-filter-receiptStatus-cancelled' }).checkIfNotSelected());
        break;
      case 'Fully received':
        cy.do(
          Checkbox({ id: 'clickable-filter-receiptStatus-fully-received' }).checkIfNotSelected(),
        );
        break;
      case 'Ongoing':
        cy.do(Checkbox({ id: 'clickable-filter-receiptStatus-ongoing' }).checkIfNotSelected());
        break;
      case 'Partially received':
        cy.do(
          Checkbox({
            id: 'clickable-filter-receiptStatus-partially-received',
          }).checkIfNotSelected(),
        );
        break;
      case 'Pending':
        cy.do(Checkbox({ id: 'clickable-filter-receiptStatus-pending' }).checkIfNotSelected());
        break;
      case 'Receipt not required':
        cy.do(
          Checkbox({
            id: 'clickable-filter-receiptStatus-receipt-not-required',
          }).checkIfNotSelected(),
        );
        break;
      default:
        cy.log('No such status like ' + orderStatus + '. Please use Closed, Open or Pending');
    }
  },

  claimingActiveAndSetInterval(interval) {
    cy.do([
      Checkbox({ name: 'claimingActive' }).click(),
      TextField({ name: 'claimingInterval' }).fillIn(interval),
    ]);
  },

  claimingActive() {
    cy.do(Checkbox({ name: 'claimingActive' }).click());
  },

  checkClaimingIntervalInPOL(claimingInterval) {
    cy.expect([
      poLineInfoSection.find(KeyValue('Claiming interval')).has({ value: claimingInterval }),
    ]);
  },

  verifyProductIdentifier: ({ productId, qualifier, productIdType }, rowIndex = 0) => {
    const productIdRow = MultiColumnList({ id: 'list-product-ids' }).find(
      MultiColumnListRow({ index: rowIndex }),
    );

    if (productId !== undefined) {
      cy.expect(
        productIdRow
          .find(MultiColumnListCell({ column: 'Product ID' }))
          .has({ content: productId }),
      );
    }
    if (qualifier !== undefined) {
      cy.expect(
        productIdRow.find(MultiColumnListCell({ column: 'Qualifier' })).has({ content: qualifier }),
      );
    }
    if (productIdType !== undefined) {
      cy.expect(
        productIdRow
          .find(MultiColumnListCell({ column: 'Product ID type' }))
          .has({ content: productIdType }),
      );
    }
  },

  verifyProductIdentifierAbsent() {
    cy.expect([
      MultiColumnList({ id: 'list-product-ids' }).absent(),
      itemDetailsSection.find(HTML('The list contains no items')).exists(),
    ]);
  },

  verifyTextAbsentInItemDetails(text) {
    cy.expect(itemDetailsSection.find(HTML(including(text))).absent());
  },

  openDonorInformationSection() {
    cy.do(Button({ id: 'accordion-toggle-button-donorsInformation' }).click());
    cy.wait(2000);
  },

  checkAddDonorButtomisActive() {
    cy.expect([
      donorsInformationSection
        .find(Button({ id: 'donorOrganizationIds-plugin' }))
        .is({ disabled: false }),
    ]);
  },

  addDonor(donorName) {
    cy.do([
      Button({ id: 'donorOrganizationIds-plugin' }).click(),
      addDonorsModal.find(TextField({ id: 'input-record-search' })).fillIn(donorName),
      addDonorsModal.find(searchButton).click(),
    ]);
    cy.wait(3000);
    cy.do([
      addDonorsModal.find(Checkbox({ ariaLabel: 'Select all' })).click(),
      addDonorsModal.find(Button('Save')).click(),
    ]);
  },

  addDonorAndCancel(donorName) {
    cy.do([
      Button({ id: 'donorOrganizationIds-plugin' }).click(),
      addDonorsModal.find(TextField({ id: 'input-record-search' })).fillIn(donorName),
      addDonorsModal.find(searchButton).click(),
      addDonorsModal.find(Checkbox({ ariaLabel: 'Select all' })).click(),
      addDonorsModal.find(Button('Close')).click(),
    ]);
  },

  deleteDonor(donorName) {
    cy.get('#donorOrganizationIds')
      .find('[data-row-index]')
      .contains(donorName)
      .closest('[data-row-index]')
      .within(() => cy.get('button[aria-label="Unassign"]').click());
  },

  checkEmptyDonorList() {
    cy.get('#donorsInformation').contains('The list contains no items');
  },

  clickTitleLookUp() {
    cy.do(titleLookUpButton.click());
    SelectInstanceModal.waitLoading();
  },

  POLWithDifferntCurrency(
    fund,
    unitPrice,
    quantity,
    value,
    location,
    currency,
    currencyLogo,
    exchangeRate,
  ) {
    cy.do([
      orderFormatSelect.choose(ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE),
      acquisitionMethodButton.click(),
    ]);
    cy.wait(2000);
    cy.do([
      SelectionOption(ACQUISITION_METHOD_NAMES.DEPOSITORY).click(),
      receivingWorkflowSelect.choose(
        RECEIVING_WORKFLOW_NAMES.SYNCHRONIZED_ORDER_AND_RECEIPT_QUANTITY,
      ),
      physicalUnitPriceTextField.fillIn(unitPrice),
      quantityPhysicalTextField.fillIn(quantity),
      materialTypeSelect.choose(MATERIAL_TYPE_NAMES.BOOK),
      currencyButton.click(),
      SelectionOption(currency).click(),
      Checkbox({ id: 'use-set-exchange-rate' }).click(),
      TextField({ name: 'cost.exchangeRate' }).fillIn(exchangeRate),
      addFundDistributionButton.click(),
      fundDistributionSelect.click(),
      SelectionOption(`${fund.name} (${fund.code})`).click(),
      Section({ id: 'fundDistributionAccordion' }).find(Button(currencyLogo)).click(),
      fundDistributionField.fillIn(value),
      addLocationButton.click(),
      createNewLocationButton.click(),
    ]);
    SelectLocationModal.selectLocation(location);
    cy.do([quantityPhysicalLocationField.fillIn(quantity), saveAndCloseButton.click()]);
    cy.wait(4000);
    submitOrderLine();
  },

  openLocationLookUp() {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.LOCATION);
    cy.expect(
      filtersPane
        .find(Section({ label: ORDER_LINE_FILTER_LABELS.LOCATION }))
        .find(MultiSelect())
        .has({ disabled: true }),
    );
    cy.do(locationLookUpButton.click());
    SelectLocationModal.waitLoading();
  },

  selectLocationInFilters(locationName, options = {}) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.LOCATION);
    cy.do(locationLookUpButton.click());
    SelectLocationModal.waitLoading();
    SelectLocationModal.selectLocation(locationName, { multiselect: true, ...options });
  },

  selectMultipleLocationsInFilters(locationNames) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.LOCATION);
    cy.do(locationLookUpButton.click());
    SelectLocationModal.waitLoading();
    SelectLocationModal.selectMultipleLocations(locationNames);
  },

  selectOrders: () => {
    cy.do(Section({ id: 'order-lines-filters-pane' }).find(Button('Orders')).click());
  },

  checkBinderyActiveStatus(status) {
    cy.get('label:contains("Bindery active")').within(() => {
      cy.get('input[type="checkbox"]').should('have.prop', 'checked', status);
    });
  },

  checkDonorInformation(donors, { visible = true, exactCount = false, editable = false } = {}) {
    if (!visible) {
      cy.expect(donorsInformationSection.absent());
      return;
    }

    donors.forEach((donor) => {
      cy.expect(
        donorsInformationSection
          .find(MultiColumnListCell({ column: 'Name', content: donor }))
          .exists(),
      );
    });

    if (exactCount) {
      cy.expect(donorsInformationSection.find(MultiColumnList()).has({ rowCount: donors.length }));
    }

    // Edit mode: each row has "Name" (not a link), "Code" and a "Delete" (Unassign) icon
    if (editable) {
      donors.forEach((donor, index) => {
        cy.expect([
          donorsInformationSection
            .find(MultiColumnListCell({ column: 'Name', content: donor }))
            .has({ clickable: false }),
          donorsInformationSection
            .find(MultiColumnListCell({ row: index, column: 'Code' }))
            .exists(),
          donorsInformationSection
            .find(MultiColumnListRow({ index }))
            .find(Button({ ariaLabel: 'Unassign' }))
            .exists(),
        ]);
      });
    }
  },

  checkDonorIsAbsent(donor) {
    cy.expect(donorsInformationSection.find(MultiColumnListCell({ content: donor })).absent());
  },

  checkDonorNameIsLink(donorName) {
    cy.expect(donorsInformationSection.find(Link(donorName)).exists());
  },

  clickDonorNameLink(donorName) {
    cy.do(donorsInformationSection.find(Link(donorName)).click());
  },

  changeExpenseClassInPOLWithoutSave(indexOfPreviousExpenseClass, expenseClass) {
    cy.do([
      Button({ id: `fundDistribution[${indexOfPreviousExpenseClass}].expenseClassId` }).click(),
      SelectionOption(`${expenseClass.name}`).click(),
    ]);
    cy.wait(2000);
  },

  setExchangeRate(exchangeRate, { clickCheckbox = true } = {}) {
    if (clickCheckbox) cy.do(Checkbox({ id: 'use-set-exchange-rate' }).click());
    cy.get('[name="cost.exchangeRate"]').type('{selectall}{backspace}', { delay: 50 });
    cy.get('[name="cost.exchangeRate"]').type(exchangeRate, { delay: 100 });
    cy.get('[name="cost.exchangeRate"]').blur();
  },

  selectCurrency(currency) {
    cy.do([currencyButton.click(), SelectionOption(currency).click()]);
  },

  addPackageTitleViaApi({ title, poLineId, instanceId }) {
    return cy.okapiRequest({
      method: 'POST',
      path: 'orders/titles',
      body: {
        title,
        poLineId,
        instanceId,
      },
    });
  },
  fillCostDetailsForElectronicOrderType(electronicPrice, quantity) {
    cy.do([
      electronicUnitPriceTextField.fillIn(electronicPrice),
      quantityElectronicTextField.fillIn(quantity),
    ]);
  },

  verifyFieldWarningMessage() {
    cy.expect(
      quantityPhysicalLocationField
        .find(
          HTML(
            'Locations physical quantity should be empty or match with PO line physical quantity',
          ),
        )
        .exists(),
    );
    cy.expect(Pane({ id: 'pane-poLineForm' }).exists());
  },

  fillCostDetailsForPhysicalOrderType(physicalPrice, quantity) {
    cy.do([
      physicalUnitPriceTextField.fillIn(physicalPrice),
      quantityPhysicalTextField.fillIn(quantity),
    ]);
  },

  sortOrderLinesBy(columnName) {
    MultiColumnListHelper.sortListBy(searchResultsPane.find(orderLineList), columnName);
  },

  assertResetAllButtonState({ disabled }) {
    FiltersPaneHelper.assertResetAllButtonState(filtersPane, { disabled });
  },

  expandFilterAccordion(filterLabel) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, filterLabel);
  },

  assertFilterAccordions(labels = []) {
    FiltersPaneHelper.assertFilterAccordions(filtersPane, labels);
  },

  clearSearchField() {
    cy.get('#order-lines-filters-pane-content').find('#input-record-search').clear();
  },

  clearAllFilters(filterLabel) {
    FiltersPaneHelper.clearAllFilters(filtersPane, filterLabel);
    this.assertResetAllButtonState({ disabled: true });
  },

  clearFilter(filterLabel) {
    FiltersPaneHelper.clearFilter(filtersPane, filterLabel);
    FiltersPaneHelper.waitForSearchCompleted(filtersPane);
  },

  filterByDateRange(filterLabel, { from, to }) {
    FiltersPaneHelper.filterByDateRange(filtersPane, filterLabel, { from, to });
  },

  filterByCheckboxOptions(filterLabel, options = []) {
    FiltersPaneHelper.filterByCheckboxes(filtersPane, filterLabel, options);
  },

  filterByMultiSelectOptions(filterLabel, options = []) {
    FiltersPaneHelper.filterByMultiSelectOptions(filtersPane, filterLabel, options);
    FiltersPaneHelper.waitForSearchCompleted(filtersPane);
  },

  filterByRush(options) {
    this.filterByCheckboxOptions(ORDER_LINE_FILTER_LABELS.RUSH, options);
  },

  filterByCreatedBy(userName) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.CREATED_BY);
    cy.do(findUserButton.click());
    SelectUser.selectUser(userName);
  },

  filterByUpdatedBy(userName) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.UPDATED_BY);
    cy.do(findUpdatedByUserButton.click());
    SelectUser.selectUser(userName);
  },

  filterByFundCodes(codes = []) {
    this.filterByMultiSelectOptions(ORDER_LINE_FILTER_LABELS.FUND_CODE, codes);
  },

  filterByTags(tags = []) {
    this.filterByMultiSelectOptions(ORDER_LINE_FILTER_LABELS.TAGS, tags);
  },

  removeMultiSelectChips(filterLabel, values = []) {
    FiltersPaneHelper.removeMultiSelectChips(filtersPane, filterLabel, values);
  },

  verifyDonorFilterAccordionExpanded(expanded = true) {
    cy.expect(donorFilterAccordion.has({ open: expanded }));
  },

  expandDonorFilter() {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.DONOR);
    this.verifyDonorFilterAccordionExpanded();
  },

  verifyDonorFilterValues(values = []) {
    this.assertMultiSelectFilterValues(ORDER_LINE_FILTER_LABELS.DONOR, values, {
      expandAccordion: false,
    });
    cy.expect(donorLookUpTrigger.exists());
  },

  clickDonorLookUp() {
    cy.do(donorLookUpTrigger.click());
  },

  filterByDonors(names = []) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.DONOR);
    cy.expect(donorLookUpTrigger.exists());
    cy.do(donorLookUpTrigger.click());
    SelectDonorModal.waitLoading();
    SelectDonorModal.assertDonorsListIncludes(names);
    SelectDonorModal.selectDonors(names);
    SelectDonorModal.submitSelectedDonors();
    SelectDonorModal.assertModalClosed();
  },

  filterByVendor(vendor) {
    FiltersPaneHelper.expandFilterAccordion(filtersPane, ORDER_LINE_FILTER_LABELS.VENDOR);
    cy.expect(organizationLookupTrigger.exists());
    cy.do(organizationLookupTrigger.click());
    SelectOrganizationModal.verifyModalView();
    SelectOrganizationModal.findOrganization(vendor);
  },

  filterByOrderFormats(formatLabels = []) {
    this.filterByCheckboxOptions(ORDER_LINE_FILTER_LABELS.ORDER_FORMAT, formatLabels);
  },

  filterBySubscriptionFrom({ from, to }) {
    this.filterByDateRange(ORDER_LINE_FILTER_LABELS.SUBSCRIPTION_FROM, { from, to });
  },

  verifyLinkedPackagePolFilterAccordionExpanded(expanded = true) {
    cy.expect(linkedPackagePolFilterAccordion.has({ open: expanded }));
  },

  expandLinkedPackagePolFilter() {
    FiltersPaneHelper.expandFilterAccordion(
      filtersPane,
      ORDER_LINE_FILTER_LABELS.LINKED_PACKAGE_POL,
    );
    this.verifyLinkedPackagePolFilterAccordionExpanded();
  },

  verifyLinkedPackagePolFilterValue(value = '') {
    cy.expect([
      linkedPackagePolTextField.has({ value, disabled: true }),
      linkedPackagePolLookUpTrigger.exists(),
    ]);
  },

  clickLinkedPackagePolLookUp() {
    cy.do(linkedPackagePolLookUpTrigger.click());
  },

  verifyNoResultsFoundMessage() {
    cy.expect(searchResultsPane.find(HTML(including(RESULTS_PANE_NOT_FOUND_MESSAGE))).exists());
  },

  verifySearchCriteriaMessage() {
    cy.expect(
      searchResultsPane
        .find(PaneHeader({ subtitle: including('Enter search criteria to start search') }))
        .exists(),
    );
  },

  assertNoFiltersApplied() {
    cy.expect(searchResultsPane.find(HTML(including(RESULTS_PANE_CHOOSE_FILTER_MESSAGE))).exists());
  },

  assertResultsCount(expectedCount) {
    cy.expect(
      searchResultsPane
        .find(
          PaneHeader({
            subtitle: `${expectedCount} record${expectedCount === 1 ? '' : 's'} found`,
          }),
        )
        .exists(),
    );
  },

  assertOrderLinesResults(rowsConfig) {
    cy.expect(searchResultsPane.exists());
    MultiColumnListHelper.assertRowsCellsContent(searchResultsPane, rowsConfig);
    this.assertResultsCount(rowsConfig.length);
  },

  assertResultsPage({ rowsCount, pagingText, isPreviousDisabled, isNextDisabled }) {
    MultiColumnListHelper.assertRowCount(orderLineList, rowsCount);
    cy.get('#order-lines-results-pane [class*="prevNextPaginationContainer"] > div').should(
      ($text) => {
        expect($text.text().replace(/\s/g, ' ')).to.equal(pagingText);
      },
    );
    cy.expect([
      searchResultsPane
        .find(Button(COMMON_BUTTON_LABELS.PREVIOUS))
        .has({ disabled: isPreviousDisabled }),
      searchResultsPane.find(Button(COMMON_BUTTON_LABELS.NEXT)).has({ disabled: isNextDisabled }),
    ]);
  },

  clickNextPage() {
    cy.do(searchResultsPane.find(Button(COMMON_BUTTON_LABELS.NEXT)).click());
    MultiColumnListHelper.waitLoadingComplete(orderLineList);
  },

  clickPreviousPage() {
    cy.do(searchResultsPane.find(Button(COMMON_BUTTON_LABELS.PREVIOUS)).click());
    MultiColumnListHelper.waitLoadingComplete(orderLineList);
  },

  assertTitlesInResults(titles = []) {
    titles.forEach((title) => {
      cy.expect(searchResultsPane.find(MultiColumnListCell({ content: title })).exists());
    });
    this.assertResultsCount(titles.length);
  },

  verifyTitlesAbsentInResults(titles = []) {
    titles.forEach((title) => {
      cy.expect(searchResultsPane.find(MultiColumnListCell({ content: title })).absent());
    });
  },

  assertResultsActionIsDisabled(actionButtonName, expectedDisabledState = true) {
    const actionsBtn = searchResultsPane.find(actionsButton);

    cy.do(actionsBtn.click());
    cy.do(Button(actionButtonName).has({ disabled: expectedDisabledState }));
    cy.do(actionsBtn.click());
  },

  assertMultiSelectFilterValues:
    FiltersPaneHelper.buildMultiSelectFilterValuesAssertion(filtersPane),
  assertMultiSelectFilterOptions:
    FiltersPaneHelper.buildMultiSelectFilterOptionsValuesAssertion(filtersPane),

  assertCheckboxFilterValues: FiltersPaneHelper.buildCheckboxFilterValuesAssertion(filtersPane),

  assertFundCodeFilterValues(expectedValues, options = {}) {
    this.assertMultiSelectFilterValues(ORDER_LINE_FILTER_LABELS.FUND_CODE, expectedValues, options);
  },

  assertFundCodeFilterOptions(expectedOptions, options = {}) {
    this.assertMultiSelectFilterOptions(
      ORDER_LINE_FILTER_LABELS.FUND_CODE,
      expectedOptions,
      options,
    );
  },
};
