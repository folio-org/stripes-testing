import { v4 as uuid } from 'uuid';
import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  CURRENCY_CODES,
  ITEM_STATUS_NAMES,
  ORDER_LINE_DISCOUNT_TYPES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  POLINE_DETAILS_FIELDS,
  RECEIPT_STATUS_VIEW,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InventoryHoldings from '../../../support/fragments/inventory/holdings/inventoryHoldings';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderLineDetails,
  OrderLines,
  Orders,
} from '../../../support/fragments/orders';
import UnopenConfirmationModal from '../../../support/fragments/orders/modals/unopenConfirmationModal';
import OrderStates from '../../../support/fragments/orders/orderStates';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import Receiving from '../../../support/fragments/receiving/receiving';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import MaterialTypes from '../../../support/fragments/settings/inventory/materialTypes';
import { OrderLinesLimit } from '../../../support/fragments/settings/orders';
import { Locations } from '../../../support/fragments/settings/tenant';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const centralCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersEdit,
      CapabilitySets.uiOrdersOrderUnopenExecute,
    ];
    const memberCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const memberTenants = [Affiliations.College, Affiliations.University];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C523772_Organization_${randomPostfix}`,
      };
      testData.order = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });
      testData.otherOrder = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });
      testData.newInstanceTitle = `AT_C523772_FolioInstance_New_${randomPostfix}`;
      testData.existingInstanceTitle = `AT_C523772_FolioInstance_Existing_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: the limit of PO lines per order is increased to create an order with two PO lines
      OrderLinesLimit.setPOLLimitViaApi(2);

      // Precondition 2: two locations exist in each of two Member tenants
      cy.setTenant(Affiliations.College);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 1).then((location) => {
        testData.collegeFirstLocation = location;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 2).then((location) => {
        testData.collegeSecondLocation = location;
      });
      cy.setTenant(Affiliations.University);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.University, 1).then((location) => {
        testData.universityFirstLocation = location;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.University, 2).then((location) => {
        testData.universitySecondLocation = location;
      });
      cy.resetTenant();

      Organizations.createOrganizationViaApi(testData.organization);
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE}"`,
      }).then(({ body }) => {
        testData.acquisitionMethodId = body.acquisitionMethods[0].id;
      });
      MaterialTypes.getMaterialTypesViaApi({ limit: 1000 }).then(({ mtypes }) => {
        testData.materialTypeIds = mtypes.map(({ id }) => id);
      });
      [Affiliations.College, Affiliations.University].forEach((tenantId) => {
        cy.setTenant(tenantId);
        MaterialTypes.getMaterialTypesViaApi({ limit: 1000 }).then(({ mtypes }) => {
          const tenantMaterialTypeIds = mtypes.map(({ id }) => id);
          const isInTenant = (id) => tenantMaterialTypeIds.includes(id);
          testData.materialTypeIds = testData.materialTypeIds.filter(isInTenant);
          testData.materialTypeId = testData.materialTypeIds[0];
        });
      });
      cy.resetTenant();

      // Precondition 2: existing title with a holding in Member 1 that has an item related to another POL
      Orders.createOrderViaApi(testData.otherOrder).then((order) => {
        testData.otherOrder = order;
      });
      cy.then(() => {
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.defaultOrderLine,
          id: uuid(),
          purchaseOrderId: testData.otherOrder.id,
          titleOrPackage: testData.existingInstanceTitle,
          acquisitionMethod: testData.acquisitionMethodId,
          // Synchronized, so that the item is created when the order is opened
          checkinItems: false,
          cost: {
            listUnitPrice: 20,
            currency: CURRENCY_CODES.USD,
            discountType: ORDER_LINE_DISCOUNT_TYPES.PERCENTAGE,
            quantityPhysical: 1,
            poLineEstimatedPrice: 20,
          },
          locations: [
            {
              locationId: testData.collegeSecondLocation.id,
              tenantId: Affiliations.College,
              quantity: 1,
              quantityPhysical: 1,
            },
          ],
          physical: {
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
            materialType: testData.materialTypeId,
          },
        }).then((orderLine) => {
          testData.otherOrderLineId = orderLine.id;
        });
      });
      cy.then(() => {
        Orders.updateOrderViaApi({ ...testData.otherOrder, workflowStatus: ORDER_STATUSES.OPEN });
        OrderLines.getOrderLineByIdViaApi(testData.otherOrderLineId).then((orderLine) => {
          testData.existingInstanceId = orderLine.instanceId;
        });
      });

      // Precondition 2: One-time order with two PO lines
      Orders.createOrderViaApi(testData.order).then((order) => {
        testData.order = order;
      });
      cy.then(() => {
        // PO line #1: Synchronized, newly created title, quantity 2, locations in Member 1 and Member 2
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.defaultOrderLine,
          id: uuid(),
          purchaseOrderId: testData.order.id,
          titleOrPackage: testData.newInstanceTitle,
          acquisitionMethod: testData.acquisitionMethodId,
          checkinItems: false,
          cost: {
            listUnitPrice: 20,
            currency: CURRENCY_CODES.USD,
            discountType: ORDER_LINE_DISCOUNT_TYPES.PERCENTAGE,
            quantityPhysical: 2,
            poLineEstimatedPrice: 40,
          },
          locations: [
            {
              locationId: testData.collegeFirstLocation.id,
              tenantId: Affiliations.College,
              quantity: 1,
              quantityPhysical: 1,
            },
            {
              locationId: testData.universityFirstLocation.id,
              tenantId: Affiliations.University,
              quantity: 1,
              quantityPhysical: 1,
            },
          ],
          physical: {
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
            materialType: testData.materialTypeId,
          },
        }).then((orderLine) => {
          testData.synchronizedOrderLineId = orderLine.id;
        });

        // PO line #2: Independent, existing title, quantity 1, location in Member 1
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.defaultOrderLine,
          id: uuid(),
          purchaseOrderId: testData.order.id,
          instanceId: testData.existingInstanceId,
          titleOrPackage: testData.existingInstanceTitle,
          acquisitionMethod: testData.acquisitionMethodId,
          checkinItems: true,
          cost: {
            listUnitPrice: 20,
            currency: CURRENCY_CODES.USD,
            discountType: ORDER_LINE_DISCOUNT_TYPES.PERCENTAGE,
            quantityPhysical: 1,
            poLineEstimatedPrice: 20,
          },
          locations: [
            {
              locationId: testData.collegeSecondLocation.id,
              tenantId: Affiliations.College,
              quantity: 1,
              quantityPhysical: 1,
            },
          ],
          physical: {
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
            materialType: testData.materialTypeId,
          },
        }).then((orderLine) => {
          testData.independentOrderLineId = orderLine.id;
        });
      });
      cy.then(() => {
        Orders.updateOrderViaApi({ ...testData.order, workflowStatus: ORDER_STATUSES.OPEN });
        OrderLines.getOrderLineByIdViaApi(testData.synchronizedOrderLineId).then((orderLine) => {
          testData.newInstanceId = orderLine.instanceId;
        });
        OrderLines.getOrderLineByIdViaApi(testData.independentOrderLineId).then((orderLine) => {
          testData.independentOrderLine = orderLine;
        });
      });

      // Precondition 2: PO line #2 has 3 pieces in "Expected" accordion with holdings in Member 1 and Member 2
      cy.setTenant(Affiliations.College);
      cy.then(() => {
        // First piece: the existing holding in Member 1 (the one with the item of another POL)
        InventoryHoldings.getHoldingsRecordsViaApi({
          query: `instanceId==${testData.existingInstanceId} and permanentLocationId==${testData.collegeSecondLocation.id}`,
        }).then((holdings) => {
          testData.collegeExistingHoldingId = holdings[0].id;
        });
      });
      InventoryHoldings.getHoldingsFolioSource().then((folioSource) => {
        // Second piece: one more holding in Member 1 with the same location
        InventoryHoldings.createHoldingRecordViaApi({
          instanceId: testData.existingInstanceId,
          permanentLocationId: testData.collegeSecondLocation.id,
          sourceId: folioSource.id,
        }).then((holding) => {
          testData.collegeNewHoldingId = holding.id;
        });
      });
      cy.setTenant(Affiliations.University);
      InventoryHoldings.getHoldingsFolioSource().then((folioSource) => {
        // Third piece: new holding in Member 2
        InventoryHoldings.createHoldingRecordViaApi({
          instanceId: testData.existingInstanceId,
          permanentLocationId: testData.universitySecondLocation.id,
          sourceId: folioSource.id,
        }).then((holding) => {
          testData.universityNewHoldingId = holding.id;
        });
      });
      cy.resetTenant();
      cy.then(() => {
        // No pieces are created for an independent PO line when the order is opened, so all three are added here
        [
          {
            holdingId: testData.collegeExistingHoldingId,
            receivingTenantId: Affiliations.College,
          },
          { holdingId: testData.collegeNewHoldingId, receivingTenantId: Affiliations.College },
          {
            holdingId: testData.universityNewHoldingId,
            receivingTenantId: Affiliations.University,
          },
        ].forEach(({ holdingId, receivingTenantId }) => {
          Receiving.addPieceViaApi(
            {
              poLineId: testData.independentOrderLine.id,
              poLineNumber: testData.independentOrderLine.poLineNumber,
              format: testData.independentOrderLine.orderFormat,
              holdingId,
              searchParams: { createItem: true },
            },
            { receivingTenantId },
          );
        });
      });

      // Preconditions 3-4: user with affiliations in Central and both Member tenants and required capabilities
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);

        memberTenants.forEach((memberTenant) => {
          cy.assignAffiliationToUser(memberTenant, testData.user.userId);
          cy.setTenant(memberTenant);
          cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
          cy.resetTenant();
        });
      });

      // Preconditions 5-6: user is logged in Central, order details pane is displayed
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.ordersPath,
          waiter: Orders.waitLoading,
        });
        ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
        Orders.searchByParameter('PO number', testData.order.poNumber);
        Orders.selectFromResultsList(testData.order.poNumber);
        OrderDetails.waitLoading();
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      OrderLinesLimit.setPOLLimitViaApi(1);
      Users.deleteViaApi(testData.user.userId);
      [testData.newInstanceId, testData.existingInstanceId].forEach((instanceId) => {
        memberTenants.forEach((memberTenant) => {
          cy.setTenant(memberTenant);
          InventoryHoldings.deleteHoldingRecordByInstanceIdViaApi(instanceId);
        });
      });
      cy.resetTenant();
      [
        testData.synchronizedOrderLineId,
        testData.independentOrderLineId,
        testData.otherOrderLineId,
      ].forEach((orderLineId) => {
        OrderLines.deleteOrderLineViaApi(orderLineId, false);
      });
      Orders.deleteOrderViaApi(testData.order.id, false);
      Orders.deleteOrderViaApi(testData.otherOrder.id, false);
      [testData.newInstanceId, testData.existingInstanceId].forEach((instanceId) => {
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instanceId);
      });
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C523772 ECS | Select "Delete holdings and items" option when unopen an order with two PO lines with "Synchronized" and "Independent" receiving workflows (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C523772', 'LOC', 'nonParallel'] },
      () => {
        // Step 1: Click "Actions" -> select "Unopen" option
        OrderDetails.unOpenOrder({
          orderNumber: testData.order.poNumber,
          checkinItems: false,
          confirm: false,
        });

        // Step 2: Click "Delete holdings and items" button
        UnopenConfirmationModal.confirm();
        InteractorsTools.checkCalloutMessage(
          OrderStates.orderUnopenedSuccessfully(testData.order.poNumber),
        );
        OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);

        // Step 3: Click on PO line #1 record in "PO lines" accordion
        OrderDetails.openPolDetails(testData.newInstanceTitle);
        OrderLineDetails.checkPoLineInformationSection([
          { key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS, value: RECEIPT_STATUS_VIEW.PENDING },
        ]);

        // Step 4: Click "Title" link in "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.newInstanceTitle);
        InstanceRecordView.expandConsortiaHoldings();
        InstanceRecordView.verifyHoldingsListIsEmpty(testData.newInstanceId);
        InventoryInstance.verifyMemberSubHoldingsAccordionAbsent(Affiliations.College);
        InventoryInstance.verifyMemberSubHoldingsAccordionAbsent(Affiliations.University);

        // Step 5: Navigate back to the order and click on PO line #2 record in "PO lines" accordion
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderByPONumber(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.openPolDetails(testData.existingInstanceTitle);
        OrderLineDetails.checkPoLineInformationSection([
          { key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS, value: RECEIPT_STATUS_VIEW.PENDING },
        ]);

        // Step 6: Click "Title" link in "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.existingInstanceTitle);
        InventoryInstance.expandConsortiaHoldings();
        InventoryInstance.expandMemberSubHoldings(tenantNames.college);
        InventoryInstance.checkHoldingsTableContent({
          holdingId: testData.collegeExistingHoldingId,
          itemsCount: 2,
          records: [{ status: ITEM_STATUS_NAMES.ON_ORDER }, { status: ITEM_STATUS_NAMES.ON_ORDER }],
        });
        InventoryInstance.checkHoldingsTableContent({
          holdingId: testData.collegeNewHoldingId,
          itemsCount: 1,
          records: [{ status: ITEM_STATUS_NAMES.ON_ORDER }],
        });
        InventoryInstance.expandMemberSubHoldings(tenantNames.university);
        InventoryInstance.checkHoldingsTableContent({
          holdingId: testData.universityNewHoldingId,
          itemsCount: 1,
          records: [{ status: ITEM_STATUS_NAMES.ON_ORDER }],
        });
      },
    );
  });
});
