import { HTML, including } from '@interactors/html';
import {
  Accordion,
  Button,
  Callout,
  calloutTypes,
  Checkbox,
  KeyValue,
  Link,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  MultiSelect,
  MultiSelectOption,
  Pane,
  PaneContent,
  PaneHeader,
  SearchField,
  Section,
  Select,
  SelectionOption,
  Spinner,
  TextField,
  Tooltip,
  matching,
  SelectionList,
} from '../../../../interactors';
import {
  COMMON_BUTTON_LABELS,
  DEFAULT_WAIT_TIME,
  ORDER_AND_ORDER_LINE_BUTTONS,
  ORDER_FILTER_LABELS,
  ORDER_SYSTEM_CLOSING_REASONS,
  RESULTS_PANE_CHOOSE_FILTER_MESSAGE,
  RESULTS_PANE_NOT_FOUND_MESSAGE,
} from '../../constants';
import AcqVersionHistory from '../acqVersionHistory';
import FiltersPaneHelper from '../filtersPane';
import { getLongDelay } from '../../utils/cypressTools';
import DateTools from '../../utils/dateTools';
import FileManager from '../../utils/fileManager';
import InteractorsTools from '../../utils/interactorsTools';
import SearchHelper from '../finance/financeHelper';
import MultiColumnListHelper from '../multiColumnList';
import SelectUser from '../invoices/modal/selectUser';
import CloseConfirmationModal from './modals/closeConfirmationModal';
import DuplicateConfirmationModal from './modals/duplicateConfirmationModal';
import ExportSettingsModal from './modals/exportSettingsModal';
import UnopenConfirmationModal from './modals/unopenConfirmationModal';
import OrderDetails from './orderDetails';
import OrderEditForm from './orderEditForm';
import OrderLines from './orderLines';
import OrderStates from './orderStates';
import orderLineEditForm from './orderLineEditForm';

const numberOfSearchResultsHeader = '//*[@id="paneHeaderorders-results-pane-subtitle"]/span';
const actionsButton = Button('Actions');
const ordersResults = PaneContent({ id: 'orders-results-pane-content' });
const ordersList = MultiColumnList({ id: 'orders-list' });
const orderLineList = MultiColumnList({ id: 'order-line-list' });
const orderDetailsPane = Pane({ id: 'order-details' });
const newButton = Button('New');
const saveAndClose = Button('Save & close');
const searchField = SearchField({ id: 'input-record-search' });
const orderTypeSelect = Select('Order type*');
const searchButton = Button('Search');
const admin = Cypress.env('diku_login');
const buttonLocationFilter = Button({ id: 'accordion-toggle-button-pol-location-filter' });
const buttonFundCodeFilter = Button({ id: 'accordion-toggle-button-fundCode' });
const buttonOrderFormatFilter = Button({ id: 'accordion-toggle-button-orderFormat' });
const buttonFVendorFilter = Button({ id: 'accordion-toggle-button-purchaseOrder.vendor' });
const buttonRushFilter = Button({ id: 'accordion-toggle-button-rush' });
const buttonSubscriptionFromFilter = Button({ id: 'accordion-toggle-button-subscriptionFrom' });
const ordersFiltersPane = Pane({ id: 'orders-filters-pane' });
const ordersResultsPane = Pane({ id: 'orders-results-pane' });
const createdByFilterSection = ordersFiltersPane.find(Accordion(ORDER_FILTER_LABELS.CREATED_BY));
const findUserButton = createdByFilterSection.find(
  Button({ id: 'metadata.createdByUserId-button' }),
);
const updatedByFilterSection = ordersFiltersPane.find(Accordion(ORDER_FILTER_LABELS.UPDATED_BY));
const findUpdatedByUserButton = updatedByFilterSection.find(
  Button({ id: 'metadata.updatedByUserId-button' }),
);
const buttonAcquisitionMethodFilter = Button({ id: 'accordion-toggle-button-acquisitionMethod' });
const purchaseOrderSection = Section({ id: 'purchaseOrder' });
const purchaseOrderLineLimitReachedModal = Modal({ id: 'data-test-lines-limit-modal' });
const resetButton = Button('Reset all');
const submitButton = Button('Submit');
const orderLinesPane = PaneContent({ id: 'order-lines-filters-pane-content' });
const ordersPane = PaneContent({ id: 'orders-filters-pane-content' });
const expandActionsDropdown = () => {
  cy.do(
    orderDetailsPane
      .find(PaneHeader({ id: 'paneHeaderorder-details' }).find(actionsButton))
      .click(),
  );
};
const selectOrganizationModal = Modal('Select Organization');
const selectLocationsModal = Modal('Select locations');

const recordsFoundText = (count) => `${count} record${count === 1 ? '' : 's'} found`;

