import {
  ORDER_LINE_ACCORDION_NAMES,
  ORDER_PAYMENT_STATUS,
  POL_CREATE_INVENTORY_SETTINGS_VIEW,
} from '../../orders/order-line';

// Accordions of the field mapping profile form (create, edit and view) for the "Order" record type.
// Sub-accordions of "Order line information" are in ORDER_LINE_ACCORDION_NAMES
export const ORDER_MAPPING_PROFILE_ACCORDION_NAMES = {
  DETAILS: 'Details',
  ORDER_INFORMATION: 'Order information',
  ORDER_LINE_INFORMATION: 'Order line information',
  PO_LINE_DETAILS: 'PO line details',
  ASSOCIATED_ACTION_PROFILES: 'Associated action profiles',
};

// Values set by default on a new "Order" field mapping profile; the fields are not editable
export const ORDER_MAPPING_PROFILE_DEFAULT_VALUES = {
  SOURCE: 'MARC',
  // "Type" toggle of "Cost details" and "Fund distribution" is set to percent by default
  TYPE_TOGGLE: '%',
};

// Reference values listed under "Accepted values" of the dropdown fields
export const ORDER_MAPPING_PROFILE_ACCEPTED_VALUES = {
  BOOLEAN: ['true', 'false'],
  RECEIVING_WORKFLOW: ['Synchronized', 'Independent'],
  PAYMENT_STATUS: [ORDER_PAYMENT_STATUS.PENDING, ORDER_PAYMENT_STATUS.PAYMENT_NOT_REQUIRED],
  CREATE_INVENTORY: [
    POL_CREATE_INVENTORY_SETTINGS_VIEW.INSTANCE_HOLDING_ITEM,
    POL_CREATE_INVENTORY_SETTINGS_VIEW.INSTANCE_HOLDING,
    POL_CREATE_INVENTORY_SETTINGS_VIEW.INSTANCE,
    POL_CREATE_INVENTORY_SETTINGS_VIEW.NONE,
  ],
};

export const ORDER_LINE_INFORMATION_SUB_ACCORDIONS = [
  ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
  ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
  ORDER_LINE_ACCORDION_NAMES.VENDOR,
  ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
  ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION,
  ORDER_LINE_ACCORDION_NAMES.LOCATION,
  ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
  ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
];

// Field and button labels of each accordion on the "Order" field mapping profile form
export const ORDER_MAPPING_PROFILE_FIELDS = {
  ORDER_INFORMATION: [
    'Purchase order status',
    'Approved',
    'Purchase order lines limit setting',
    'Override purchase order lines limit setting',
    'Prefix',
    'PO number',
    'Suffix',
    'Vendor',
    'Order type',
    'Acquisitions units',
    'Assigned to',
    'Bill to name',
    'Bill to address',
    'Ship to name',
    'Ship to address',
    'Manual',
    'Re-encumber',
    'Add note',
  ],
  ITEM_DETAILS: [
    'Title',
    'Receiving note',
    'Must acknowledge receiving note',
    'Subscription from',
    'Subscription to',
    'Subscription interval',
    'Publication date',
    'Publisher',
    'Edition',
    'Add contributor',
    'Add product ID and product ID type',
    'Internal note',
  ],
  PO_LINE_DETAILS: [
    'POL number',
    'Acquisition method',
    'Automatic export',
    'Order format',
    'Created on',
    'Receipt date',
    'Receipt status',
    'Payment status',
    'Source',
    'Selector',
    'Requester',
    'Cancellation restriction',
    'Rush',
    'Receiving workflow',
    'Cancellation description',
    'Line description',
  ],
  VENDOR: ['Add vendor reference number', 'Account number', 'Instructions to vendor'],
  COST_DETAILS: [
    'Physical unit price',
    'Quantity physical',
    'Additional cost',
    'Currency',
    'Use set exchange rate',
    'Set exchange rate',
    'Electronic unit price',
    'Quantity electronic',
    'Discount',
    'Type',
  ],
  PHYSICAL_RESOURCE_DETAILS: [
    'Material supplier',
    'Receipt due',
    'Expected receipt date',
    'Create inventory',
    'Material type',
    'Add volume',
  ],
  E_RESOURCES_DETAILS: [
    'Access provider',
    'Activation status',
    'Activation due',
    'Create inventory',
    'Material type',
    'Trial',
    'Expected activation',
    'User limit',
    'URL',
  ],
};
