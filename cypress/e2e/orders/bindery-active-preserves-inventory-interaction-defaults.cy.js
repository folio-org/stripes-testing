import uuid from 'uuid';
import { Pane, Section, Selection, SelectionList, including } from '../../../interactors';
import {
  ACQUISITION_METHOD_NAMES,
  API_PATH,
  COMMON_BUTTON_LABELS,
  MATERIAL_TYPE_NAMES,
  ORDER_FORMAT_NAMES,
  ORDER_FORMAT_VALUES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  POL_CREATE_INVENTORY_SETTINGS_VIEW,
  POLINE_DETAILS_FIELDS,
  RECEIVING_WORKFLOW_NAMES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import NewOrder from '../../support/fragments/orders/newOrder';
import OrderDetails from '../../support/fragments/orders/orderDetails';
import OrderLineDetails from '../../support/fragments/orders/orderLineDetails';
import OrderLineEditForm, {
  orderLineFields,
  physicalResourceDetailsFields,
} from '../../support/fragments/orders/orderLineEditForm';
import Orders from '../../support/fragments/orders/orders';
import OrderStorageSettings from '../../support/fragments/orders/orderStorageSettings';
import NewOrganization from '../../support/fragments/organizations/newOrganization';
import Organizations from '../../support/fragments/organizations/organizations';
import InventoryInteractions from '../../support/fragments/settings/orders/inventoryInteractions';
import OrderLinesLimit from '../../support/fragments/settings/orders/orderLinesLimit';
import OrderTemplates from '../../support/fragments/settings/orders/orderTemplates';
import Locations from '../../support/fragments/settings/tenant/location-setup/locations';
import TopMenu from '../../support/fragments/topMenu';
import getRandomPostfix from '../../support/utils/stringTools';
import temporaryStaffUser from '../../support/utils/temporaryStaffUser';

const CASE_ID = 'C1574531';
const PHYSICAL_FORMAT = ORDER_FORMAT_NAMES.PHYSICAL_RESOURCE;
const MIX_FORMAT = ORDER_FORMAT_NAMES.PE_MIX;
const INVENTORY = POL_CREATE_INVENTORY_SETTINGS_VIEW;
const INDEPENDENT = RECEIVING_WORKFLOW_NAMES.INDEPENDENT_ORDER_AND_RECEIPT_QUANTITY;
const QUANTITY = '1';
const UNIT_PRICE = '10';
const MATERIAL_TYPE = MATERIAL_TYPE_NAMES.BOOK;
const ACQUISITION_METHOD = ACQUISITION_METHOD_NAMES.DEPOSITORY;
const SAVE = COMMON_BUTTON_LABELS.SAVE_AND_CLOSE;
const editPane = Pane({ id: 'pane-poLineForm' });
const electronicResourceDetails = Section({ id: 'order-lines-details' }).find(
  Section({ id: 'eresources' }),
);

function log(message) {
  cy.task('log', `${CASE_ID} ${message}`);
}

function step(number, description, action) {
  log(`Step ${number}. ${description}`);
  action();
}

/** Capture persisted ownership data, including any server-issued optimistic-lock version. */
function settingFingerprint({ id, key, value, _version, version, metadata }) {
  return { id, key, value, _version, version, metadata };
}

/**
 * Apply one tenant-local setting only when its required value differs. Register the original
 * record before writing, and capture the exact resulting server version and metadata. This
 * distinguishes our write from a concurrent edit that happens to leave the same value.
 */
function configureSetting(settings, key, requiredValue, changes) {
  expect(settings, `${key} settings`).to.have.length.of.at.most(1);
  const original = settings[0];
  const value = requiredValue(original?.value);

  if (original?.value === value) return undefined;

  const id = original?.id ?? uuid();
  const change = { original, id, key, value };
  changes.push(change);
  const write = original
    ? OrderStorageSettings.updateSettingViaApi({ ...original, value })
    : OrderStorageSettings.createSettingViaApi({ id, key, value });
  return write
    .then(() => OrderStorageSettings.getSettingsViaApi({ id }))
    .then((actual) => {
      expect(actual, `persisted ${key} mutation`).to.include({ id, key, value });
      change.written = settingFingerprint(actual);
    });
}

/** Restore only our verified write, with one guarded retry of an optimistic-lock conflict. */
function restoreSettings(changes, errors) {
  [...changes].reverse().forEach(({ id, key, original, written }) => {
    const path = `${API_PATH.ORDERS_STORAGE_SETTINGS}/${id}`;
    const request = (method, body) =>
      cy.okapiRequest({
        method,
        path,
        ...(body ? { body } : {}),
        failOnStatusCode: false,
        isDefaultSearchParamsRequired: false,
      });

    const isRestored = ({ status, body }) =>
      original
        ? status === 200 && body.id === id && body.key === key && body.value === original.value
        : status === 404;
    const restore = (remainingRetries) =>
      request('GET').then((currentResponse) => {
        if (isRestored(currentResponse)) return undefined;
        const { status, body: current } = currentResponse;
        // Fail closed if our post-write readback was interrupted or another write intervened.
        // Even if the value is still identical, different version/metadata means ownership changed.
        if (
          status !== 200 ||
          !written ||
          !Cypress._.isEqual(settingFingerprint(current), written)
        ) {
          errors.push(
            `${key}: current record differs from the verified test write (HTTP ${status})`,
          );
          return undefined;
        }
        return request(
          original ? 'PUT' : 'DELETE',
          original ? { ...current, value: original.value } : undefined,
        ).then(({ status: restored }) => {
          // Refresh the server version and re-prove exact ownership before a single retry.
          if (restored === 409 && remainingRetries) return restore(remainingRetries - 1);
          if (restored !== 204) errors.push(`${key}: restore/delete HTTP ${restored}`);
          return request('GET').then((verified) => {
            if (!isRestored(verified))
              errors.push(`${key}: restore readback failed (HTTP ${verified.status})`);
          });
        });
      });
    restore(1);
  });
}

function addLine() {
  Orders.createPOLineViaActions({ waitMs: 0 });
  cy.expect(editPane.has({ titleLabel: 'Add PO line' }));
}

function editLine(polNumber) {
  OrderLineDetails.openOrderLineEditForm();
  cy.expect(editPane.has({ titleLabel: `Edit - ${polNumber}` }));
}

function selectFormat(format) {
  cy.do(orderLineFields.orderFormat.choose(format));
}

function checkWorkflow(checked) {
  OrderLineEditForm.checkOrderLineDetailsSection([
    { label: 'binderyActive', conditions: { checked } },
    { label: 'checkinItems', conditions: { checkedOptionText: INDEPENDENT, disabled: checked } },
  ]);
}

function checkPhysicalInventory(value, disabled, materialRequired) {
  OrderLineEditForm.checkPhysicalResourceDetailsSection([
    { label: 'createInventory', conditions: { checkedOptionText: value, disabled } },
    { label: 'materialType', conditions: { required: materialRequired } },
  ]);
}

function checkElectronicInventory() {
  OrderLineEditForm.checkEResourcesDetailsSection([
    {
      label: 'createInventory',
      conditions: { checkedOptionText: INVENTORY.INSTANCE, disabled: false },
    },
  ]);
}

function checkBinderyPhysical() {
  checkWorkflow(true);
  checkPhysicalInventory(INVENTORY.INSTANCE_HOLDING_ITEM, true, true);
}

function fillLineRequiredFields(title, mix = false) {
  OrderLineEditForm.fillItemDetails({ title });
  OrderLineEditForm.fillPoLineDetails({ acquisitionMethod: ACQUISITION_METHOD });
  OrderLineEditForm.fillCostDetails({
    physicalUnitPrice: UNIT_PRICE,
    quantityPhysical: QUANTITY,
    ...(mix ? { electronicUnitPrice: UNIT_PRICE, quantityElectronic: QUANTITY } : {}),
  });
}

function addLocation(location, mix = false) {
  OrderLineEditForm.clickAddLocationButton();
  // ECS renders a required affiliation field before its location selector becomes enabled.
  // The precondition reads the location in the central tenant; select that same affiliation.
  const locationSection = editPane.find(Section({ id: 'location' }));
  if (Cypress.env('ecsEnabled')) {
    // Use the visible FieldSelection label, not a generated input ID: this is a Stripes
    // Selection, whose control ID is not necessarily the Final Form field name.
    const affiliation = locationSection.find(Selection(including('Affiliation')));
    cy.expect(affiliation.exists());
    cy.do(affiliation.open());
    cy.do(SelectionList().select(location.affiliation));
    // Selection.singleValue reads only the displayed selected label, unlike the button's
    // full textContent (which also includes accessibility text).
    cy.expect(affiliation.has({ singleValue: location.affiliation }));
  }
  const locationSelector = locationSection.find(Selection(including('Name (code)')));
  cy.expect(locationSelector.has({ disabled: false }));
  const locationLabel = `${location.name} (${location.code})`;
  if (Cypress.env('ecsEnabled')) {
    cy.do(locationSelector.open());
    cy.do(SelectionList().select(locationLabel));
  } else {
    // The lookup writes the location ID into the PO line form, not just its display label.
    OrderLineEditForm.clickLocationLookUpButton().selectLocation(location.name);
  }
  cy.expect(locationSelector.has({ singleValue: locationLabel }));
  OrderLineEditForm.fillLocationDetails([
    { quantityPhysical: QUANTITY, ...(mix ? { quantityElectronic: QUANTITY } : {}) },
  ]);
}

function fillMaterialType() {
  cy.do(physicalResourceDetailsFields.materialType.choose(MATERIAL_TYPE));
}

function verifySavedLine({ title, polNumber, location, mix = false }) {
  OrderLineDetails.waitLoading(0);
  OrderLineDetails.verifyLinesDetailTitle(`PO Line details - ${polNumber}`);
  OrderLineDetails.checkOrderLineDetails({
    itemDetails: [{ key: POLINE_DETAILS_FIELDS.TITLE, value: title }],
    poLineInformation: [
      { key: POLINE_DETAILS_FIELDS.ACQUISITION_METHOD, value: ACQUISITION_METHOD },
      { key: POLINE_DETAILS_FIELDS.ORDER_FORMAT, value: mix ? MIX_FORMAT : PHYSICAL_FORMAT },
      {
        key: POLINE_DETAILS_FIELDS.BINDERY_ACTIVE,
        value: { checked: true, disabled: true },
        checkbox: true,
      },
      { key: POLINE_DETAILS_FIELDS.RECEIVING_WORKFLOW, value: INDEPENDENT },
    ],
    costDetails: [
      { key: POLINE_DETAILS_FIELDS.PHYSICAL_UNIT_PRICE, value: '10.00' },
      { key: POLINE_DETAILS_FIELDS.QUANTITY_PHYSICAL, value: QUANTITY },
      ...(mix
        ? [
            { key: POLINE_DETAILS_FIELDS.ELECTRONIC_UNIT_PRICE, value: '10.00' },
            { key: POLINE_DETAILS_FIELDS.QUANTITY_ELECTRONIC, value: QUANTITY },
          ]
        : []),
    ],
    physicalResourceDetails: [
      { key: POLINE_DETAILS_FIELDS.CREATE_INVENTORY, value: INVENTORY.INSTANCE_HOLDING_ITEM },
      { key: POLINE_DETAILS_FIELDS.MATERIAL_TYPE, value: MATERIAL_TYPE },
    ],
    locationDetails: {
      locations: [
        [
          { key: POLINE_DETAILS_FIELDS.LOCATION_NAME, value: location.name },
          { key: POLINE_DETAILS_FIELDS.QUANTITY_PHYSICAL, value: QUANTITY },
          ...(mix ? [{ key: POLINE_DETAILS_FIELDS.QUANTITY_ELECTRONIC, value: QUANTITY }] : []),
        ],
      ],
    },
  });
  if (mix) {
    OrderLineDetails.checkSectionData({
      section: electronicResourceDetails,
      details: [{ key: POLINE_DETAILS_FIELDS.CREATE_INVENTORY, value: INVENTORY.INSTANCE }],
    });
  }
}

function saveCreatedLine(data) {
  OrderLineEditForm.clickSaveButton({ orderLineCreated: true, orderLineUpdated: false });
  verifySavedLine(data);
}

describe('Orders', () => {
  const staff = temporaryStaffUser({
    capabilitySets: [CapabilitySets.uiOrdersOrdersEdit, CapabilitySets.uiOrdersOrdersCreate],
    emailDomain: 'example.invalid',
  });
  const postfix = getRandomPostfix();
  const vendor = NewOrganization.getDefaultOrganization();
  const template = OrderTemplates.getDefaultOrderTemplate({
    additionalProperties: {
      templateName: `AT_${CASE_ID}_Template_${postfix}`,
      orderFormat: ORDER_FORMAT_VALUES.PHYSICAL_RESOURCE,
      checkinItems: true,
      details: { isBinderyActive: true },
      physical: { createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM },
    },
  });
  const orderPayloads = [
    NewOrder.getDefaultOrder({ vendorId: vendor.id }),
    { ...NewOrder.getDefaultOrder({ vendorId: vendor.id }), template: template.id },
  ];
  const orderRecords = [];
  const changedSettings = [];
  const titles = [1, 2, 3].map((number) => `AT_${CASE_ID}_POL_${number}_${postfix}`);
  let location;

  before('Prepare settings, template, pending orders and authorized user', () => {
    cy.getAdminToken();
    log('Precondition 1. Set physical and electronic inventory interaction defaults to Instance');
    InventoryInteractions.getInventoryInteractionsDefaultsSettings().then((settings) =>
      configureSetting(
        settings,
        'createInventory',
        (value) =>
          JSON.stringify({
            ...(value ? JSON.parse(value) : {}),
            physical: POL_CREATE_INVENTORY_SETTINGS.INSTANCE,
            eresource: POL_CREATE_INVENTORY_SETTINGS.INSTANCE,
          }),
        changedSettings,
      ),
    );
    log('Precondition 2. Require at least three PO lines');
    OrderLinesLimit.getPOLLimit().then((settings) =>
      configureSetting(
        settings,
        'poLines-limit',
        (value) => (Number(value) >= 3 ? value : '3'),
        changedSettings,
      ),
    );

    Locations.getViaApiAnyDefault().then((locations) => {
      expect(locations, 'active default location').not.to.be.empty;
      [location] = locations;
      if (Cypress.env('ecsEnabled')) {
        return cy
          .getConsortiaId()
          .then((consortiumId) =>
            cy.okapiRequest({
              path: `consortia/${consortiumId}/tenants`,
              searchParams: { limit: 1000 },
              isDefaultSearchParamsRequired: false,
            }),
          )
          .then(({ body: { tenants } }) => {
            const tenant = tenants.find(({ id }) => id === Cypress.env('OKAPI_TENANT'));
            expect(tenant?.name, 'affiliation of the tenant providing the location').to.be.a(
              'string',
            );
            location.affiliation = tenant.name;
          });
      }
      return undefined;
    });
    Organizations.createOrganizationViaApi(vendor);

    log('Precondition 3. Create a Physical resource order template with Bindery active');
    OrderTemplates.createOrderTemplateViaApi(template).then((created) => {
      expect(created.id).to.equal(template.id);
    });

    orderPayloads.forEach((payload, index) => {
      log(`Precondition ${index + 4}. Create pending Order #${index + 1} without PO lines`);
      Orders.createOrderViaApi(payload).then((order) => {
        expect(order.workflowStatus).to.equal(ORDER_STATUSES.PENDING);
        expect(order.compositePoLines ?? []).to.have.length(0);
        if (index === 1) expect(order.template).to.equal(template.id);
        else expect(order.template).not.to.exist;
        orderRecords.push(order);
      });
    });

    log('Precondition 6. Provision and authenticate the Orders edit/create user');
    staff.create().then(({ username, password, userId }) => {
      if (Cypress.env('ecsEnabled')) {
        // ConsortiumFieldInventory labels primary affiliations with " (Primary)". Resolve the
        // actual temporary user's membership by tenant ID, so the exact option is selected.
        cy.getConsortiaId()
          .then((consortiumId) =>
            cy.okapiRequest({
              path: `consortia/${consortiumId}/user-tenants`,
              searchParams: { userId, limit: 50 },
              isDefaultSearchParamsRequired: false,
            }),
          )
          .then(({ body: { userTenants } }) => {
            const membership = userTenants.find(
              ({ id, tenantId }) => (tenantId ?? id) === Cypress.env('OKAPI_TENANT'),
            );
            expect(membership?.isPrimary, 'central user primary affiliation').to.equal(true);
            location.affiliation = `${location.affiliation} (Primary)`;
          });
      }
      cy.login(username, password, { path: TopMenu.ordersPath, waiter: Orders.waitLoading });
    });
    cy.then(() => {
      log('Precondition 7. Open pending Order #1 in the Orders app');
      Orders.selectOrderByPONumber(orderRecords[0].poNumber);
      OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);
    });
  });

  after('Restore original tenant settings and delete only case-owned records', () => {
    cy.getAdminToken();
    log('Cleanup. Restore original inventory interactions and order line limit');
    const cleanupErrors = [];
    restoreSettings(changedSettings, cleanupErrors);

    const verifyRemoval = (label, path, deletion) =>
      deletion
        .then(({ status }) => {
          if (![204, 404].includes(status)) cleanupErrors.push(`${label}: delete HTTP ${status}`);
          return cy.okapiRequest({
            path,
            failOnStatusCode: false,
            isDefaultSearchParamsRequired: false,
          });
        })
        .then(({ status }) => {
          if (status !== 404) cleanupErrors.push(`${label}: readback HTTP ${status}`);
        });
    orderPayloads.forEach(({ id }) =>
      verifyRemoval(
        `order ${id}`,
        `orders/composite-orders/${id}`,
        Orders.deleteOrderViaApi(id, false),
      ),
    );
    verifyRemoval(
      'template',
      `orders/order-templates/${template.id}`,
      OrderTemplates.deleteOrderTemplateViaApi(template.id),
    );
    verifyRemoval(
      'vendor',
      `organizations/organizations/${vendor.id}`,
      Organizations.deleteOrganizationViaApi(vendor.id),
    );
    staff.cleanup();
    cy.then(() => expect(cleanupErrors, 'all independent cleanup results').to.be.empty);
  });

  it(
    'C1574531 Keeps Create inventory at Instance, holdings, item regardless of Bindery and format selection order (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', CASE_ID, 'nonParallel'] },
    () => {
      const firstLine = { title: titles[0], location, polNumber: `${orderRecords[0].poNumber}-1` };
      const secondLine = { title: titles[1], location, polNumber: `${orderRecords[0].poNumber}-2` };
      const templateLine = {
        title: titles[2],
        location,
        polNumber: `${orderRecords[1].poNumber}-1`,
        mix: true,
      };

      step(1, 'Open Add PO line for Order #1', addLine);

      step(2, 'Check Bindery active, then choose Physical resource', () => {
        OrderLineEditForm.clickBinderyActiveCheckbox();
        selectFormat(PHYSICAL_FORMAT);
        checkBinderyPhysical();
      });

      step(3, 'Uncheck Bindery and switch to P/E mix', () => {
        OrderLineEditForm.clickBinderyActiveCheckbox();
        selectFormat(MIX_FORMAT);
        checkWorkflow(false);
        checkPhysicalInventory(INVENTORY.INSTANCE, false, false);
        checkElectronicInventory();
      });

      step(4, 'Check Bindery again and select Physical resource', () => {
        OrderLineEditForm.clickBinderyActiveCheckbox();
        selectFormat(PHYSICAL_FORMAT);
        checkBinderyPhysical();
      });

      step(5, 'Attempt to save without material type and location', () => {
        fillLineRequiredFields(firstLine.title);
        OrderLineEditForm.clickSaveButton({ orderLineCreated: false, orderLineUpdated: false });
        cy.expect(editPane.has({ titleLabel: 'Add PO line' }));
        OrderLineEditForm.checkPhysicalResourceDetailsSection([
          { label: 'materialType', conditions: { error: 'Required!' } },
        ]);
        OrderLineEditForm.checkIsLocationRequired();
      });

      step(6, 'Provide material type and matching location quantity, then save', () => {
        fillMaterialType();
        addLocation(location);
        saveCreatedLine(firstLine);
      });

      step(7, 'Open Edit for the first PO line', () => editLine(firstLine.polNumber));

      step(8, 'Change the existing Bindery PO line to P/E mix', () => {
        selectFormat(MIX_FORMAT);
        checkBinderyPhysical();
        checkElectronicInventory();
      });

      step(9, 'Fill required physical and electronic quantity and price, then save', () => {
        // Switching an existing POL from Physical to P/E mix resets its cost inputs. Restore
        // the intended physical price/quantity as well as supplying the new electronic values.
        OrderLineEditForm.fillCostDetails({
          physicalUnitPrice: UNIT_PRICE,
          quantityPhysical: QUANTITY,
          electronicUnitPrice: UNIT_PRICE,
          quantityElectronic: QUANTITY,
        });
        OrderLineEditForm.fillLocationDetails([{ quantityElectronic: QUANTITY }]);
        OrderLineEditForm.clickSaveButton({ orderLineUpdated: true });
        verifySavedLine({ ...firstLine, mix: true });
      });

      step(10, 'Return to Order #1 and open another Add PO line form', () => {
        OrderLineDetails.backToOrderDetails();
        addLine();
      });

      step(11, 'Choose Physical resource first, then check Bindery active', () => {
        selectFormat(PHYSICAL_FORMAT);
        OrderLineEditForm.clickBinderyActiveCheckbox();
        checkBinderyPhysical();
      });

      step(12, 'Select blank format and select Physical resource again', () => {
        // FieldSelectFinal's blank option has the empty string as its actual value, not
        // the translated whitespace label. Verify clearing before selecting Physical again.
        selectFormat('');
        cy.expect(orderLineFields.orderFormat.has({ value: '' }));
        selectFormat(PHYSICAL_FORMAT);
        checkBinderyPhysical();
      });

      step(13, 'Fill required fields and save the second PO line', () => {
        fillLineRequiredFields(secondLine.title);
        fillMaterialType();
        addLocation(location);
        saveCreatedLine(secondLine);
      });

      step(14, 'Open Edit for the second PO line', () => editLine(secondLine.polNumber));

      step(15, 'Uncheck Bindery and verify that inventory retains its selected value', () => {
        OrderLineEditForm.clickBinderyActiveCheckbox();
        checkWorkflow(false);
        checkPhysicalInventory(INVENTORY.INSTANCE_HOLDING_ITEM, false, true);
      });

      step(16, 'Select None in the physical Create inventory dropdown', () => {
        cy.do(physicalResourceDetailsFields.createInventory.choose(INVENTORY.NONE));
        checkPhysicalInventory(INVENTORY.NONE, false, false);
      });

      step(17, 'Check Bindery and verify the saved state is restored with Save disabled', () => {
        OrderLineEditForm.clickBinderyActiveCheckbox();
        checkBinderyPhysical();
        OrderLineEditForm.checkButtonsConditions([{ label: SAVE, conditions: { disabled: true } }]);
      });

      step(18, 'Cancel and open Add PO line for the templated Order #2', () => {
        OrderLineEditForm.clickCancelButton(false, { waitMs: 0 });
        OrderLineDetails.backToOrderDetails();
        Orders.selectOrderByPONumber(orderRecords[1].poNumber);
        OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);
        addLine();
        OrderLineEditForm.checkOrderLineDetailsSection([
          { label: 'orderFormat', conditions: { checkedOptionText: PHYSICAL_FORMAT } },
        ]);
        checkBinderyPhysical();
      });

      step(19, 'Switch the templated Bindery line to P/E mix', () => {
        selectFormat(MIX_FORMAT);
        checkBinderyPhysical();
        checkElectronicInventory();
      });

      step(20, 'Fill mandatory fields and save the templated PO line', () => {
        fillLineRequiredFields(templateLine.title, true);
        fillMaterialType();
        addLocation(location, true);
        saveCreatedLine(templateLine);
      });
    },
  );
});
