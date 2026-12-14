import { v4 as uuid } from 'uuid';
import { LOCATION_NAMES, ORDER_STATUSES, POL_CREATE_INVENTORY_SETTINGS } from '../constants';
import { BasicOrderLine, NewOrder, Orders, Pieces } from '../fragments/orders';
import OrderLines from '../fragments/orders/orderLines';
import { NewOrganization, Organizations } from '../fragments/organizations';
import AddressesConfig from '../fragments/settings/tenant/addressesConfig';

export const ACQUISITION_RECORD = {
  ORGANIZATION: 'organization',
  ORDER: 'purchaseOrder',
  ORDER_LINE: 'purchaseOrderLine',
  PIECE: 'receivingPiece',
  ADDRESS: 'tenantAddress',
  INTEGRATION: 'organizationIntegration',
  INVOICE: 'invoice',
  INVOICE_LINE: 'invoiceLine',
  VOUCHER: 'voucher',
  FUND: 'fund',
  BUDGET: 'budget',
};

const RECORD = ACQUISITION_RECORD;
const ADDRESS = '100 Library Avenue';

export function createAddress(flow, label) {
  const address = { id: uuid(), name: label, address: ADDRESS };
  flow.set(RECORD.ADDRESS, address, () => AddressesConfig.deleteAddressViaApi(address));
  return AddressesConfig.createAddressViaApi(address);
}

// `key` lets one flow hold several organizations; `accounts` sets the number of vendor accounts.
export function createOrganization(
  flow,
  acquisitionUnitIds = [],
  { key = RECORD.ORGANIZATION, accounts } = {},
) {
  const defaults = NewOrganization.getDefaultOrganization(
    accounts === undefined ? undefined : { accounts },
  );
  const model = { ...defaults, acqUnitIds: acquisitionUnitIds };
  flow.set(key, model, () => Organizations.deleteOrganizationViaApi(model.id));
  return Organizations.createOrganizationViaApi(model, { returnBody: true }).then((organization) =>
    flow.set(key, organization),
  );
}

export function createOpenOrder(
  flow,
  { title, acquisitionUnitId, assignee, fundDistribution = [] },
) {
  const vendor = flow.get(RECORD.ORGANIZATION);
  return cy
    .getAcquisitionMethodsApi()
    .then(
      ({
        body: {
          acquisitionMethods: [method],
        },
      }) =>
        cy.getLocations({ query: `name=="${LOCATION_NAMES.ANNEX_UI}"` }).then((location) =>
          cy.getDefaultMaterialType().then((materialType) =>
            Orders.createOrderViaApi({
              ...NewOrder.getDefaultOrder({ vendorId: vendor.id }),
              acqUnitIds: [acquisitionUnitId],
              assignedTo: assignee,
            }).then((order) => {
              flow.set(RECORD.ORDER, order, () => Orders.deleteOrderViaApi(order.id, false));
              return OrderLines.createOrderLineViaApi(
                BasicOrderLine.getDefaultOrderLine({
                  acquisitionMethod: method.id,
                  title,
                  specialLocationId: location.id,
                  specialMaterialTypeId: materialType.id,
                  createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
                  purchaseOrderId: order.id,
                  fundDistribution,
                }),
              );
            }),
          ),
        ),
    )
    .then((line) => {
      flow.set(RECORD.ORDER_LINE, line, () =>
        Pieces.getOrderPiecesViaApi({ query: `poLineId=="${line.id}"` }).then(({ pieces }) => {
          pieces.forEach(({ id }) => Pieces.deleteOrderPieceViaApi(id));
          return OrderLines.deleteOrderLineViaApi(line.id, false);
        }),
      );
      const order = flow.get(RECORD.ORDER);
      return Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
    });
}