export default {
  searchByParameter(parameter, value) {
    cy.wait(4000);
    cy.do(searchField.selectIndex(parameter));
    cy.wait(1000);
    cy.do(searchField.fillIn(value));
    cy.wait(1000);
    cy.do(Button('Search').click());
  },
  clearSearchField() {
    cy.get('#orders-filters-pane-content').find('#input-record-search').clear();
  },
  waitLoading(ms = DEFAULT_WAIT_TIME) {
    cy.wait(ms);
    cy.expect([ordersFiltersPane.exists(), ordersResultsPane.exists()]);
  },

  verifyOrdersResultsPaneContentExists(ms = DEFAULT_WAIT_TIME) {
    cy.expect(ordersResults.exists());
    cy.wait(ms);
  },

  waitSettingsPageLoading() {
    cy.expect([
      Pane({ id: 'settings-nav-pane' }).exists(),
      Pane({ id: 'app-settings-nav-pane' }).exists(),
    ]);
  },

  createOrderViaApi(order) {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'orders/composite-orders',
        body: order,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body);
  },
  createOrderWithOrderLineViaApi(order, orderLine) {
    this.createOrderViaApi(order).then((response) => {
      cy.wrap(response).as('order');

      if (!orderLine.acquisitionMethod) {
        cy.getAcquisitionMethodsApi({ query: 'value="Other"' }).then(({ body }) => {
          orderLine.acquisitionMethod = body.acquisitionMethods[0].id;
          orderLine.purchaseOrderId = order.id;
          OrderLines.createOrderLineViaApi(orderLine).then((r) => {
            cy.wrap(r).as('orderLine');
          });
        });
      } else {
        orderLine.purchaseOrderId = order.id;
        OrderLines.createOrderLineViaApi(orderLine).then((r) => {
          cy.wrap(r).as('orderLine');
        });
      }
    });
    return cy.get('@order');
  },

  updateOrderViaApi(order, deleteHoldings = false, failOnStatusCode = true) {
    cy.wait(2000);
    return cy.okapiRequest({
      method: 'PUT',
      path: `orders/composite-orders/${order.id}`,
      body: order,
      searchParams: deleteHoldings ? { deleteHoldings: true } : {},
      isDefaultSearchParamsRequired: false,
      failOnStatusCode,
    });
  },

  openOrder() {
    cy.wait(4000);
    expandActionsDropdown();
    cy.do([Button('Open').click(), submitButton.click()]);
    // Need to wait,while order's data will be loaded
    cy.wait(4000);
  },

  checkModalDifferentAccountNumbers(uniqueAccountCount) {
    const modal = Modal('Different account numbers');
    cy.expect(modal.exists());
    cy.expect(
      modal.has({
        message: including(
          `This order includes ${uniqueAccountCount} unique account numbers for export. You can not open an order with more than one POL set to export if the POLs have different account numbers. Please edit the account number information of these POLs or move POLs with different account numbers to different orders before opening.`,
        ),
      }),
    );
    cy.do(modal.find(Button('Close')).click());
    cy.expect(modal.absent());
  },

  editOrder() {
    expandActionsDropdown();
    cy.do(Button('Edit').click());
  },

  approveOrder() {
    cy.do([Checkbox('Approved').click(), saveAndClose.click()]);
  },

  approveOrderbyActions() {
    cy.wait(4000);
    expandActionsDropdown();
    cy.do(Button('Approve').click());
    cy.wait(4000);
  },

  editOrderNumber: (poNumber) => {
    cy.do([TextField({ name: 'poNumber' }).fillIn(poNumber), saveAndClose.click()]);
  },

  duplicateOrder({ verifyModal = false } = {}) {
    expandActionsDropdown();
    cy.do(Button('Duplicate').click());

    if (verifyModal) {
      DuplicateConfirmationModal.verifyModalView();
    }

    DuplicateConfirmationModal.confirm();
  },

  assignOrderToAdmin: (rowNumber = 0) => {
    cy.do([
      Button({ id: 'clickable-plugin-find-user' }).click(),
      TextField({ name: 'query' }).fillIn(admin),
      searchButton.click(),
      MultiColumnListRow({ index: rowNumber }).click(),
    ]);
  },

  saveEditingOrder: () => {
    cy.do(saveAndClose.click());
  },

  selectOngoingOrderType: () => {
    cy.do(Select({ name: 'orderType' }).choose('Ongoing'));
  },

  fillOngoingInformation: (newDate) => {
    cy.do([
      Checkbox({ name: 'ongoing.isSubscription' }).click(),
      TextField({ name: 'ongoing.interval' }).fillIn('1'),
      TextField({ name: 'ongoing.renewalDate' }).fillIn(newDate),
    ]);
  },

  closeOrder: (reason, isSuccess = true, note) => {
    expandActionsDropdown();
    cy.do([Button('Close order').click(), Select('Reason').choose(reason)]);

    if (note) {
      CloseConfirmationModal.fillNotes(note);
    }

    cy.do(submitButton.click());
    if (isSuccess) {
      InteractorsTools.checkCalloutMessage('Order was closed');
    }
  },

  reOpenOrder: (orderNumber) => {
    expandActionsDropdown();
    cy.do(Button('Reopen').click());
    InteractorsTools.checkCalloutMessage(
      `The Purchase order - ${orderNumber} has been successfully reopened`,
    );
  },

  cancelOrder: () => {
    expandActionsDropdown();
    cy.do([Button('Cancel').click(), submitButton.click()]);
    InteractorsTools.checkCalloutMessage('Order was closed');
  },

  editOrderToManual: (orderNumber) => {
    expandActionsDropdown();
    cy.do([Button('Edit').click(), Checkbox({ name: 'manualPo' }).click(), saveAndClose.click()]);
    InteractorsTools.checkCalloutMessage(
      `The Purchase order - ${orderNumber} has been successfully saved`,
    );
  },

  unOpenOrder({ orderNumber, checkinItems = false, confirm = true } = {}) {
    expandActionsDropdown();
    cy.do(Button('Unopen').click());

    if (orderNumber) {
      UnopenConfirmationModal.verifyModalView({ orderNumber, checkinItems });
    }

    if (confirm) {
      UnopenConfirmationModal.confirm();
    }
  },

  unOpenOrderAndDeleteItems() {
    expandActionsDropdown();
    cy.do([
      Button('Unopen').click(),
      cy.wait(4000),
      Modal({ id: 'order-unopen-confirmation' })
        .find(Button({ id: 'clickable-order-unopen-confirmation-confirm-keep-holdings' }))
        .click(),
    ]);
  },

  selectInvoiceInRelatedInvoicesList: (invoiceNumber) => {
    cy.get(`div[class*=mclCell-]:contains("${invoiceNumber}")`)
      .siblings('div[class*=mclCell-]')
      .eq(0)
      .find('a')
      .click();
  },

  receiveOrderViaActions: () => {
    expandActionsDropdown();
    cy.do([Button('Receive').click(), PaneHeader('Receiving').is({ visible: true })]);
  },

  clickCreateNewOrder() {
    cy.do([actionsButton.click(), newButton.click()]);
    OrderEditForm.waitLoading();

    return OrderEditForm;
  },

  createOrder(order, isApproved = false, isManual = false) {
    cy.do([actionsButton.click(), newButton.click()]);
    this.selectVendorOnUi(order.vendor);
    cy.intercept('POST', '/orders/composite-orders**').as('newOrderID');
    cy.do(orderTypeSelect.choose(order.orderType));
    if (isApproved) cy.do(Checkbox({ name: 'approved' }).click());
    if (isManual) cy.do(Checkbox({ name: 'manualPo' }).click());
    cy.do(saveAndClose.click());
    return cy.wait('@newOrderID', getLongDelay()).then(({ response }) => {
      return response.body.id;
    });
  },

  createOrderWithPONumber(poNumber, order, isManual = false) {
    cy.do([
      actionsButton.click(),
      newButton.click(),
      TextField({ name: 'poNumber' }).fillIn(poNumber),
    ]);
    this.selectVendorOnUi(order.vendor);
    cy.intercept('POST', '/orders/composite-orders**').as('newOrderID');
    cy.do(orderTypeSelect.choose(order.orderType));
    if (isManual) cy.do(Checkbox({ name: 'manualPo' }).click());
    cy.do(saveAndClose.click());
    return cy.wait('@newOrderID', getLongDelay()).then(({ response }) => {
      return response.body.id;
    });
  },

  createOrderWithPreffixSuffix(poPreffix, poSuffix, order, isManual = false) {
    cy.do([actionsButton.click(), newButton.click()]);
    cy.wait(3000);
    cy.do([
      Select({ name: 'poNumberPrefix' }).choose(poPreffix),
      Select({ name: 'poNumberSuffix' }).choose(poSuffix),
    ]);
    this.selectVendorOnUi(order.vendor);
    cy.intercept('POST', '/orders/composite-orders**').as('newOrderID');
    cy.do(orderTypeSelect.choose(order.orderType));
    if (isManual) cy.do(Checkbox({ name: 'manualPo' }).click());
    cy.do(saveAndClose.click());
    return cy.wait('@newOrderID', getLongDelay()).then(({ response }) => {
      return response.body;
    });
  },

  createOrderByTemplate(templateName) {
    cy.do([actionsButton.click(), newButton.click(), Button({ id: 'order-template' }).click()]);
    cy.wait(6000);
    cy.do([
      SelectionList().filter(templateName),
      SelectionOption(templateName).click(),
      saveAndClose.click(),
    ]);
  },

  // Creates an order from a template via the UI and returns the created order body
  // (used to register cleanup for UI-created orders per the "no direct API delete" rule).
  createOrderByTemplateAndCapture(templateName) {
    cy.intercept('POST', '/orders/composite-orders**').as('newOrderByTemplate');

    this.createOrderByTemplate(templateName);

    return cy.wait('@newOrderByTemplate', getLongDelay()).then(({ response }) => {
      InteractorsTools.checkCalloutMessage(
        matching(new RegExp(OrderStates.orderSavedSuccessfully)),
      );
      return cy.then(() => response.body);
    });
  },

  createOrderForRollover(order, isApproved = false) {
    cy.do([actionsButton.click(), newButton.click()]);
    this.selectVendorOnUi(order.vendor);
    cy.intercept('POST', '/orders/composite-orders**').as('newOrder');
    cy.do(orderTypeSelect.choose(order.orderType));
    if (isApproved) cy.do(Checkbox({ name: 'approved' }).click());
    cy.do(saveAndClose.click());
    return cy.wait('@newOrder', getLongDelay()).then(({ response }) => {
      return response.body;
    });
  },

  createApprovedOrderForRollover(order, isApproved = false, reEncumber = false) {
    cy.do([Pane({ id: 'orders-results-pane' }).find(actionsButton).click(), newButton.click()]);
    this.selectVendorOnUi(order.vendor);
    cy.intercept('POST', '/orders/composite-orders**').as('newOrder');
    cy.do(orderTypeSelect.choose(order.orderType));
    if (isApproved === true) {
      cy.do(Checkbox({ name: 'approved' }).click());
    }
    if (reEncumber === true) {
      cy.do(Checkbox({ name: 'reEncumber' }).click());
    }
    cy.do(saveAndClose.click());
    cy.wait(4000);
    return cy.wait('@newOrder', getLongDelay()).then(({ response }) => {
      return response.body;
    });
  },

  checkZeroSearchResultsHeader() {
    this.assertResultsCount(0);
  },

  assertNoResultsFound(searchValue) {
    const message = searchValue
      ? `No results found for "${searchValue}". Please check your spelling and filters.`
      : RESULTS_PANE_NOT_FOUND_MESSAGE;

    cy.expect(ordersResults.find(HTML(message)).exists());
  },

  createOrderWithAU(order, AUName, isApproved = false) {
    cy.do([actionsButton.click(), newButton.click()]);
    this.selectVendorOnUi(order.vendor);
    cy.intercept('POST', '/orders/composite-orders**').as('newOrderID');
    cy.do(orderTypeSelect.choose(order.orderType));
    cy.wait(1000);
    cy.do([
      MultiSelect({ id: 'order-acq-units' })
        .find(Button({ ariaLabel: 'open menu' }))
        .click(),
      MultiSelectOption(AUName).click(),
    ]);
    cy.wait(1000);
    if (isApproved) cy.do(Checkbox({ name: 'approved' }).click());
    cy.do(saveAndClose.click());
    return cy.wait('@newOrderID', getLongDelay());
  },

  selectVendorOnUi: (organizationName) => {
    cy.do([
      Button('Organization look-up').click(),
      searchField.fillIn(organizationName),
      searchButton.click(),
    ]);
    SearchHelper.selectFromResultsList();
  },

  selectOrderByPONumber(orderNumber) {
    this.searchByParameter('PO number', orderNumber);
    this.selectFromResultsList(orderNumber);

    return OrderDetails;
  },
  checkOrderDetails(order) {
    cy.expect(orderDetailsPane.exists());
    Object.values(order).forEach((contentToCheck) => {
      cy.expect(purchaseOrderSection.find(KeyValue({ value: including(contentToCheck) })).exists());
    });
  },
  checkCreatedOrder(order) {
    this.checkOrderDetails({ vendor: order.vendor });
  },
  checkCreatedOngoingOrder(order) {
    this.checkOrderDetails({ vendor: order.vendor, orderType: order.orderType });
  },
  checkDuplicatedOrder(organization, user) {
    this.checkOrderDetails({ organization, user });
    this.checkOrderStatus('Pending');
  },
  checkCreatedOrderFromTemplate(organization) {
    this.checkOrderDetails({ organization });
  },
  checkOrderNumberContainsPrefixSuffix(poPrefix, poSuffix) {
    [poPrefix, poSuffix].forEach((value) => {
      cy.expect(KeyValue('PO number', { value: including(value) }).exists());
    });
  },
  checkCreatedOrderWithOrderNumber(organization, orderNumber) {
    this.checkOrderDetails({ organization, orderNumber });
  },

  selectFromResultsList(number) {
    cy.wait(4000);
    cy.expect(ordersResults.is({ empty: false }));
    cy.do(ordersList.find(Link(number)).click());
    cy.wait(4000);
  },

  checkAbsentExportDetails() {
    cy.expect(orderDetailsPane.find(Accordion('Export details')).absent());
  },

  deleteOrderViaActions: ({ poNumber, checkDeleteSuccessMessage = false } = {}) => {
    cy.wait(4000);
    expandActionsDropdown();
    cy.do(Button('Delete').click());

    if (poNumber) {
      cy.expect(Modal(`Delete ${poNumber}?`).exists());
    }
    cy.expect(Modal().has({ content: including('Delete purchase order?') }));
    cy.do(Button({ id: 'clickable-delete-order-confirmation-confirm' }).click());

    if (checkDeleteSuccessMessage) {
      InteractorsTools.checkCalloutMessage(
        matching(new RegExp(OrderStates.orderDeletedSuccessfully)),
      );
    }
  },

  deleteButtonInOrderIsAbsent: () => {
    cy.wait(4000);
    expandActionsDropdown();
    cy.expect(Button('Delete').absent());
  },

  checkDeletedErrorMassage: () => {
    InteractorsTools.checkCalloutErrorMessage(
      'This order or order line is linked to Invoice(s) and can not be deleted',
    );
  },

  checkOrderIsNotOpened: (fundCode) => {
    InteractorsTools.checkCalloutErrorMessage(OrderStates.notEnoughMoneyInFundError(fundCode));
  },

  checkInvalidLocationErrorMessage: (polNumber) => {
    InteractorsTools.checkCalloutErrorMessage(
      `Unable to open PO. One or more funds for POL number ${polNumber} are not valid with the selected location(s)`,
    );
  },

  checkOneOfCalloutsContainsErrorMessage: (text) => {
    cy.get('[class^=calloutBase-]').then(($els) => {
      const matchingId = [...$els].find(
        (el) =>
          el.className.includes('error') &&
          el.querySelector('[class^=message-]')?.textContent.includes(text),
      )?.id;
      if (matchingId) {
        cy.expect(
          Callout({ id: matchingId, type: calloutTypes.error }).has({
            textContent: including(text),
          }),
        );
      }
    });
  },

  resetFilters: () => {
    cy.get('[data-testid="reset-button"]')
      .invoke('is', ':enabled')
      .then((state) => {
        if (state) {
          cy.do(resetButton.click());
          cy.wait(500);
          cy.expect(resetButton.is({ disabled: true }));
        }
      });
  },

  resetFiltersIfActive: () => {
    cy.get('[data-testid="reset-button"]')
      .invoke('is', ':enabled')
      .then((state) => {
        if (state) {
          cy.do(resetButton.click());
          cy.wait(500);
          cy.expect(resetButton.is({ disabled: true }));
        }
      });
  },

  selectStatusInSearch: (orderStatus) => {
    cy.do(Accordion({ id: 'workflowStatus' }).clickHeader());
    switch (orderStatus) {
      case 'Closed':
        cy.do(Checkbox({ id: 'clickable-filter-workflowStatus-closed' }).click());
        break;
      case 'Open':
        cy.do(Checkbox({ id: 'clickable-filter-workflowStatus-open' }).click());
        break;
      case 'Pending':
        cy.do(Checkbox({ id: 'clickable-filter-workflowStatus-pending' }).click());
        break;
      default:
        cy.log('No such status like ' + orderStatus + '. Please use Closed, Open or Pending');
    }
  },

  checkSearchResults: (orderNumber) => {
    cy.wait(4000);
    cy.expect(ordersList.find(Link(orderNumber)).exists());
  },
  checkSearchResultsWithClosedOrder: (orderNumber) => {
    cy.wait(4000);
    cy.expect(
      ordersList
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .has({ content: `${orderNumber}\u00a0Canceled` }),
    );
  },
  checkOrderlineSearchResults: (orderLineNumber) => {
    cy.wait(4000);
    cy.expect(
      orderLineList
        .find(MultiColumnListRow({ index: 0 }))
        .find(MultiColumnListCell({ columnIndex: 0 }))
        .has({ content: orderLineNumber }),
    );
  },
  checkOrderlineFilterInList: (orderLineNumber) => {
    cy.expect(orderLineList.has(Link(orderLineNumber)));
  },
  assertOrderLineAbsent(orderLineNumber) {
    cy.expect(orderLineList.find(Link(orderLineNumber)).absent());
  },
  closeThirdPane: () => {
    cy.do([
      Button('Collapse all').click(),
      PaneHeader({ id: 'paneHeaderorder-details' })
        .find(Button({ icon: 'times' }))
        .click(),
    ]);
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
  selectOpenStatusFilter: () => {
    cy.do(Checkbox('Open').click());
  },
  selectClosedStatusFilter: () => {
    cy.do(Checkbox('Closed').click());
  },
  selectPrefixFilter: (prefix) => {
    cy.do([
      Button({ id: 'accordion-toggle-button-poNumberPrefix' }).click(),
      Button({ id: 'poNumberPrefix-selection' }).click(),
      SelectionOption(prefix).click(),
    ]);
  },
  selectApprovedFilter: () => {
    cy.do([
      Button({ id: 'accordion-toggle-button-approved' }).click(),
      Checkbox({ id: 'clickable-filter-approved-true' }).click(),
    ]);
  },
  selectAssignedToFilter: (rowNumber = 0) => {
    cy.do([
      Button({ id: 'accordion-toggle-button-assignedTo' }).click(),
      Button({ id: 'assignedTo-button' }).click(),
      TextField({ name: 'query' }).fillIn(admin),
      searchButton.click(),
      MultiColumnListRow({ index: rowNumber }).click(),
    ]);
  },
  selectOrderTypeFilter: () => {
    cy.do([
      Button({ id: 'accordion-toggle-button-orderType' }).click(),
      Checkbox('One-time').click(),
    ]);
  },
  selectVendorFilter: (invoice) => {
    cy.wait(4000);
    cy.do([
      Button({ id: 'accordion-toggle-button-filter-vendor' }).click(),
      Button('Organization look-up').click(),
      selectOrganizationModal.find(searchField).fillIn(invoice.vendorName),
      selectOrganizationModal.find(searchButton).click(),
    ]);
    SearchHelper.selectFromResultsList();
  },
  selectReasonForClosureFilter: () => {
    cy.do([
      Button({ id: 'accordion-toggle-button-closeReason.reason' }).click(),
      Button({ id: 'closeReason.reason-selection' }).click(),
      SelectionOption(ORDER_SYSTEM_CLOSING_REASONS.CANCELLED).click(),
    ]);
  },
  selectReEncumberFilter: () => {
    cy.do([
      Button({ id: 'accordion-toggle-button-reEncumber' }).click(),
      Checkbox({ id: 'clickable-filter-reEncumber-true' }).click(),
    ]);
  },
  selectRenewalDateFilter: (newDate) => {
    cy.do([
      Button({ id: 'accordion-toggle-button-ongoing.renewalDate' }).click(),
      TextField('From').fillIn(newDate),
      TextField('To').fillIn(newDate),
      Button('Apply').click(),
    ]);
  },
  selectBillToFilter: () => {
    cy.do([
      Button({ id: 'accordion-toggle-button-billTo' }).click(),
      Button({ id: 'billTo-selection' }).click(),
      SelectionOption({
        id: 'option-billTo-selection-0-72e1b584-d345-43e4-964c-d7bbb59d1f02',
      }).click(),
    ]);
  },
  selectOrderLines: () => {
    cy.do(Button('Order lines').click());
  },
  selectOrdersPane: ({ waitMs = DEFAULT_WAIT_TIME } = {}) => {
    cy.wait(waitMs);
    cy.do(orderLinesPane.find(Button('Orders')).click());
  },
  createPOLineViaActions: ({ waitMs = 6000 } = {}) => {
    cy.wait(waitMs);
    cy.do([
      Accordion({ id: 'POListing' }).find(Button('Actions')).click(),
      Button('Add PO line').click(),
    ]);
  },

  backToPO: () => {
    cy.do(Button({ id: 'clickable-backToPO' }).click());
  },

  selectFilterMainLibraryLocationsPOL: () => {
    cy.wait(2000);
    cy.do([buttonLocationFilter.click(), Button('Location look-up').click()]);

    cy.wait(2000);
    cy.do([
      selectLocationsModal.find(SearchField({ id: 'input-record-search' })).fillIn('Main Library'),
      Button('Search').click(),
    ]);
    cy.wait(2000);
    cy.do([
      selectLocationsModal.find(Checkbox({ ariaLabel: 'Select all' })).click(),
      selectLocationsModal.find(Button('Save')).click(),
      buttonLocationFilter.click(),
    ]);
  },

  selectFilterFundCodeUSHISTPOL: () => {
    cy.wait(2000);
    cy.do([
      buttonFundCodeFilter.click(),
      Button({ ariaControls: 'multiselect-option-list-fund-filter' }).click(),
      MultiSelectOption(including('USHIST')).click(),
      buttonFundCodeFilter.click(),
    ]);
  },
  selectFilterOrderFormatPhysicalResourcePOL: () => {
    cy.wait(2000);
    cy.do([
      buttonOrderFormatFilter.click(),
      Checkbox({ id: 'clickable-filter-orderFormat-physical-resource' }).click(),
      buttonOrderFormatFilter.click(),
    ]);
  },
  selectFilterAcquisitionMethod: (AUmethod) => {
    cy.wait(4000);
    cy.do([
      buttonAcquisitionMethodFilter.click(),
      MultiSelect({ id: 'acq-methods-filter' }).toggle(),
      MultiSelect({ id: 'acq-methods-filter' }).select([AUmethod]),
      buttonAcquisitionMethodFilter.click(),
    ]);
  },
  selectFilterVendorPOL: (invoice) => {
    cy.wait(2000);
    cy.do([
      buttonFVendorFilter.click(),
      Button({ id: 'purchaseOrder.vendor-button' }).click(),
      selectOrganizationModal.find(searchField).fillIn(invoice.vendorName),
      selectOrganizationModal.find(searchButton).click(),
      selectOrganizationModal.find(MultiColumnListRow({ index: 0 })).click(),
    ]);
    cy.do(buttonFVendorFilter.click());
  },
  selectFilterNoInRushPOL: () => {
    cy.wait(2000);

    cy.do([
      buttonRushFilter.click(),
      Checkbox({ id: 'clickable-filter-rush-false' }).click(),
      buttonRushFilter.click(),
    ]);
  },
  selectFilterSubscriptionFromPOL: (newDate) => {
    cy.wait(2000);

    cy.do([
      buttonSubscriptionFromFilter.click(),
      TextField('From').fillIn(newDate),
      TextField('To').fillIn(newDate),
      Button('Apply').click(),
      buttonSubscriptionFromFilter.click(),
    ]);
  },
  getOrdersApi: (searchParams) => {
    return cy
      .okapiRequest({
        path: 'orders/composite-orders',
        searchParams,
        isDefaultSearchParamsRequired: false,
        failOnStatusCode: false,
      })
      .then(({ body }) => {
        return body.purchaseOrders;
      });
  },
  getOrderByIdViaApi(orderId) {
    return cy
      .okapiRequest({
        path: `orders/composite-orders/${orderId}`,
      })
      .then(({ body }) => {
        return body;
      });
  },
  deleteOrderViaApi: (orderId, failOnStatusCode) =>
    cy.okapiRequest({
      method: 'DELETE',
      path: `orders/composite-orders/${orderId}`,
      isDefaultSearchParamsRequired: false,
      failOnStatusCode,
    }),

  deleteOrderByOrderNumberViaApi(orderNumber) {
    this.getOrdersApi({ limit: 1, query: `"poNumber"=="${orderNumber}"` }).then((order) => {
      this.deleteOrderViaApi(order[0].id);
    });
  },

  checkIsOrderCreated: (orderNumber) => {
    cy.do(Checkbox({ id: 'clickable-filter-workflowStatus-pending' }).click());
    cy.expect(ordersList.find(HTML(including(orderNumber))).exists());
  },

  clickExportResultsToCsvButton() {
    cy.do([actionsButton.click(), Button('Export results (CSV)').click()]);
    ExportSettingsModal.verifyModalView();

    return ExportSettingsModal;
  },
  exportResultsToCsv({ confirm = true } = {}) {
    this.clickExportResultsToCsvButton();

    if (confirm) {
      ExportSettingsModal.clickExportButton();
    }
  },

  verifyHeaderAndValuesInCsvFileByIdentifier(
    exportedFileName,
    identifierHeader,
    identifierValue,
    targetValues,
  ) {
    const fileName = `${exportedFileName}.csv`;

    return FileManager.convertCsvToJson(fileName).then((jsonDataArray) => {
      // eslint-disable-next-line no-unused-expressions
      expect(jsonDataArray).to.be.an('array').and.not.be.empty;

      const targetRow = jsonDataArray.find((row) => row[identifierHeader] === identifierValue);

      // eslint-disable-next-line no-unused-expressions
      expect(targetRow).to.exist;

      targetValues.forEach((pair) => {
        const actualValue = targetRow[pair.header];

        expect(actualValue).to.equal(pair.value);
      });
    });
  },

  verifyColumnHeaderExistsInCsvFile(fileName, columnHeaders, isExist = true) {
    return FileManager.convertCsvToJson(fileName).then((jsonDataArray) => {
      if (!jsonDataArray || jsonDataArray.length === 0) {
        throw new Error(`CSV file is empty or could not be converted to JSON: ${fileName}`);
      }

      // Get actual column headers from the first row's keys
      const actualHeaders = Object.keys(jsonDataArray[0]);

      if (isExist) {
        columnHeaders.forEach((columnHeader) => {
          expect(actualHeaders).to.include(columnHeader);
        });
      } else {
        columnHeaders.forEach((columnHeader) => {
          expect(actualHeaders).to.not.include(columnHeader);
        });
      }
    });
  },

  verifyCSVFileRecordsNumber(fileName, recordsNumber) {
    return FileManager.convertCsvToJson(fileName).then((jsonDataArray) => {
      expect(jsonDataArray).to.have.length(recordsNumber);
    });
  },

  verifySaveCSVQueryFileName(actualName) {
    // valid name example: order-export-2022-06-24-12_08.csv
    const expectedFileNameMask = /order-export-\d{4}-\d{2}-\d{2}-\d{2}_\d{2}.csv/gm;
    expect(actualName).to.match(expectedFileNameMask);

    const fileName = FileManager.getFileNameFromFilePath(actualName);
    const actualDateString = fileName.match(/\d{4}-\d{2}-\d{2}/gm)[0];
    DateTools.verifyDate(Date.parse(actualDateString), 86400000);
  },

  verifySaveCSVQuery(actualQuery, kw = '*', lang = 'eng') {
    cy.url().then((url) => {
      const params = new URLSearchParams(url.split('?')[1]);
      const effectiveLocationId = /\w{8}-\w{4}-\w{4}-\w{4}-\w{12}/gm.exec(params.get('filters'))[0];
      const expectedText = `((keyword all "${kw}" or isbn="${kw}") and languages=="${lang}" and items.effectiveLocationId=="${effectiveLocationId}") sortby title`;
      expect(actualQuery).to.eq(expectedText);
    });
  },

  selectPendingStatusFilter: () => {
    cy.wait(4000);
    cy.do(Checkbox({ id: 'clickable-filter-workflowStatus-pending' }).click());
  },

  selectOngoingOrderTypeInPOForm: () => {
    cy.do(orderTypeSelect.choose('Ongoing'));
  },

  checkEditedOngoingOrder: (orderNumber, organizationName) => {
    cy.expect(orderDetailsPane.exists());
    cy.expect(purchaseOrderSection.find(KeyValue({ value: orderNumber })).exists());
    cy.expect(purchaseOrderSection.find(KeyValue({ value: organizationName })).exists());
    cy.expect(purchaseOrderSection.find(KeyValue({ value: 'Ongoing' })).exists());
  },

  errorMessage: (modalName, errorContent) => {
    cy.expect(Modal(modalName).content(errorContent));
  },

  checkPurchaseOrderLineLimitReachedModal: () => {
    cy.expect([
      purchaseOrderLineLimitReachedModal.exists(),
      purchaseOrderLineLimitReachedModal.has({ header: 'Purchase order line limit reached' }),
      purchaseOrderLineLimitReachedModal.has({
        content: including(
          'This would exceed the maximum number of purchase order lines permitted by system settings.For more information contact your system administrator.',
        ),
      }),
      purchaseOrderLineLimitReachedModal.find(Button(COMMON_BUTTON_LABELS.OK)).exists(),
      purchaseOrderLineLimitReachedModal
        .find(Button(ORDER_AND_ORDER_LINE_BUTTONS.CREATE_NEW_PURCHASE_ORDER))
        .exists(),
    ]);
  },

  clickOkinPOLLimitModal: () => {
    cy.do(purchaseOrderLineLimitReachedModal.find(Button(COMMON_BUTTON_LABELS.OK)).click());
    cy.expect(purchaseOrderLineLimitReachedModal.absent());
  },

  clickCreateNewOrderInPOLLimitModal: () => {
    cy.do(
      purchaseOrderLineLimitReachedModal
        .find(Button(ORDER_AND_ORDER_LINE_BUTTONS.CREATE_NEW_PURCHASE_ORDER))
        .click(),
    );
    cy.expect(orderLineEditForm.waitLoading());
  },

  openVersionHistory() {
    cy.do(
      Section({ id: 'order-details' })
        .find(Button({ icon: 'clock' }))
        .click(),
    );
    cy.wait(2000);
    cy.expect([
      Section({ id: 'POListing' }).absent(),
      Section({ id: 'relatedInvoices' }).absent(),
      Section({ id: 'versions-history-pane-order' }).exists(),
    ]);
  },

  checkVersionHistoryButtonTooltip() {
    cy.do(orderDetailsPane.find(Button({ id: 'version-history-btn' })).hoverMouse());
    cy.expect(Tooltip().has({ text: 'Version history' }));
  },

  checkHighlightedFieldsInVersionView(labels = [], { exactMatch = false } = {}) {
    if (!labels.length) {
      cy.get('#order-version-view mark').should('not.exist');
      return;
    }
    cy.get('#order-version-view mark').then(($marks) => {
      const highlightedTexts = [...$marks].map((el) => el.textContent.trim());

      labels.forEach((label) => {
        const isHighlighted = exactMatch
          ? highlightedTexts.includes(label)
          : highlightedTexts.some((text) => text.includes(label));

        expect(isHighlighted, `"${label}" is highlighted`).to.equal(true);
      });
    });
  },

  checkFieldsInVersionHistoryView(fields = []) {
    fields.forEach(({ key, value }) => {
      cy.expect(
        Section({ id: 'order-version-view' })
          .find(KeyValue(key))
          .has({ value: including(value) }),
      );
    });
  },

  checkVersionHistoryCard(eventDate, { changedFields, isCurrent, source }) {
    AcqVersionHistory.assertVersionHistoryCard('order', {
      changedFields,
      eventDate,
      isCurrent,
      source,
    });
  },

  selectVersionHistoryCard(eventDate) {
    AcqVersionHistory.selectVersionHistoryCard('order', { eventDate });
  },

  closeVersionHistory: () => {
    AcqVersionHistory.closeVersionHistory('order');
    cy.expect([
      Section({ id: 'POListing' }).exists(),
      Section({ id: 'relatedInvoices' }).exists(),
      Section({ id: 'versions-history-pane-order' }).absent(),
    ]);
  },

  checkOrderStatus(orderStatus) {
    cy.expect(
      Section({ id: 'POSummary' }).find(KeyValue('Workflow status')).has({ value: orderStatus }),
    );
  },

  checkReviewDateOnOngoingOrder() {
    cy.expect(
      Section({ id: 'ongoing' }).find(KeyValue('Review date')).has({ value: 'No value set-' }),
    );
  },

  selectFundIDFromthelist: () => {
    const buttonInteractor = Section({
      id: 'FundDistribution',
    })
      .find(MultiColumnListCell({ row: 0, columnIndex: 5 }))
      .find(Button());
    cy.do([
      buttonInteractor.perform((interactor) => interactor.removeAttribute('target')),
      buttonInteractor.click(),
    ]);
  },

  newInvoiceFromOrder() {
    cy.wait(2000);
    cy.do([
      PaneHeader({ id: 'paneHeaderorder-details' }).find(actionsButton).click(),
      Button('New invoice').click(),
      submitButton.click(),
    ]);
  },

  cancelCreateNewInvoiceFromOrder() {
    cy.wait(2000);
    cy.do([
      PaneHeader({ id: 'paneHeaderorder-details' }).find(actionsButton).click(),
      Button('New invoice').click(),
      Button('Cancel').click(),
    ]);
  },

  selectInvoiceInRelatedInvoices: (invoiceNumber) => {
    cy.get(`div[class*=mclCell-]:contains("${invoiceNumber}")`)
      .siblings('div[class*=mclCell-]')
      .eq(0)
      .find('a')
      .click();
  },

  verifyActiveBtnOrdersFilters: (btnName) => {
    if (btnName === 'Orders') {
      cy.expect(
        ordersPane.find(HTML(including(btnName, { class: including('primary') }))).exists(),
      );
    } else {
      cy.expect(
        orderLinesPane.find(HTML(including(btnName, { class: including('primary') }))).exists(),
      );
    }
  },

  openVendorFilterModal: () => {
    cy.do([
      Button({ id: 'accordion-toggle-button-filter-vendor' }).click(),
      Button({ id: 'filter-vendor-button' }).click(),
    ]);
    cy.expect(selectOrganizationModal.exists());
  },

  searchVendorbyindex: (index, searchParameter, organization) => {
    cy.do([
      selectOrganizationModal.find(searchField).selectIndex(index),
      selectOrganizationModal.find(searchField).fillIn(searchParameter),
      selectOrganizationModal.find(searchButton).click(),
    ]);
    cy.expect(MultiColumnListCell(organization.name).exists());
    cy.do(selectOrganizationModal.find(MultiColumnListRow({ index: 0 })).click());
    cy.do(Button({ id: 'accordion-toggle-button-filter-vendor' }).click());
  },

  searchAbsentVendorbyindex: (index, searchParameter, organization) => {
    cy.do([
      selectOrganizationModal.find(searchField).selectIndex(index),
      selectOrganizationModal.find(searchField).fillIn(searchParameter),
      selectOrganizationModal.find(searchButton).click(),
    ]);
    cy.expect(MultiColumnListCell(organization.name).absent());
  },
  selectLocationInFilters: (locationName) => {
    cy.wait(4000);
    cy.do([
      Button({ id: 'accordion-toggle-button-filter-poLine.locations' }).click(),
      Button('Location look-up').click(),
      selectLocationsModal.find(SearchField({ id: 'input-record-search' })).fillIn(locationName),
      Button('Search').click(),
    ]);
    cy.wait(2000);
    cy.do([
      selectLocationsModal.find(Checkbox({ ariaLabel: 'Select all' })).click(),
      selectLocationsModal.find(Button('Save')).click(),
    ]);
  },

  checkExistingPOInOrdersList: (POL) => {
    cy.wait(4000);
    cy.expect(ordersResultsPane.find(MultiColumnListCell(POL)).exists());
  },

  waitOrdersListLoading: () => {
    cy.expect([ordersResultsPane.find(Spinner()).absent(), ordersList.exists()]);
  },

  selectOrdersNavigation: () => {
    cy.wait(4000);
    cy.get('[data-test-orders-navigation="true"]').click();
  },

  assertNoFiltersApplied() {
    cy.expect(resetButton.is({ disabled: true }));
    cy.expect(ordersResults.find(HTML(including(RESULTS_PANE_CHOOSE_FILTER_MESSAGE))).exists());
  },

  assertResultsCount(expectedCount) {
    cy.xpath(numberOfSearchResultsHeader)
      .should('be.visible')
      .and('have.text', recordsFoundText(expectedCount));
  },

  assertOrdersResults(rowsConfig) {
    cy.expect(ordersResults.exists());
    MultiColumnListHelper.assertRowsCellsContent(ordersResults, rowsConfig);
    this.assertResultsCount(rowsConfig.length);
  },

  assertResultsPage({ rowsCount, pagingText, isPreviousDisabled, isNextDisabled }) {
    MultiColumnListHelper.assertRowCount(ordersList, rowsCount);
    cy.get('#orders-results-pane [class*="prevNextPaginationContainer"] > div').should(($text) => {
      expect($text.text().replace(/\s/g, ' ')).to.equal(pagingText);
    });
    cy.expect([
      ordersResultsPane
        .find(Button(COMMON_BUTTON_LABELS.PREVIOUS))
        .has({ disabled: isPreviousDisabled }),
      ordersResultsPane.find(Button(COMMON_BUTTON_LABELS.NEXT)).has({ disabled: isNextDisabled }),
    ]);
  },

  clickNextPage() {
    cy.do(ordersResultsPane.find(Button(COMMON_BUTTON_LABELS.NEXT)).click());
    MultiColumnListHelper.waitLoadingComplete(ordersList);
  },

  clickPreviousPage() {
    cy.do(ordersResultsPane.find(Button(COMMON_BUTTON_LABELS.PREVIOUS)).click());
    MultiColumnListHelper.waitLoadingComplete(ordersList);
  },

  assertFilterAccordions(labels = []) {
    FiltersPaneHelper.assertFilterAccordions(ordersFiltersPane, labels);
  },

  /* Filters interactions (agnostic) */
  expandFilterAccordion(filterLabel) {
    FiltersPaneHelper.expandFilterAccordion(ordersFiltersPane, filterLabel);
  },

  collapseFilterAccordion(filterLabel) {
    FiltersPaneHelper.collapseFilterAccordion(ordersFiltersPane, filterLabel);
  },

  assertMultiSelectFilterValues:
    FiltersPaneHelper.buildMultiSelectFilterValuesAssertion(ordersFiltersPane),
  assertMultiSelectFilterOptions:
    FiltersPaneHelper.buildMultiSelectFilterOptionsValuesAssertion(ordersFiltersPane),

  assertCheckboxFilterValues(filterLabel, values, options) {
    FiltersPaneHelper.assertCheckboxFilterValues(ordersFiltersPane, filterLabel, values, options);
  },

  assertFundCodeFilterValues(expectedValues, options = {}) {
    this.assertMultiSelectFilterValues(ORDER_FILTER_LABELS.FUND_CODE, expectedValues, options);
  },

  assertFundCodeFilterOptions(expectedOptions, options = {}) {
    this.assertMultiSelectFilterOptions(ORDER_FILTER_LABELS.FUND_CODE, expectedOptions, options);
  },

  assertResetAllButtonState({ disabled }) {
    FiltersPaneHelper.assertResetAllButtonState(ordersFiltersPane, { disabled });
  },

  resetAllFilters() {
    FiltersPaneHelper.clearAllFilters(ordersFiltersPane);
    this.assertResetAllButtonState({ disabled: true });
  },

  clearFilter(filterLabel) {
    FiltersPaneHelper.clearFilter(ordersFiltersPane, filterLabel);
  },

  // Filtering

  filterByMultiSelectOptions(filterLabel, options = []) {
    FiltersPaneHelper.filterByMultiSelectOptions(ordersFiltersPane, filterLabel, options);
  },

  filterByCheckboxes(filterLabel, values, options) {
    FiltersPaneHelper.filterByCheckboxes(ordersFiltersPane, filterLabel, values, options);
  },

  filterByTextField(filterLabel, value, options) {
    FiltersPaneHelper.filterByTextField(ordersFiltersPane, filterLabel, value, options);
  },

  filterByFundCodes(codes = []) {
    this.filterByMultiSelectOptions(ORDER_FILTER_LABELS.FUND_CODE, codes);
  },

  filterByTags(tags = []) {
    this.filterByMultiSelectOptions(ORDER_FILTER_LABELS.TAGS, tags);
  },

  filterByCreatedBy(userName) {
    FiltersPaneHelper.expandFilterAccordion(ordersFiltersPane, ORDER_FILTER_LABELS.CREATED_BY);
    cy.do(findUserButton.click());
    SelectUser.selectUser(userName);
  },

  filterByUpdatedBy(userName) {
    FiltersPaneHelper.expandFilterAccordion(ordersFiltersPane, ORDER_FILTER_LABELS.UPDATED_BY);
    cy.do(findUpdatedByUserButton.click());
    SelectUser.selectUser(userName);
  },

  removeMultiSelectChips(filterLabel, values = []) {
    FiltersPaneHelper.removeMultiSelectChips(ordersFiltersPane, filterLabel, values);
  },

  clickVendorLookUp() {
    FiltersPaneHelper.expandFilterAccordion(ordersFiltersPane, ORDER_FILTER_LABELS.VENDOR);
    cy.do(ordersFiltersPane.find(Button('Organization look-up')).click());
  },

  verifyVendorFilterValue(value) {
    cy.expect(
      ordersFiltersPane
        .find(Accordion(ORDER_FILTER_LABELS.VENDOR))
        .find(TextField())
        .has({ value: including(value) }),
    );
  },
};
