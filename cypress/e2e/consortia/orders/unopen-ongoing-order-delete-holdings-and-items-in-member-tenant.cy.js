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
  Pieces,
} from '../../../support/fragments/orders';
import UnopenConfirmationModal from '../../../support/fragments/orders/modals/unopenConfirmationModal';
import OrderStates from '../../../support/fragments/orders/orderStates';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import Receiving from '../../../support/fragments/receiving/receiving';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import MaterialTypes from '../../../support/fragments/settings/inventory/materialTypes';
import { Locations } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const centralCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersEdit,
      CapabilitySets.uiOrdersOrderUnopenExecute,
    ];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C523720_Organization_${randomPostfix}`,
      };
      testData.order = {
        ...NewOrder.getDefaultOngoingOrder({ vendorId: testData.organization.id }),
        approved: true,
      };
      testData.instanceTitle = `AT_C523720_FolioInstance_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: order data is created in the Member tenant
      cy.setTenant(Affiliations.College);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 1).then((location) => {
        testData.firstLocation = location;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 2).then((location) => {
        testData.secondLocation = location;
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE}"`,
      }).then(({ body }) => {
        testData.acquisitionMethodId = body.acquisitionMethods[0].id;
      });
      MaterialTypes.getMaterialTypesViaApi().then(({ mtypes }) => {
        testData.materialTypeId = mtypes[0].id;
      });

      // Precondition 2: Open ongoing order with one PO line (Synchronized, quantity 2, Instance-Holdings-Item)
      Organizations.createOrganizationViaApi(testData.organization);
      Orders.createOrderViaApi(testData.order).then((order) => {
        testData.order = order;
      });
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
          locations: [testData.firstLocation, testData.secondLocation].map(({ id }) => ({
            locationId: id,
            quantity: 1,
            quantityPhysical: 1,
          })),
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
      cy.then(() => {
        InventoryHoldings.getHoldingsRecordsViaApi({
          query: `instanceId==${testData.instanceId} and permanentLocationId==${testData.firstLocation.id}`,
        }).then((holdings) => {
          testData.firstLocationHoldingId = holdings[0].id;
        });
      });

      // Precondition 3: piece from the first location is received
      cy.then(() => {
        Pieces.getOrderPiecesViaApi({
          query: `poLineId==${testData.orderLineId} and holdingId==${testData.firstLocationHoldingId}`,
        }).then(({ pieces }) => {
          Receiving.receivePieceViaApi({
            poLineId: testData.orderLineId,
            pieces: [pieces[0]],
          });
        });
      });

      // Preconditions 4-5: user with Central home tenant, Member affiliation and required capabilities
      cy.resetTenant();
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      // Preconditions 6-7: user is logged in, switched to Member, order details pane is displayed
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password);
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();
        Orders.waitLoading();
        Orders.searchByParameter('PO number', testData.order.poNumber);
        Orders.selectFromResultsList(testData.order.poNumber);
        OrderDetails.waitLoading();
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);
      cy.setTenant(Affiliations.College);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
      OrderLines.deleteOrderLineViaApi(testData.orderLineId, false);
      Orders.deleteOrderViaApi(testData.order.id, false);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C523720 ECS | Select "Delete holdings and items" option when unopen an order with "Synchronized" receiving workflow in member tenant (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C523720', 'LOC'] },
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

        // Step 3: Click on PO line record in "PO lines" accordion
        OrderDetails.openPolDetails(testData.instanceTitle);
        OrderLineDetails.checkPoLineInformationSection([
          { key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS, value: RECEIPT_STATUS_VIEW.PENDING },
        ]);

        // Step 4: Click "Title" link in "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.instanceTitle);
        InstanceRecordView.verifyItemsCount(1, testData.firstLocation.name);
        InventoryInstance.checkHoldingsTableContent({
          name: testData.firstLocation.name,
          records: [{ status: ITEM_STATUS_NAMES.IN_PROCESS }],
        });
      },
    );
  });
});
