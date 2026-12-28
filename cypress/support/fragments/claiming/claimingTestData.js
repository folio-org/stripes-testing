import { v4 as uuid } from 'uuid';
import { recurse } from 'cypress-recurse';

import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  FTP_PROTOCOLS,
  LOCATION_NAMES,
  ORDER_STATUSES,
  ORGANIZATION_INTEGRATION_CONFIG,
  POL_CREATE_INVENTORY_SETTINGS,
  RECEIVING_PIECE_STATUSES,
} from '../../constants';
import Claiming from './claiming';
import { Exports } from '../exportManager';
import { InventoryHoldings, InventoryItems } from '../inventory';
import InventoryInstance from '../inventory/inventoryInstance';
import { BasicOrderLine, NewOrder, Orders, Pieces } from '../orders';
import OrderLines from '../orders/orderLines';
import { Integrations, Organizations } from '../organizations';
import Receiving from '../receiving/receiving';
import Users from '../users/users';
import OrderStorageSettings from '../orders/orderStorageSettings';
import Tenant from '../../tenant';
import { OrderLinesLimit } from '../settings/orders';
import getRandomPostfix from '../../utils/stringTools';
import temporaryStaffUser from '../../utils/temporaryStaffUser';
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
  POL_LIMIT: 'polLimit',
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
    cy.getAcquisitionMethodsApi({
      query: `value=="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
    }).then(({ body: { acquisitionMethods } }) => {
      expect(acquisitionMethods, 'acquisition method').to.have.lengthOf(1);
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

  /**
   * Creates the actor from the explicit TestRail Eureka capability sets. Register the cleanup before
   * provisioning so a partially created user cannot survive a failed capability assignment.
   */
  createUserWithCapabilitySets(flow, capabilitySets) {
    const staff = temporaryStaffUser({ capabilitySets, emailDomain: 'example.invalid' });
    flow.toCleanup(KEYS.USER, () => staff.cleanup());
    expect(Cypress.env('runAsAdmin'), 'restricted test user must not be admin').to.equal(false);
    return staff.create().then((user) => flow.set(KEYS.USER, user));
  },

  /**
   * The case requires at least two lines per purchase order. Leave an already valid tenant setting
   * alone; otherwise record the original before changing it.
   */
  ensureMultipleOrderLinesAllowed(flow) {
    return OrderLinesLimit.getPOLLimit().then((settings) => {
      expect(settings, 'unique PO lines limit record').to.have.length.of.at.most(1);
      const original = settings[0];
      if (Number(original?.value) > 1) return;
      const temporaryId = original?.id || uuid();
      const value = '2';
      const change = { original, temporaryId, value };
      flow.set(KEYS.POL_LIMIT, change);
      const write = original
        ? OrderLinesLimit.updatePOLLimit({ ...original, value })
        : OrderStorageSettings.createSettingViaApi({
            id: temporaryId,
            key: 'poLines-limit',
            value,
          });
      return write
        .then(() => OrderStorageSettings.getSettingsViaApi({ id: temporaryId }))
        .then((written) => {
          expect(written.value, 'test-written PO lines limit').to.equal(value);
          change.written = written;
        });
    });
  },

  /** Restore only the test-owned write, using its current optimistic-lock version. Failures are
   * recorded for assertion after independent fixture cleanup, never preventing other deletions.
   */
  restoreOrderLinesLimit(flow, errors) {
    const change = flow.get(KEYS.POL_LIMIT);
    if (!change) return;
    const { original, temporaryId, value, written } = change;
    const path = `orders-storage/settings/${temporaryId}`;
    const request = (method, body) =>
      cy.okapiRequest({
        method,
        path,
        ...(body ? { body } : {}),
        failOnStatusCode: false,
        isDefaultSearchParamsRequired: false,
      });
    return request('GET').then(({ status, body: current }) => {
      if (!original && status === 404) return;
      if (original && status === 200 && current.value === original.value) return;
      if (
        status !== 200 ||
        current.id !== temporaryId ||
        current.key !== 'poLines-limit' ||
        current.value !== value ||
        !written ||
        current._version !== written._version ||
        current.metadata?.updatedDate !== written.metadata?.updatedDate ||
        current.metadata?.updatedByUserId !== written.metadata?.updatedByUserId
      ) {
        errors.push(`PO lines limit: test-written record changed (HTTP ${status})`);
        return;
      }
      return request(
        original ? 'PUT' : 'DELETE',
        original ? { ...current, value: original.value } : undefined,
      )
        .then(({ status: restored }) => {
          if (restored !== 204) errors.push(`PO lines limit: restore HTTP ${restored}`);
          return request('GET');
        })
        .then(({ status: verified, body: stored }) => {
          if (original ? verified !== 200 || stored.value !== original.value : verified !== 404)
            errors.push(`PO lines limit: readback HTTP ${verified}`);
        });
    });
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
        ediSchedule: {
          enableScheduledExport: false,
          scheduleParameters: {
            schedulePeriod: 'DAY',
            scheduleFrequency: 1,
            scheduleTime: '00:00:00',
          },
        },
      });

      // Register integration and export-job cleanup before the call; a second GET is not needed
      // to know which generated config belongs to this run.
      flow.toCleanup(integrationKey, () =>
        Integrations.deleteIntegrationViaApi(config.id, { failOnStatusCode: false }),
      );
      flow.toCleanup(`${integrationKey}Jobs`, () =>
        ClaimingTestData.deleteClaimingJobs(flow.get(organizationKey).id),
      );

      return Integrations.createIntegrationViaApi(config)
        .then(() => Integrations.getIntegrationConfigViaApi(config.id))
        .then((integration) =>
          flow.set(integrationKey, {
            ...integration,
            integrationName:
              integration.exportTypeSpecificParameters.vendorEdiOrdersExportConfig.configName,
          }),
        );
    });
  },

  /** Delete only claims export jobs for this newly created vendor, before removing its config. */
  deleteClaimingJobs(vendorId) {
    return Exports.getExportJobsViaApi({
      query: `(type=="${EXPORT_TYPES.CLAIMS}" and jsonb.exportTypeSpecificParameters.vendorEdiOrdersExportConfig.vendorId=="${vendorId}")`,
      limit: 100,
    }).then(({ jobRecords }) => {
      jobRecords.forEach(({ id }) => {
        // QA may keep completed jobs immutable (DELETE can report 404 while GET still exists).
        // Never fail cleanup of the integration/vendor/user merely because its job is retained.
        cy.okapiRequest({
          method: 'DELETE',
          path: `data-export-spring/jobs/${id}`,
          failOnStatusCode: false,
          isDefaultSearchParamsRequired: false,
        }).then(({ status }) => {
          cy.okapiRequest({
            path: `data-export-spring/jobs/${id}`,
            failOnStatusCode: false,
            isDefaultSearchParamsRequired: false,
          }).then(({ status: remaining }) => {
            if (remaining !== 404)
              cy.task(
                'log',
                `Claiming job ${id} retained: DELETE HTTP ${status}, GET HTTP ${remaining}`,
              );
          });
        });
      });
    });
  },

  createOrder(flow, key, vendorId) {
    const model = NewOrder.getDefaultOrder({ vendorId });
    flow.set(key, model, ({ id }) => Orders.deleteOrderViaApi(id, false));
    return Orders.createOrderViaApi(model).then((order) => flow.set(key, order));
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

    const model = {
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
      locations: [
        {
          locationId: location.id,
          quantity,
          quantityPhysical: quantity,
          ...(Cypress.env('ecsEnabled') ? { tenantId: Tenant.get() } : {}),
        },
      ],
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
    };
    flow.set(orderLineKey, model, ({ id }) =>
      ClaimingTestData.deleteOrderLineWithPieces(id, flow.get(orderLineKey)?.instanceId),
    );
    return OrderLines.createOrderLineViaApi(model).then((orderLine) =>
      flow.set(orderLineKey, orderLine),
    );
  },

  /**
   * Removes the line and its automatically generated Inventory hierarchy. The instance id is
   * obtained only from the line this fixture created, never by a generic title search.
   */
  deleteOrderLineWithPieces(orderLineId, generatedInstanceId) {
    // Send only the ownership query: the default all-records query must not participate in cleanup.
    const findOwned = (path, collection, link, id) =>
      cy
        .okapiRequest({
          path,
          searchParams: { query: `${link}=="${id}"`, limit: 100 },
          isDefaultSearchParamsRequired: false,
        })
        .then(({ body }) => {
          const records = body[collection];
          expect(records, `${collection} returned for cleanup`).to.be.an('array');
          expect(
            records.every((record) => record[link] === id),
            `exact ${link} ownership`,
          ).to.equal(true);
          expect(body.totalRecords, `complete ${collection} cleanup scope`).to.equal(
            records.length,
          );
          return records;
        });

    return findOwned('orders/order-lines', 'poLines', 'id', orderLineId).then(([line]) => {
      if (!line) return;
      return Pieces.getOrderPiecesViaApi({ query: `poLineId=="${orderLineId}"` })
        .then(({ pieces }) => {
          pieces.forEach((piece) => Pieces.deleteOrderPieceViaApi(piece.id));
        })
        .then(() => OrderLines.deleteOrderLineViaApi(orderLineId, false))
        .then(() => {
          const instanceId = line.instanceId || generatedInstanceId;
          if (!instanceId) return;
          return findOwned(
            'holdings-storage/holdings',
            'holdingsRecords',
            'instanceId',
            instanceId,
          ).then((holdings) => {
            holdings.forEach(({ id: holdingId }) => {
              findOwned('inventory/items', 'items', 'holdingsRecordId', holdingId)
                .then((items) => items.forEach(({ id }) => InventoryItems.deleteItemViaApi(id)))
                .then(() => InventoryHoldings.deleteHoldingRecordViaApi(holdingId));
            });
            cy.then(() => InventoryInstance.deleteInstanceViaApi(instanceId));
          });
        });
    });
  },

  openOrder(flow, key) {
    const orderId = flow.get(key).id;
    // Unopen before cleaning the lines. This also handles a successful PUT followed by a failed GET.
    flow.toCleanup(`${key}Open`, () =>
      Orders.getOrdersApi({ query: `id=="${orderId}"` }).then(([order]) => {
        if (order?.workflowStatus === ORDER_STATUSES.OPEN) {
          return Orders.updateOrderViaApi(
            { ...order, workflowStatus: ORDER_STATUSES.PENDING },
            true,
            false,
          );
        }
      }),
    );
    return Orders.updateOrderViaApi({ ...flow.get(key), workflowStatus: ORDER_STATUSES.OPEN })
      .then(() => Orders.getOrderByIdViaApi(orderId))
      .then((order) => flow.set(key, order))
      .then(() => {
        // Keep the post-opening PO-line models for cleanup of generated inventory.
        Object.entries(flow.ctx())
          .filter(([, value]) => value?.purchaseOrderId === orderId)
          .forEach(([lineKey, { id }]) => {
            OrderLines.getOrderLineByIdViaApi(id).then((line) => flow.set(lineKey, line));
          });
      });
  },

  /**
   * Waits for precisely the expected pieces from opening the PO, fills their display summaries,
   * and uses the same batch-status API as Mark late to produce a real admin status-log entry.
   */
  markPiecesLate(orderLineId, displaySummaries) {
    return recurse(
      () => Receiving.getPiecesViaApi(orderLineId),
      (pieces) => pieces.length === displaySummaries.length,
      {
        delay: 500,
        timeout: 60_000,
        error: 'Opened PO line did not produce the expected piece count',
      },
    )
      .then((pieces) => {
        pieces.forEach((piece, index) => {
          Pieces.updateOrderPieceViaApi({
            ...piece,
            displaySummary: displaySummaries[index],
            ...(Cypress.env('ecsEnabled') ? { receivingTenantId: Tenant.get() } : {}),
          });
        });
        return cy.then(() =>
          Pieces.updateOrderPiecesStatusesBatchViaApi({
            pieceIds: pieces.map(({ id }) => id),
            receivingStatus: RECEIVING_PIECE_STATUSES.LATE,
          }),
        );
      })
      .then(() => Receiving.getPiecesViaApi(orderLineId))
      .then((pieces) => {
        expect(
          pieces.map(({ displaySummary }) => displaySummary),
          'created pieces',
        ).to.have.members(displaySummaries);
        pieces.forEach(({ receivingStatus, receivingTenantId }) => {
          expect(receivingStatus).to.equal(RECEIVING_PIECE_STATUSES.LATE);
          if (Cypress.env('ecsEnabled'))
            expect(
              receivingTenantId,
              'piece receiving tenant for consortium item enrichment',
            ).to.equal(Tenant.get());
        });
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
