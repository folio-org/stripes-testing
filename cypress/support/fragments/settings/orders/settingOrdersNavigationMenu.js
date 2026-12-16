import { NavListItem } from '../../../../../interactors';

export const ORDERS_SETTINGS_LABELS = {
  APPROVALS: 'Approvals',
  CLOSING_PURCHASE_ORDER_REASONS: 'Closing purchase order reasons',
  ORDER_TEMPLATES: 'Order templates',
  ORDER_TEMPLATE_CATEGORIES: 'Order template categories',
  PURCHASE_ORDER_LINES_LIMIT: 'Purchase order lines limit',
  OPENING_PURCHASE_ORDERS: 'Opening purchase orders',
  ACQUISITION_METHODS: 'Acquisition methods',
  CUSTOM_FIELDS_PURCHASE_ORDERS: 'Custom fields - purchase orders',
  CUSTOM_FIELDS_PURCHASE_ORDER_LINES: 'Custom fields - purchase order lines',
  PO_NUMBER_EDIT: 'Edit',
  PREFIXES: 'Prefixes',
  SUFFIXES: 'Suffixes',
  INSTANCE_MATCHING: 'Instance matching',
  INVENTORY_INTERACTIONS_DEFAULTS: 'Inventory interactions defaults',
  INSTANCE_STATUS: 'Instance status',
  INSTANCE_TYPE: 'Instance type',
  LOAN_TYPE: 'Loan type',
  ROUTING_ADDRESS: 'Routing address',
  LIST_CONFIGURATION: 'List configuration',
};

export default {
  selectApprovals: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.APPROVALS).click());
  },
  selectClosingPurchaseOrderReasons: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.CLOSING_PURCHASE_ORDER_REASONS).click());
  },
  selectOrderTemplates: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.ORDER_TEMPLATES).click());
  },
  selectPurchaseOrderLinesLimit: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.PURCHASE_ORDER_LINES_LIMIT).click());
  },
  selectOpeningPurchaseOrders: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.OPENING_PURCHASE_ORDERS).click());
  },
  selectAcquisitionMethods: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.ACQUISITION_METHODS).click());
  },
  selectCustomFieldsPurchaseOrders: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.CUSTOM_FIELDS_PURCHASE_ORDERS).click());
  },
  selectCustomFieldsPurchaseOrderLines: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.CUSTOM_FIELDS_PURCHASE_ORDER_LINES).click());
  },
  selectPONumberEdit: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.PO_NUMBER_EDIT).click());
  },
  selectPrefixes: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.PREFIXES).click());
  },
  selectCategories: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.SUFFIXES).click());
  },
  selectSuffixes: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.SUFFIXES).click());
  },
  selectInstanceMatching: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.INSTANCE_MATCHING).click());
  },
  selectInventoryInteractionsDefaults: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.INVENTORY_INTERACTIONS_DEFAULTS).click());
  },
  selectInstanceStatus: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.INSTANCE_STATUS).click());
  },
  selectInstanceType: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.INSTANCE_TYPE).click());
  },
  selectLoanType: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.LOAN_TYPE).click());
  },
  selectRoutingAddress: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.ROUTING_ADDRESS).click());
  },
  selectListConfiguration: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.LIST_CONFIGURATION).click());
  },
  selectOrderTemplateCategories: () => {
    cy.do(NavListItem(ORDERS_SETTINGS_LABELS.ORDER_TEMPLATE_CATEGORIES).click());
  },
};
