import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  CURRENCY_CODES,
  INSTANCE_DETAILS_ACCORDION_LABELS,
  ITEM_STATUS_NAMES,
  ORDER_LINE_DISCOUNT_TYPES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  POLINE_DETAILS_FIELDS,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InventoryHoldings from '../../../support/fragments/inventory/holdings/inventoryHoldings';
import InventoryInstancesMovement, {
  inventoryInstancesMovementPaneFrom,
  inventoryInstancesMovementPaneTo,
} from '../../../support/fragments/inventory/holdingsMove/inventoryInstancesMovement';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventoryInstanceSelectInstanceModal from '../../../support/fragments/inventory/modals/inventoryInstanceSelectInstanceModal';
import {
  BasicOrderLine,
  NewOrder,
  OrderLines,
  Orders,
  Pieces,
} from '../../../support/fragments/orders';
import OrderLineDetails from '../../../support/fragments/orders/orderLineDetails';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import Receiving from '../../../support/fragments/receiving/receiving';
import ReceivingDetails from '../../../support/fragments/receiving/receivingDetails';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import MaterialTypes from '../../../support/fragments/settings/inventory/materialTypes';
import { Locations } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryHoldingsMove,
      CapabilitySets.uiInventoryItemMove,
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersView,
      CapabilitySets.uiReceivingView,
    ];
    const polHoldingCallNumbers = ['polHolding-0', 'polHolding-1', 'polHolding-2'];
    const targetHoldingCallNumbers = ['targetHolding-0', 'targetHolding-1'];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.polTitle = `AT_C569616_POL_${randomPostfix}`;
      testData.targetTitle = `AT_C569616_TARGET_${randomPostfix}`;
      testData.itemBarcode = `AT_C569616_Barcode_${randomPostfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C569616_Organization_${randomPostfix}`,
      };
      testData.order = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });

      const [targetInstance] = InventoryInstances.generateFolioInstances({
        count: 1,
        instanceTitlePrefix: testData.targetTitle,
        holdingsCount: 2,
        itemsCount: 0,
      });
      testData.targetInstanceId = targetInstance.instanceId;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Preconditions: user has affiliations in the central and member tenants with member capabilities
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      cy.setTenant(Affiliations.College);

      // Shared data for the instance and order below
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College).then((location) => {
        testData.location = location;
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE}"`,
      }).then(({ body }) => {
        testData.acquisitionMethodId = body.acquisitionMethods[0].id;
      });
      MaterialTypes.getMaterialTypesViaApi().then(({ mtypes }) => {
        testData.materialTypeId = mtypes[0].id;
      });

      // Precondition: another local instance with two holdings without items is created in the member tenant
      cy.then(() => {
        InventoryInstances.createFolioInstancesViaApi({
          folioInstances: [targetInstance],
          location: testData.location,
        });
      });
      cy.then(() => {
        InventoryHoldings.getHoldingsRecordsViaApi({
          query: `instanceId==${testData.targetInstanceId}`,
        }).then((holdings) => {
          holdings.forEach(({ id }, index) => {
            InventoryHoldings.getHoldingsRecordByIdViaApi(id).then((holding) => {
              InventoryHoldings.updateInventoryHoldingRecordViaApi({
                ...holding,
                callNumber: targetHoldingCallNumbers[index],
              });
            });
          });
        });
      });

      // Precondition: Open order with one PO line (Synchronized, quantity 5 in three holdings, Instance-Holding-Item)
      Organizations.createOrganizationViaApi(testData.organization);
      Orders.createOrderViaApi(testData.order).then((order) => {
        testData.order = order;
      });
      cy.then(() => {
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.defaultOrderLine,
          purchaseOrderId: testData.order.id,
          titleOrPackage: testData.polTitle,
          acquisitionMethod: testData.acquisitionMethodId,
          checkinItems: false,
          cost: {
            listUnitPrice: 20,
            currency: CURRENCY_CODES.USD,
            discountType: ORDER_LINE_DISCOUNT_TYPES.PERCENTAGE,
            quantityPhysical: 5,
            poLineEstimatedPrice: 100,
          },
          locations: [
            { locationId: testData.location.id, quantity: 2, quantityPhysical: 2 },
            { locationId: testData.location.id, quantity: 2, quantityPhysical: 2 },
            { locationId: testData.location.id, quantity: 1, quantityPhysical: 1 },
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
      });
      cy.then(() => {
        OrderLines.getOrderLineByIdViaApi(testData.orderLineId).then((orderLine) => {
          testData.orderLine = orderLine;
        });
      });

      // Precondition: one piece from Holding 1 has a barcode and is received
      cy.then(() => {
        Pieces.getOrderPiecesViaApi({
          query: `poLineId==${testData.orderLineId} and holdingId==${testData.orderLine.locations[0].holdingId}`,
        }).then(({ pieces }) => {
          Receiving.receivePieceViaApi({
            poLineId: testData.orderLineId,
            pieces: [{ ...pieces[0], barcode: testData.itemBarcode }],
          });
        });
      });

      // Call numbers distinguish the holdings by name
      cy.then(() => {
        testData.orderLine.locations.forEach(({ holdingId }, index) => {
          InventoryHoldings.getHoldingsRecordByIdViaApi(holdingId).then((holding) => {
            InventoryHoldings.updateInventoryHoldingRecordViaApi({
              ...holding,
              callNumber: polHoldingCallNumbers[index],
            });
          });
        });
      });

      // Preconditions: user is logged into the member tenant on the "Inventory" app
      cy.then(() => {
        cy.resetTenant();
        cy.login(testData.user.username, testData.user.password);
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
        InventoryInstances.waitContentLoading();
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken(false);
      Users.deleteViaApi(testData.user.userId);

      cy.setTenant(Affiliations.College);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.targetInstanceId);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.orderLine.instanceId);
      OrderLines.deleteOrderLineViaApi(testData.orderLineId, false);
      Orders.deleteOrderViaApi(testData.order.id, false);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C569616 ECS | Alert appears when moving holding to another instance (related POL contains more than one holding) (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C569616'] },
      () => {
        const [polHolding1Label, polHolding2Label, polHolding3Label] = polHoldingCallNumbers.map(
          (callNumber) => `${testData.location.name} >  ${callNumber}`,
        );
        const targetHoldingLabels = targetHoldingCallNumbers.map(
          (callNumber) => `${testData.location.name} >  ${callNumber}`,
        );

        // Step 1: Navigate to the instance details pane from the POL in Preconditions
        InventoryInstances.searchByTitle(testData.polTitle);
        InventoryInstance.waitLoading();
        InventoryInstance.verifyNumberOfItemsInHoldingByName(polHolding1Label, 2);
        InventoryInstance.verifyNumberOfItemsInHoldingByName(polHolding2Label, 2);
        InventoryInstance.verifyNumberOfItemsInHoldingByName(polHolding3Label, 1);
        InventoryInstance.openAccordion(INSTANCE_DETAILS_ACCORDION_LABELS.ACQUISITION);
        InventoryInstance.verifyAcquisitionAccordionOrderLineLink(testData.orderLine.poLineNumber);

        // Step 2: Click "Actions" -> select "Move holdings/items to another instance" option
        InventoryInstance.clickActionsButton();
        InventoryInstance.clickMoveHoldingsToAnotherInstanceButton();
        InventoryInstanceSelectInstanceModal.waitLoading();

        // Step 3: Search for the instance from Preconditions and click on it
        InventoryInstanceSelectInstanceModal.searchByTitle(testData.targetTitle);
        InventoryInstanceSelectInstanceModal.selectInstance();
        InventoryInstancesMovement.verifyHoldingsMoved(polHolding1Label, '2', {
          instancePaneIndex: 0,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(polHolding2Label, '2', {
          instancePaneIndex: 0,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(polHolding3Label, '1', {
          instancePaneIndex: 0,
        });

        targetHoldingLabels.forEach((holdingLabel) => {
          InventoryInstancesMovement.verifyHoldingsMoved(holdingLabel, '0', {
            instancePaneIndex: 1,
          });
        });

        // Step 4: Click "Move to" button next to any holding name on the left pane
        // Step 5: Click on the instance from Preconditions name
        InventoryInstancesMovement.moveFromMultiple(polHolding1Label, testData.targetTitle, {
          confirm: false,
        });
        InventoryInstancesMovement.verifyConfirmMovePopupDisplayed();
        InventoryInstancesMovement.verifyConfirmMovePopupHoldingItems(polHolding1Label, [
          { barcode: testData.itemBarcode, status: ITEM_STATUS_NAMES.IN_PROCESS },
          { status: ITEM_STATUS_NAMES.ON_ORDER },
        ]);
        InventoryInstancesMovement.verifyConfirmMovePopupHoldingItems(polHolding2Label, [
          { status: ITEM_STATUS_NAMES.ON_ORDER },
          { status: ITEM_STATUS_NAMES.ON_ORDER },
        ]);
        InventoryInstancesMovement.verifyConfirmMovePopupHoldingItems(polHolding3Label, [
          { status: ITEM_STATUS_NAMES.ON_ORDER },
        ]);

        // Step 6: Click "Continue" button on "Confirm move" popup
        InventoryInstancesMovement.clickConfirmMoveButton();
        InventoryInstancesMovement.checkHoldingsMoveSuccessCallout(3);
        [polHolding1Label, polHolding2Label, polHolding3Label].forEach((holdingLabel) => {
          InventoryInstancesMovement.verifyHoldingsLocationInInstancePane(
            holdingLabel,
            testData.polTitle,
            false,
          );
        });
        InventoryInstancesMovement.verifyHoldingsMoved(polHolding1Label, '2', {
          instancePaneIndex: 1,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(polHolding2Label, '2', {
          instancePaneIndex: 1,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(polHolding3Label, '1', {
          instancePaneIndex: 1,
        });
        targetHoldingLabels.forEach((holdingLabel) => {
          InventoryInstancesMovement.verifyHoldingsMoved(holdingLabel, '0', {
            instancePaneIndex: 1,
          });
        });

        // Step 7: On the left pane scroll down to "Acquisition" accordion
        InventoryInstance.openAccordion(INSTANCE_DETAILS_ACCORDION_LABELS.ACQUISITION, {
          pane: inventoryInstancesMovementPaneFrom,
        });
        InventoryInstance.verifyAcquisitionAccordionOrderLineLink(testData.orderLine.poLineNumber, {
          pane: inventoryInstancesMovementPaneFrom,
          shouldExist: false,
        });

        // Step 8: On the right pane scroll down to "Acquisition" accordion
        InventoryInstance.openAccordion(INSTANCE_DETAILS_ACCORDION_LABELS.ACQUISITION, {
          pane: inventoryInstancesMovementPaneTo,
        });
        InventoryInstance.verifyAcquisitionAccordionOrderLineLink(testData.orderLine.poLineNumber, {
          pane: inventoryInstancesMovementPaneTo,
        });

        // Step 9: Click "<POL number>" hyperlink in "Acquisition" accordion on the right pane
        InventoryInstance.clickAcquisitionOrderLineLink(testData.orderLine.poLineNumber, {
          pane: inventoryInstancesMovementPaneTo,
        });
        OrderLineDetails.waitLoading();
        OrderLineDetails.verifyLinesDetailTitle(testData.targetTitle);

        // Step 10: Click "Version history" icon - shows current version with Instance ID change
        OrderLineDetails.openVersionHistory();
        OrderLines.assertVersionHistoryCard({
          index: 2,
          changedFields: [POLINE_DETAILS_FIELDS.TITLE, 'Instance ID'],
        });

        // Step 11: Click "Actions" -> "Receive" - only the target title appears in "Receiving"
        OrderLines.closeVersionHistory();
        OrderLines.receiveOrderLinesViaActions();
        Receiving.waitLoading();
        Receiving.checkTitleInReceivingList(testData.targetTitle);
        Receiving.checkTitleInReceivingList(testData.polTitle, { shouldExist: false });

        // Step 12: Click on the title name hyperlink - Expected has 4 records, Received has 1 record
        Receiving.selectFromResultsList(testData.targetTitle);
        Receiving.waitLoading();
        ReceivingDetails.assertExpectedPiecesTotalCount(4);
        ReceivingDetails.assertReceivedPiecesTotalCount(1);
      },
    );
  });
});
