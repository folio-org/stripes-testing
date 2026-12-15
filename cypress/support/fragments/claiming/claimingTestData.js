import { v4 as uuid } from 'uuid';

import {
  FTP_PROTOCOLS,
  LOCATION_NAMES,
  ORDER_STATUSES,
  ORGANIZATION_INTEGRATION_CONFIG,
  POL_CREATE_INVENTORY_SETTINGS,
  RECEIVING_PIECE_STATUSES,
} from '../../constants';
import Claiming from './claiming';
import { Exports } from '../exportManager';
import { BasicOrderLine, NewOrder, Orders, Pieces } from '../orders';
import OrderLines from '../orders/orderLines';
import { Integrations, Organizations } from '../organizations';
import Receiving from '../receiving/receiving';
import Users from '../users/users';
import getRandomPostfix from '../../utils/stringTools';
import { assignUserToAcquisitionUnit } from '../../utils/acquisitionUnitsFlow';
import { createOrganization } from '../../utils/acquisitionRecordsFlow';

const { EXPORT_TYPES, FILE_FORMATS, INTEGRATION_TYPES, TRANSMISSION_METHODS } =
  ORGANIZATION_INTEGRATION_CONFIG;

// Context keys shared by the helpers below. Specs spread them into their own `R` key map.
const KEYS = {
  LOCALE: 'locale',
  ADMIN: 'admin',
  LOCATION: 'location',
  MATERIAL_TYPE: 'materialType',
  ACQ_METHOD: 'acquisitionMethod',
  TAG: 'tag',
  USER: 'user',
};

/**
 * Shared API setup for Claiming specs. Every helper takes an `ExecutionFlowManager` and
 * registers cleanup when the entity is stored, so cleanup runs in reverse dependency order after
 * both passing and failing tests. Acquisition units and organizations come from the shared
 * flows (`utils/acquisitionUnitsFlow.js`, `utils/acquisitionRecordsFlow.js`).
 */
