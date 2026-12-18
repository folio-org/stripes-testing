import { v4 as uuid } from 'uuid';
import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  CURRENCY_CODES,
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
      testData.collegeLocations = [];
      testData.universityLocations = [];
      testData.orderLineIds = [];
      testData.instanceIds = [];
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C523740_Organization_${randomPostfix}`,
      };
      testData.order = {
        ...NewOrder.getDefaultOngoingOrder({ vendorId: testData.organization.id }),
        approved: true,
      };
      testData.polTitles = [
        `AT_C523740_FolioInstance_First_${randomPostfix}`,
        `AT_C523740_FolioInstance_Second_${randomPostfix}`,
      ];

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: the limit of PO lines per order is increased to create an order with two PO lines
      OrderLinesLimit.getPOLLimit().then((settings) => {
        testData.originalPolLimit = settings.length ? settings[0].value : 1;
      });
      OrderLinesLimit.setPOLLimitViaApi(2);

      // Precondition 2: two locations exist in each of two Member tenants
      cy.setTenant(Affiliations.College);
      [1, 2].forEach((index) => {
        Locations.getOrCreateTenantLocationViaApi(Affiliations.College, index).then((location) => {
          testData.collegeLocations.push(location);
        });
      });
      cy.setTenant(Affiliations.University);
      [1, 2].forEach((index) => {
        Locations.getOrCreateTenantLocationViaApi(Affiliations.University, index).then(
          (location) => {
            testData.universityLocations.push(location);
          },
        );
      });
      cy.resetTenant();

      // Precondition 2: Open ongoing order with two PO lines (Synchronized, quantity 2, Instance-Holdings-Item)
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
        testData.polTitles.forEach((title, index) => {
          OrderLines.createOrderLineViaApi({
            ...BasicOrderLine.defaultOrderLine,
            id: uuid(),
            purchaseOrderId: testData.order.id,
            titleOrPackage: title,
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
                locationId: testData.collegeLocations[index].id,
                tenantId: Affiliations.College,
                quantity: 1,
                quantityPhysical: 1,
              },
              {
                locationId: testData.universityLocations[index].id,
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
            testData.orderLineIds.push(orderLine.id);
          });
        });
      });
      cy.then(() => {
        Orders.updateOrderViaApi({ ...testData.order, workflowStatus: ORDER_STATUSES.OPEN });
        testData.orderLineIds.forEach((orderLineId) => {
          OrderLines.getOrderLineByIdViaApi(orderLineId).then((orderLine) => {
            testData.instanceIds.push(orderLine.instanceId);
          });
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
      OrderLinesLimit.setPOLLimitViaApi(testData.originalPolLimit);
      Users.deleteViaApi(testData.user.userId);
      testData.instanceIds.forEach((instanceId) => {
        memberTenants.forEach((memberTenant) => {
          cy.setTenant(memberTenant);
          InventoryHoldings.deleteHoldingRecordByInstanceIdViaApi(instanceId);
        });
      });
      cy.resetTenant();
      testData.orderLineIds.forEach((orderLineId) => {
        OrderLines.deleteOrderLineViaApi(orderLineId, false);
      });
      Orders.deleteOrderViaApi(testData.order.id, false);
      testData.instanceIds.forEach((instanceId) => {
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instanceId);
      });
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C523740 ECS | Select "Delete items" option when unopen an order with two PO lines with "Synchronized order and receipt quantity" receiving workflow (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C523740', 'LOC', 'nonParallel'] },
      () => {
        const [firstPolTitle, secondPolTitle] = testData.polTitles;

        // Step 1: Click "Actions" -> select "Unopen" option
        OrderDetails.unOpenOrder({
          orderNumber: testData.order.poNumber,
          checkinItems: false,
          confirm: false,
        });

        // Step 2: Click "Delete items" button
        UnopenConfirmationModal.confirm({ keepHoldings: true });
        InteractorsTools.checkCalloutMessage(
          OrderStates.orderUnopenedSuccessfully(testData.order.poNumber),
        );
        OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);

        // Step 3: Click on PO line #1 record in "PO lines" accordion
        OrderDetails.openPolDetails(firstPolTitle);
        OrderLineDetails.checkPoLineInformationSection([
          { key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS, value: RECEIPT_STATUS_VIEW.PENDING },
        ]);

        // Step 4: Click "Title" link in "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(firstPolTitle);
        InventoryInstance.expandConsortiaHoldings();
        InventoryInstance.expandMemberSubHoldings(tenantNames.college);
        InstanceRecordView.verifyItemsCount(0, testData.collegeLocations[0].name);
        InventoryInstance.expandMemberSubHoldings(tenantNames.university);
        InstanceRecordView.verifyItemsCount(0, testData.universityLocations[0].name);

        // Step 5: Navigate back to the order and click on PO line #2 record in "PO lines" accordion
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderByPONumber(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.openPolDetails(secondPolTitle);
        OrderLineDetails.checkPoLineInformationSection([
          { key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS, value: RECEIPT_STATUS_VIEW.PENDING },
        ]);

        // Step 6: Click "Title" link in "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(secondPolTitle);
        InventoryInstance.expandConsortiaHoldings();
        InventoryInstance.expandMemberSubHoldings(tenantNames.college);
        InstanceRecordView.verifyItemsCount(0, testData.collegeLocations[1].name);
        InventoryInstance.expandMemberSubHoldings(tenantNames.university);
        InstanceRecordView.verifyItemsCount(0, testData.universityLocations[1].name);
      },
    );
  });
});
