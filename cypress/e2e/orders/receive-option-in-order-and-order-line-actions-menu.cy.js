import { APPLICATION_NAMES, COMMON_BUTTON_LABELS, ORDER_STATUSES } from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderLineDetails,
  OrderLines,
  Orders,
} from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import MaterialTypes from '../../support/fragments/settings/inventory/materialTypes';
import Locations from '../../support/fragments/settings/tenant/location-setup/locations';
import TopMenu from '../../support/fragments/topMenu';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Orders', () => {
  const testData = {
    organization: {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C2401_Organization_${getRandomPostfix()}`,
    },
    orderLineTitle: `AT_C2401_POLTitle_${getRandomPostfix()}`,
  };
  const ordersCapabilitySets = [
    CapabilitySets.uiOrdersOrdersCreate,
    CapabilitySets.uiOrdersOrderUnopenExecute,
    CapabilitySets.uiOrdersOrderReopenExecute,
  ];

  before('Create test data', () => {
    cy.clearLocalStorage();
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization);
    Locations.getViaApiAnyDefault().then((locations) => {
      [testData.location] = locations;
    });
    MaterialTypes.getMaterialTypesViaApi().then(({ mtypes }) => {
      [testData.materialType] = mtypes;
    });

    // Create an order with a PO line with the "Independent order and receipt quantity" workflow
    cy.then(() => {
      testData.order = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });
      Orders.createOrderWithOrderLineViaApi(
        testData.order,
        BasicOrderLine.getDefaultOrderLine({
          title: testData.orderLineTitle,
          checkinItems: true,
          specialLocationId: testData.location.id,
          specialMaterialTypeId: testData.materialType.id,
        }),
      );
    });
    cy.get('@orderLine').then((orderLine) => {
      testData.orderLine = orderLine;

      // Open the order
      Orders.getOrderByIdViaApi(testData.order.id).then((order) => {
        testData.order = order;
        Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
      });
    });
    cy.then(() => OrderLines.getOrderLineByIdViaApi(testData.orderLine.id)).then((orderLine) => {
      testData.instanceId = orderLine.instanceId;
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [...ordersCapabilitySets, CapabilitySets.uiReceivingView],
      );

      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Orders.deleteOrderViaApi(testData.order.id);
    InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
    Users.deleteViaApi(testData.user.userId);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C2401 See receiving button in orders action menu (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C2401'] },
    () => {
      // Steps 1-3: Select the PO and its POL, the "Receive" option is present in the POL Actions menu
      Orders.selectOrderByPONumber(testData.order.poNumber);
      OrderDetails.waitLoading();
      TopMenuNavigation.verifyAppButtonShown(APPLICATION_NAMES.RECEIVING);
      OrderDetails.openPolDetails(testData.orderLineTitle);
      OrderLineDetails.expandActionsDropdown();
      OrderLineDetails.checActionsMenuContent([COMMON_BUTTON_LABELS.RECEIVE]);

      // Steps 4-5: Remove "Receiving: view" from the user, log out and log back in
      cy.logout();
      cy.getAdminToken();
      const ordersCapabilitySetIds = [];
      ordersCapabilitySets.forEach((capabilitySet) => {
        cy.getCapabilitySetIdViaApi(capabilitySet).then((setId) => {
          ordersCapabilitySetIds.push(setId);
        });
      });
      cy.then(() => {
        cy.updateCapabilitySetsForUserApi(testData.user.userId, ordersCapabilitySetIds);
      });
      cy.wait(60_000); // Wait for the changes to take effect
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });

      // The "Receive" option is absent in the POL Actions menu,
      // the "Receiving" app is absent in the Apps menu
      Orders.selectOrderByPONumber(testData.order.poNumber);
      OrderDetails.waitLoading();
      OrderDetails.openPolDetails(testData.orderLineTitle);
      OrderLineDetails.expandActionsDropdown();
      OrderLineDetails.checActionsMenuContent([COMMON_BUTTON_LABELS.RECEIVE], {
        shouldExist: false,
      });
      TopMenuNavigation.verifyAppButtonShown(APPLICATION_NAMES.RECEIVING, false);
    },
  );
});