const ClaimingTestData = {
  KEYS,

  /** Tenant locale, admin user, location, material type, acquisition method and a run tag. */
  loadReferenceData(flow, tagLabel) {
    cy.getTenantLocaleApi().then((locale) => flow.set(KEYS.LOCALE, locale));
    cy.getAdminUserDetails().then((admin) => flow.set(KEYS.ADMIN, admin));
    cy.getLocations({ query: `name="${LOCATION_NAMES.ANNEX_UI}"` }).then((location) =>
      flow.set(KEYS.LOCATION, location),
    );
    cy.getDefaultMaterialType().then((materialType) => flow.set(KEYS.MATERIAL_TYPE, materialType));
    cy.getAcquisitionMethodsApi().then(({ body: { acquisitionMethods } }) => {
      flow.set(KEYS.ACQ_METHOD, acquisitionMethods[0]);
    });
    // Isolation: a run-specific tag keeps only this test's pieces in the shared tenant list
    return cy
      .createTagApi({ label: tagLabel })
      .then((tagId) => flow.set(KEYS.TAG, tagLabel, () => cy.deleteTagApi(tagId, true)));
  },

  /** Temporary user with the given capabilities (GUI permission names). */
  createUser(flow, permissions) {
    return cy
      .createTempUser(permissions)
      .then((user) => flow.set(KEYS.USER, user, ({ userId }) => Users.deleteViaApi(userId)));
  },

  /** Adds the admin user to the acquisition units stored under `unitKeys`. */
  assignAdminToAcquisitionUnits(flow, unitKeys) {
    return unitKeys.reduce(
      (chain, unitKey) =>
        chain.then(() =>
          assignUserToAcquisitionUnit(flow, `${unitKey}Admin`, flow.get(KEYS.ADMIN).id, unitKey),
        ),
      cy.wrap(null),
    );
  },

  /** Active vendor (with one account) and its claiming integration, "File download", CSV. */
  createOrganizationWithClaimingIntegration(
    flow,
    { organizationKey, integrationKey, acqUnitIds = [] },
  ) {
    return createOrganization(flow, acqUnitIds, { key: organizationKey, accounts: 1 }).then(() => {
      const config = Integrations.getDefaultIntegration({
        acqMethodId: flow.get(KEYS.ACQ_METHOD).id,
        integrationType: INTEGRATION_TYPES.CLAIMING,
        type: EXPORT_TYPES.CLAIMS,
        vendorId: flow.get(organizationKey).id,
        fileFormat: FILE_FORMATS.CSV,
        transmissionMethod: TRANSMISSION_METHODS.FILE_DOWNLOAD,
        ediFtp: { ftpFormat: FTP_PROTOCOLS.SFTP },
      });

      return Integrations.createIntegrationViaApi(config)
        .then(() => Integrations.getIntegrationConfigViaApi(config.id))
        .then((integration) =>
          flow.set(
            integrationKey,
            {
              ...integration,
              integrationName:
                integration.exportTypeSpecificParameters.vendorEdiOrdersExportConfig.configName,
            },
            ({ id }) => Integrations.deleteIntegrationViaApi(id, { failOnStatusCode: false }),
          ),
        );
    });
  },

  createOrder(flow, key, vendorId) {
    return Orders.createOrderViaApi(NewOrder.getDefaultOrder({ vendorId })).then((order) =>
      flow.set(key, order, ({ id }) => Orders.deleteOrderViaApi(id, false)),
    );
  },

  /**
   * Physical PO line: "Claiming active" checked, "Claiming interval" 1, "Receiving workflow" =
   * "Synchronized order and receipt quantity" (checkinItems=false), "Create inventory" = Instance,
   * Holding, Item. Currency comes from the tenant locale; quantity is explicit. The run tag keeps
   * the line apart from other data in the shared tenant.
   */
  createOrderLine(flow, { orderKey, orderLineKey, organizationKey, title, quantity }) {
    const organization = flow.get(organizationKey);
    const location = flow.get(KEYS.LOCATION);

    return OrderLines.createOrderLineViaApi({
      ...BasicOrderLine.defaultOrderLine,
      id: uuid(),
      purchaseOrderId: flow.get(orderKey).id,
      titleOrPackage: title || `AT_${orderLineKey}_${getRandomPostfix()}`,
      acquisitionMethod: flow.get(KEYS.ACQ_METHOD).id,
      checkinItems: false,
      claimingActive: true,
      claimingInterval: 1,
      cost: {
        listUnitPrice: 10,
        currency: flow.get(KEYS.LOCALE).currency,
        quantityPhysical: quantity,
      },
      locations: [{ locationId: location.id, quantity, quantityPhysical: quantity }],
      physical: {
        createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
        materialType: flow.get(KEYS.MATERIAL_TYPE).id,
        materialSupplier: organization.id,
        volumes: [],
      },
      tags: { tagList: [flow.get(KEYS.TAG)] },
      vendorDetail: {
        instructions: organization.id,
        vendorAccount: organization.accounts[0].accountNo,
        referenceNumbers: [],
      },
    }).then((orderLine) =>
      flow.set(orderLineKey, orderLine, ({ id }) => ClaimingTestData.deleteOrderLineWithPieces(id)),
    );
  },

  deleteOrderLineWithPieces(orderLineId) {
    Pieces.getOrderPiecesViaApi({ query: `poLineId=="${orderLineId}"` })
      .then(({ pieces }) => {
        pieces.forEach((piece) => Pieces.deleteOrderPieceViaApi(piece.id, false));
      })
      .then(() => OrderLines.deleteOrderLineViaApi(orderLineId, false));
  },

  openOrder(flow, key) {
    return Orders.updateOrderViaApi({ ...flow.get(key), workflowStatus: ORDER_STATUSES.OPEN })
      .then(() => Orders.getOrderByIdViaApi(flow.get(key).id))
      .then((order) => flow.set(key, order));
  },

  /** Marks every piece of the PO line as Late; pieces get the given "Display summary" in order. */
  markPiecesLate(orderLineId, displaySummaries) {
    return Receiving.getPiecesViaApi(orderLineId).then((pieces) => {
      const updates = pieces.map((piece, index) =>
        Pieces.updateOrderPieceViaApi({
          ...piece,
          displaySummary: displaySummaries[index],
          receivingStatus: RECEIVING_PIECE_STATUSES.LATE,
        }),
      );

      return cy.wrap(Promise.all(updates));
    });
  },

  /** Equivalent of "Receiving" -> edit title -> select acquisition units. */
  assignAcquisitionUnitsToTitle(orderLineId, acquisitionUnitIds) {
    return Receiving.getTitleByPoLineIdViaApi(orderLineId).then((title) =>
      Receiving.updateTitleViaApi({ ...title, acqUnitIds: acquisitionUnitIds }),
    );
  },

  /** Logs in the stored user (no `path`: the app is opened from the top menu). */
  loginAsUser(flow) {
    Claiming.interceptGetClaimingPieces();
    Organizations.interceptGetOrganizations();
    Exports.interceptGetExportJobs();
    Exports.interceptGetExportConfigs();
    const { username, password } = flow.get(KEYS.USER);

    return cy.login(username, password);
  },
};

export default ClaimingTestData;
