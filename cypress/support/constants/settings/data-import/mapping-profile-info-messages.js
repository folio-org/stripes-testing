import { ORDER_LINE_ACCORDION_NAMES } from '../../orders/order-line';

// Accordions of the field mapping profile form for the "Item" record type
export const ITEM_MAPPING_PROFILE_ACCORDION_NAMES = {
  ITEM_DATA: 'Item data',
  LOAN_AND_AVAILABILITY: 'Loan and availability',
};

const REQUIRED_PHYSICAL_ORDER_FORMAT =
  'Required when Order format is Physical resource, P/E mix, or Other';
const REQUIRED_ELECTRONIC_ORDER_FORMAT =
  'Required when Order format is Electronic resource or P/E mix';
const REQUIRED_CREATE_INVENTORY_HOLDINGS =
  'Required when Create inventory is Instance, holdings, item or Instance, holdings';
const REQUIRED_MATERIAL_TYPE_INVENTORY = 'Create inventory is Instance, holdings, item';
const CREATE_INVENTORY_PENDING_OPEN_ORDER_INFO =
  'When import job creates a Pending order, this field controls the Inventory record requirements when the PO is opened via the Orders app. ' +
  'When import job creates an Open order, this field reflects the Inventory record requirements that were included as actions in the Data Import job profile';
const REQUIRED_WHEN_CREATING_ITEM = 'Required when creating Item';

// Text of the info icons (popovers) on the "Order" field mapping profile form
export const ORDER_MAPPING_PROFILE_INFO_MESSAGES = {
  [ORDER_LINE_ACCORDION_NAMES.COST_DETAILS]: [
    { field: 'Physical unit price', message: REQUIRED_PHYSICAL_ORDER_FORMAT },
    { field: 'Quantity physical', message: REQUIRED_PHYSICAL_ORDER_FORMAT },
    { field: 'Electronic unit price', message: REQUIRED_ELECTRONIC_ORDER_FORMAT },
    { field: 'Quantity electronic', message: REQUIRED_ELECTRONIC_ORDER_FORMAT },
  ],
  [ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION]: [
    { field: 'Fund ID', message: 'Required when assigning Fund distribution' },
    {
      field: 'Expense class',
      message: 'Required when assigned Fund has one or more Expense classes',
    },
    { field: 'Value', message: 'Required when assigning Fund distribution' },
  ],
  [ORDER_LINE_ACCORDION_NAMES.LOCATION]: [
    { field: 'Name (code)', message: REQUIRED_CREATE_INVENTORY_HOLDINGS },
    {
      field: 'Quantity physical',
      message: `${REQUIRED_CREATE_INVENTORY_HOLDINGS}; and Order format is Physical resource, P/E mix, or Other`,
    },
    {
      field: 'Quantity electronic',
      message: `${REQUIRED_CREATE_INVENTORY_HOLDINGS}; and Order format is Electronic resource or P/E mix`,
    },
  ],
  [ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS]: [
    {
      field: 'Create inventory',
      message: `${REQUIRED_PHYSICAL_ORDER_FORMAT}. ${CREATE_INVENTORY_PENDING_OPEN_ORDER_INFO}`,
    },
    {
      field: 'Material type',
      message: `${REQUIRED_PHYSICAL_ORDER_FORMAT}; and ${REQUIRED_MATERIAL_TYPE_INVENTORY}`,
    },
  ],
  [ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS]: [
    {
      field: 'Create inventory',
      message: `${REQUIRED_ELECTRONIC_ORDER_FORMAT}. ${CREATE_INVENTORY_PENDING_OPEN_ORDER_INFO}`,
    },
    {
      field: 'Material type',
      message: `${REQUIRED_ELECTRONIC_ORDER_FORMAT}; and ${REQUIRED_MATERIAL_TYPE_INVENTORY}`,
    },
  ],
};

// Text of the info icons (popovers) on the "Item" field mapping profile form
export const ITEM_MAPPING_PROFILE_INFO_MESSAGES = {
  [ITEM_MAPPING_PROFILE_ACCORDION_NAMES.ITEM_DATA]: [
    { field: 'Material type', message: REQUIRED_WHEN_CREATING_ITEM },
  ],
  [ITEM_MAPPING_PROFILE_ACCORDION_NAMES.LOAN_AND_AVAILABILITY]: [
    { field: 'Permanent loan type', message: REQUIRED_WHEN_CREATING_ITEM },
    { field: 'Status', message: REQUIRED_WHEN_CREATING_ITEM },
  ],
};
