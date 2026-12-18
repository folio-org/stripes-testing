import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  ORDER_FORMAT_VALUES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  POLINE_DETAILS_FIELDS,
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
      CapabilitySets.uiConsortiaSettingsSettingsNetworkOrderingView,
    ];
    const memberCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const memberTenants = [Affiliations.College, Affiliations.University];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C1250448_Organization_${randomPostfix}`,
      };
      testData.order = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });
      testData.firstPolTitle = `AT_C1250448_FolioInstance_First_${randomPostfix}`;
      testData.secondPolTitle = `AT_C1250448_FolioInstance_Second_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: "Purchase order lines limit" is set to more than 2
      OrderLinesLimit.setPOLLimitViaApi(3);

      // Precondition 3: two locations in each Member tenant to be used in PO lines
      cy.setTenant(Affiliations.College);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 1).then((location) => {
        testData.collegePhysicalLocation = location;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 2).then((location) => {
        testData.collegeElectronicLocation = location;
      });
      cy.setTenant(Affiliations.University);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.University, 1).then((location) => {
        testData.universityPhysicalLocation = location;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.University, 2).then((location) => {
        testData.universityElectronicLocation = location;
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

      // Precondition 3: Open order with two P/E mix PO lines (Synchronized)
      Orders.createOrderViaApi(testData.order).then((order) => {
        testData.order = order;
      });
      cy.then(() => {
        // PO line #1: 3 physical items in Member 1, 4 electronic resources in Member 2
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.getDefaultOrderLine({
            title: testData.firstPolTitle,
            purchaseOrderId: testData.order.id,
            acquisitionMethod: testData.acquisitionMethodId,
            checkinItems: false,
          }),
          orderFormat: ORDER_FORMAT_VALUES.PE_MIX,
          cost: {
            currency: 'USD',
            discountType: 'percentage',
            listUnitPrice: 10,
            listUnitPriceElectronic: 10,
            quantityPhysical: 3,
            quantityElectronic: 4,
          },
          locations: [
            {
              locationId: testData.collegePhysicalLocation.id,
              tenantId: Affiliations.College,
              quantityPhysical: 3,
            },
            {
              locationId: testData.universityPhysicalLocation.id,
              tenantId: Affiliations.University,
              quantityElectronic: 4,
            },
          ],
          physical: {
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
            materialType: testData.materialTypeId,
            materialSupplier: testData.organization.id,
            volumes: [],
          },
          eresource: {
            activated: false,
            trial: false,
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING,
            materialType: testData.materialTypeId,
            accessProvider: testData.organization.id,
          },
        }).then((orderLine) => {
          testData.firstOrderLineId = orderLine.id;
        });

        // PO line #2: 2 physical items in each Member tenant, 2 electronic resources in each Member tenant
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.getDefaultOrderLine({
            title: testData.secondPolTitle,
            purchaseOrderId: testData.order.id,
            acquisitionMethod: testData.acquisitionMethodId,
            checkinItems: false,
          }),
          orderFormat: ORDER_FORMAT_VALUES.PE_MIX,
          cost: {
            currency: 'USD',
            discountType: 'percentage',
            listUnitPrice: 10,
            listUnitPriceElectronic: 10,
            quantityPhysical: 4,
            quantityElectronic: 4,
          },
          locations: [
            {
              locationId: testData.collegePhysicalLocation.id,
              tenantId: Affiliations.College,
              quantityPhysical: 2,
            },
            {
              locationId: testData.universityPhysicalLocation.id,
              tenantId: Affiliations.University,
              quantityPhysical: 2,
            },
            {
              locationId: testData.collegeElectronicLocation.id,
              tenantId: Affiliations.College,
              quantityElectronic: 2,
            },
            {
              locationId: testData.universityElectronicLocation.id,
              tenantId: Affiliations.University,
              quantityElectronic: 2,
            },
          ],
          physical: {
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
            materialType: testData.materialTypeId,
            materialSupplier: testData.organization.id,
            volumes: [],
          },
          eresource: {
            activated: false,
            trial: false,
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING,
            materialType: testData.materialTypeId,
            accessProvider: testData.organization.id,
          },
        }).then((orderLine) => {
          testData.secondOrderLineId = orderLine.id;
        });
      });
      cy.then(() => {
        Orders.updateOrderViaApi({ ...testData.order, workflowStatus: ORDER_STATUSES.OPEN });
        OrderLines.getOrderLineByIdViaApi(testData.firstOrderLineId).then((orderLine) => {
          testData.firstInstanceId = orderLine.instanceId;
        });
        OrderLines.getOrderLineByIdViaApi(testData.secondOrderLineId).then((orderLine) => {
          testData.secondInstanceId = orderLine.instanceId;
        });
      });

      // Preconditions 4-5: user with affiliations in Central and both Member tenants and required capabilities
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

      // Precondition 6: user is logged in Central, order details pane is displayed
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
      [testData.firstInstanceId, testData.secondInstanceId].forEach((instanceId) => {
        memberTenants.forEach((memberTenant) => {
          cy.setTenant(memberTenant);
          InventoryHoldings.deleteHoldingRecordByInstanceIdViaApi(instanceId);
        });
      });
      cy.resetTenant();
      [testData.firstOrderLineId, testData.secondOrderLineId].forEach((orderLineId) => {
        OrderLines.deleteOrderLineViaApi(orderLineId, false);
      });
      Orders.deleteOrderViaApi(testData.order.id, false);
      [testData.firstInstanceId, testData.secondInstanceId].forEach((instanceId) => {
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instanceId);
      });
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C1250448 ECS | Unopen a P/E mix order with two po lines (Delete holdings and items) (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C1250448', 'LOC', 'nonParallel'] },
      () => {
        // Step 1: Click "Actions" -> select "Unopen" option, click "Delete holdings and items" button
        OrderDetails.unOpenOrder({
          orderNumber: testData.order.poNumber,
          checkinItems: false,
          confirm: false,
        });
        UnopenConfirmationModal.confirm();
        InteractorsTools.checkCalloutMessage(
          OrderStates.orderUnopenedSuccessfully(testData.order.poNumber),
        );
        OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);

        // Step 2: Click on the PO line #1 record in the "PO lines" accordion
        OrderDetails.openPolDetails(testData.firstPolTitle);
        OrderLineDetails.checkLocationsSectionInAnyOrder({
          locations: [
            [
              {
                key: POLINE_DETAILS_FIELDS.LOCATION_NAME,
                value: testData.collegePhysicalLocation.name,
              },
              { key: POLINE_DETAILS_FIELDS.QUANTITY_PHYSICAL, value: 3 },
            ],
            [
              {
                key: POLINE_DETAILS_FIELDS.LOCATION_NAME,
                value: testData.universityPhysicalLocation.name,
              },
              { key: POLINE_DETAILS_FIELDS.QUANTITY_ELECTRONIC, value: 4 },
            ],
          ],
        });

        // Step 3: Click on the title name link in the "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.firstPolTitle);
        InstanceRecordView.expandConsortiaHoldings();
        InstanceRecordView.verifyHoldingsListIsEmpty(testData.firstInstanceId);
        InventoryInstance.verifyMemberSubHoldingsAccordionAbsent(Affiliations.College);
        InventoryInstance.verifyMemberSubHoldingsAccordionAbsent(Affiliations.University);

        // Step 4: Navigate back to the order and click on the PO line #2 record
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderByPONumber(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.openPolDetails(testData.secondPolTitle);
        OrderLineDetails.checkLocationsSectionInAnyOrder({
          locations: [
            [
              {
                key: POLINE_DETAILS_FIELDS.LOCATION_NAME,
                value: testData.collegePhysicalLocation.name,
              },
              { key: POLINE_DETAILS_FIELDS.QUANTITY_PHYSICAL, value: 2 },
            ],
            [
              {
                key: POLINE_DETAILS_FIELDS.LOCATION_NAME,
                value: testData.universityPhysicalLocation.name,
              },
              { key: POLINE_DETAILS_FIELDS.QUANTITY_PHYSICAL, value: 2 },
            ],
            [
              {
                key: POLINE_DETAILS_FIELDS.LOCATION_NAME,
                value: testData.collegeElectronicLocation.name,
              },
              { key: POLINE_DETAILS_FIELDS.QUANTITY_ELECTRONIC, value: 2 },
            ],
            [
              {
                key: POLINE_DETAILS_FIELDS.LOCATION_NAME,
                value: testData.universityElectronicLocation.name,
              },
              { key: POLINE_DETAILS_FIELDS.QUANTITY_ELECTRONIC, value: 2 },
            ],
          ],
        });

        // Step 5: Click on the title name link in the "Item details" accordion
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.secondPolTitle);
        InstanceRecordView.expandConsortiaHoldings();
        InstanceRecordView.verifyHoldingsListIsEmpty(testData.secondInstanceId);
        InventoryInstance.verifyMemberSubHoldingsAccordionAbsent(Affiliations.College);
        InventoryInstance.verifyMemberSubHoldingsAccordionAbsent(Affiliations.University);

        // Step 6: Navigate back to the order, click "Actions" -> "Open", click "Submit"
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderByPONumber(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.openOrder({ orderNumber: testData.order.poNumber });
        OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);

        // Step 7: Click on the PO line #1 record, click on the title name link
        OrderDetails.openPolDetails(testData.firstPolTitle);
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.firstPolTitle);
        InventoryInstance.expandMemberSubHoldings(tenantNames.college);
        InstanceRecordView.verifyItemsCount(3, testData.collegePhysicalLocation.name);
        InventoryInstance.expandMemberSubHoldings(tenantNames.university);
        InstanceRecordView.verifyItemsCount(0, testData.universityPhysicalLocation.name);
        InventoryInstance.verifyHoldingsAccordionsCount(2);

        // Step 8: Navigate back to the order, click on the PO line #2 record, click on the title name link
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderByPONumber(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.openPolDetails(testData.secondPolTitle);
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.secondPolTitle);
        InventoryInstance.expandMemberSubHoldings(tenantNames.college);
        InstanceRecordView.verifyItemsCount(2, testData.collegePhysicalLocation.name);
        InstanceRecordView.verifyItemsCount(0, testData.collegeElectronicLocation.name);
        InventoryInstance.expandMemberSubHoldings(tenantNames.university);
        InstanceRecordView.verifyItemsCount(2, testData.universityPhysicalLocation.name);
        InstanceRecordView.verifyItemsCount(0, testData.universityElectronicLocation.name);
        InventoryInstance.verifyHoldingsAccordionsCount(4);

        // Step 9: Navigate back to the order, click "Actions" -> "Unopen", click "Delete items" button
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderByPONumber(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.unOpenOrder({
          orderNumber: testData.order.poNumber,
          checkinItems: false,
          confirm: false,
        });
        UnopenConfirmationModal.confirm({ keepHoldings: true });
        InteractorsTools.checkCalloutMessage(
          OrderStates.orderUnopenedSuccessfully(testData.order.poNumber),
        );
        OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);

        // Step 10: Click on the PO line #1 record, click on the title name link
        OrderDetails.openPolDetails(testData.firstPolTitle);
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.firstPolTitle);
        InstanceRecordView.verifyItemsCount(0, testData.collegePhysicalLocation.name);
        InstanceRecordView.verifyItemsCount(0, testData.universityPhysicalLocation.name);
        InventoryInstance.verifyHoldingsAccordionsCount(2);

        // Step 11: Navigate back to the order, click on the PO line #2 record, click on the title name link
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderByPONumber(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.openPolDetails(testData.secondPolTitle);
        OrderLineDetails.openInventoryItem();
        InventoryInstance.checkInstanceTitle(testData.secondPolTitle);
        InstanceRecordView.verifyItemsCount(0, testData.collegePhysicalLocation.name);
        InstanceRecordView.verifyItemsCount(0, testData.collegeElectronicLocation.name);
        InstanceRecordView.verifyItemsCount(0, testData.universityPhysicalLocation.name);
        InstanceRecordView.verifyItemsCount(0, testData.universityElectronicLocation.name);
        InventoryInstance.verifyHoldingsAccordionsCount(4);
      },
    );
  });
});
