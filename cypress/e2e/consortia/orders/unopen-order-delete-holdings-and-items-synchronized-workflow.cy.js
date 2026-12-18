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
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import MaterialTypes from '../../../support/fragments/settings/inventory/materialTypes';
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
      CapabilitySets.uiConsortiaSettingsSettingsNetworkOrderingView,
    ];
    const memberCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C423391_Organization_${randomPostfix}`,
      };
      testData.order = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });
      testData.instanceTitle = `AT_C423391_FolioInstance_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: locations exist in each of two Member tenants
      cy.setTenant(Affiliations.College);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College).then((location) => {
        testData.member1Location = location;
      });
      cy.setTenant(Affiliations.University);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.University).then((location) => {
        testData.member2Location = location;
      });
      cy.resetTenant();

      // Precondition 2: Open one-time order with one PO line (Synchronized, quantity 2, Instance-Holdings-Item)
      Organizations.createOrganizationViaApi(testData.organization);
      Orders.createOrderViaApi(testData.order).then((order) => {
        testData.order = order;
      });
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
      cy.then(() => {
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.defaultOrderLine,
          purchaseOrderId: testData.order.id,
          titleOrPackage: testData.instanceTitle,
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
              locationId: testData.member1Location.id,
              tenantId: Affiliations.College,
              quantity: 1,
              quantityPhysical: 1,
            },
            {
              locationId: testData.member2Location.id,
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
          testData.orderLineId = orderLine.id;
        });
      });
      cy.then(() => {
        Orders.updateOrderViaApi({ ...testData.order, workflowStatus: ORDER_STATUSES.OPEN });
        OrderLines.getOrderLineByIdViaApi(testData.orderLineId).then((orderLine) => {
          testData.instanceId = orderLine.instanceId;
        });
      });

      // Preconditions 3-4: user with affiliations in Central and both Member tenants and required capabilities
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        [Affiliations.College, Affiliations.University].forEach((memberTenant) => {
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
      Users.deleteViaApi(testData.user.userId);
      [Affiliations.College, Affiliations.University].forEach((memberTenant) => {
        cy.setTenant(memberTenant);
        InventoryHoldings.deleteHoldingRecordByInstanceIdViaApi(testData.instanceId);
      });
      cy.resetTenant();
      OrderLines.deleteOrderLineViaApi(testData.orderLineId, false);
      Orders.deleteOrderViaApi(testData.order.id, false);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C423391 ECS | Select "Delete Holdings and items" option when unopen an order with "Synchronized" receiving workflow (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C423391', 'LOC'] },
      () => {
        // Step 1: Click "Actions" -> select "Unopen" option
        OrderDetails.unOpenOrder({
          orderNumber: testData.order.poNumber,
          checkinItems: false,
          confirm: false,
        });

        // Step 2: Click "Cancel" button
        UnopenConfirmationModal.closeModal();
        OrderDetails.waitLoading();
        OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);

        // Step 3: Click on PO line record in "PO lines" accordion
        OrderDetails.openPolDetails(testData.instanceTitle);
        OrderLineDetails.checkPoLineInformationSection([
          {
            key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS,
            value: RECEIPT_STATUS_VIEW.AWAITING_RECEIPT,
          },
        ]);

        // Step 4: Click "Title" link in "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.instanceTitle);
        InventoryInstance.expandConsortiaHoldings();
        InventoryInstance.expandMemberSubHoldings(tenantNames.college);
        InstanceRecordView.verifyItemsCount(1, testData.member1Location.name);
        InventoryInstance.checkHoldingsTableContent({
          name: testData.member1Location.name,
          records: [{ status: ITEM_STATUS_NAMES.ON_ORDER }],
        });
        InventoryInstance.expandMemberSubHoldings(tenantNames.university);
        InstanceRecordView.verifyItemsCount(1, testData.member2Location.name);
        InventoryInstance.checkHoldingsTableContent({
          name: testData.member2Location.name,
          records: [{ status: ITEM_STATUS_NAMES.ON_ORDER }],
        });

        // Step 5: Navigate back to the order details -> "Actions" -> "Unopen" -> "Delete Holdings and items"
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        //  Orders.selectOrdersPane();
        Orders.selectOrderByPONumber(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.unOpenOrder({
          orderNumber: testData.order.poNumber,
          checkinItems: false,
        });
        InteractorsTools.checkCalloutMessage(
          OrderStates.orderUnopenedSuccessfully(testData.order.poNumber),
        );
        OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);

        // Step 6: Click on PO line record in "PO lines" accordion
        OrderDetails.openPolDetails(testData.instanceTitle);
        OrderLineDetails.checkPoLineInformationSection([
          { key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS, value: RECEIPT_STATUS_VIEW.PENDING },
        ]);

        // Step 7: Click "Title" link in "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.instanceTitle);
        InstanceRecordView.verifyHoldingsListIsEmpty(testData.instanceId);
        InventoryInstance.verifyMemberSubHoldingsAccordionAbsent(Affiliations.College);
        InventoryInstance.verifyMemberSubHoldingsAccordionAbsent(Affiliations.University);
      },
    );
  });
});
