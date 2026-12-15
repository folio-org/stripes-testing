import { v4 as uuid } from 'uuid';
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
    const centralCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiReceivingView,
    ];
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryHoldingsMove,
      CapabilitySets.uiInventoryItemMove,
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersView,
      CapabilitySets.uiReceivingView,
    ];
    // Call numbers make the holdings distinguishable by name
    const polHoldingCallNumbers = ['polHolding-1', 'polHolding-2', 'polHolding-3'];
    const targetHoldingCallNumber = 'targetHolding';
    const testData = {};

    const createOrderLine = ({ order, locations }) => {
      return {
        ...BasicOrderLine.defaultOrderLine,
        // defaultOrderLine has a fixed id, so every POL needs its own one
        id: uuid(),
        purchaseOrderId: order.id,
        titleOrPackage: testData.polTitle,
        acquisitionMethod: testData.acquisitionMethodId,
        checkinItems: false,
        cost: {
          listUnitPrice: 20,
          currency: CURRENCY_CODES.USD,
          discountType: ORDER_LINE_DISCOUNT_TYPES.PERCENTAGE,
          quantityPhysical: 2,
          poLineEstimatedPrice: 40,
        },
        locations,
        physical: {
          createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
          materialType: testData.materialTypeId,
        },
      };
    };

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.polTitle = `AT_C584536_POL_${randomPostfix}`;
      testData.targetTitle = `AT_C584536_TARGET_${randomPostfix}`;
      testData.itemBarcodeOrder1 = `AT_C584536_Barcode1_${randomPostfix}`;
      testData.itemBarcodeOrder2 = `AT_C584536_Barcode2_${randomPostfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C584536_Organization_${randomPostfix}`,
      };
      testData.order1 = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });
      testData.order2 = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });

      const [targetInstance] = InventoryInstances.generateFolioInstances({
        count: 1,
        instanceTitlePrefix: testData.targetTitle,
        holdingsCount: 1,
        itemsCount: 0,
      });
      testData.targetInstanceId = targetInstance.instanceId;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Preconditions: user has affiliations in the central and member tenants with required capabilities
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      cy.setTenant(Affiliations.College);

      // Shared data for the instances and orders below. Each holding has its own location,
      // so the holdings of the POLs are not merged
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 1).then((location) => {
        testData.location1 = location;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 2).then((location) => {
        testData.location2 = location;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 3).then((location) => {
        testData.location3 = location;
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE}"`,
      }).then(({ body }) => {
        testData.acquisitionMethodId = body.acquisitionMethods[0].id;
      });
      MaterialTypes.getMaterialTypesViaApi().then(({ mtypes }) => {
        testData.materialTypeId = mtypes[0].id;
      });
      Organizations.createOrganizationViaApi(testData.organization);

      // Precondition: Order #1 in Open status with one PO line (Synchronized, quantity 2, Holding 1 and Holding 2)
      Orders.createOrderViaApi(testData.order1).then((order) => {
        testData.order1 = order;
      });
      cy.then(() => {
        OrderLines.createOrderLineViaApi(
          createOrderLine({
            order: testData.order1,
            locations: [
              { locationId: testData.location1.id, quantity: 1, quantityPhysical: 1 },
              { locationId: testData.location2.id, quantity: 1, quantityPhysical: 1 },
            ],
          }),
        ).then((orderLine) => {
          testData.orderLine1Id = orderLine.id;
        });
      });
      cy.then(() => {
        Orders.updateOrderViaApi({ ...testData.order1, workflowStatus: ORDER_STATUSES.OPEN });
      });
      cy.then(() => {
        OrderLines.getOrderLineByIdViaApi(testData.orderLine1Id).then((orderLine) => {
          testData.orderLine1 = orderLine;
          [testData.holding1Id, testData.holding2Id] = orderLine.locations.map(
            ({ holdingId }) => holdingId,
          );
        });
      });

      // Precondition: Order #2 in Open status with one PO line with the same title (Instance A),
      // linked to the existing Holding 1 and the new Holding 3
      Orders.createOrderViaApi(testData.order2).then((order) => {
        testData.order2 = order;
      });
      cy.then(() => {
        OrderLines.createOrderLineViaApi({
          ...createOrderLine({
            order: testData.order2,
            locations: [
              { holdingId: testData.holding1Id, quantity: 1, quantityPhysical: 1 },
              { locationId: testData.location3.id, quantity: 1, quantityPhysical: 1 },
            ],
          }),
          instanceId: testData.orderLine1.instanceId,
        }).then((orderLine) => {
          testData.orderLine2Id = orderLine.id;
        });
      });
      cy.then(() => {
        Orders.updateOrderViaApi({ ...testData.order2, workflowStatus: ORDER_STATUSES.OPEN });
      });
      cy.then(() => {
        OrderLines.getOrderLineByIdViaApi(testData.orderLine2Id).then((orderLine) => {
          testData.orderLine2 = orderLine;
          testData.holding3Id = orderLine.locations.find(
            ({ holdingId }) => holdingId !== testData.holding1Id,
          ).holdingId;
        });
      });

      // Preconditions: one piece from Holding 1 (Order #1) and one piece from Holding 3 (Order #2)
      // have barcodes and are received
      cy.then(() => {
        [
          {
            orderLineId: testData.orderLine1Id,
            holdingId: testData.holding1Id,
            barcode: testData.itemBarcodeOrder1,
          },
          {
            orderLineId: testData.orderLine2Id,
            holdingId: testData.holding3Id,
            barcode: testData.itemBarcodeOrder2,
          },
        ].forEach(({ orderLineId, holdingId, barcode }) => {
          Pieces.getOrderPiecesViaApi({
            query: `poLineId==${orderLineId} and holdingId==${holdingId}`,
          }).then(({ pieces }) => {
            Receiving.receivePieceViaApi({
              poLineId: orderLineId,
              pieces: [{ ...pieces[0], barcode }],
            });
          });
        });
      });

      // Call numbers distinguish the holdings by name
      cy.then(() => {
        [testData.holding1Id, testData.holding2Id, testData.holding3Id].forEach(
          (holdingId, index) => {
            InventoryHoldings.getHoldingsRecordByIdViaApi(holdingId).then((holding) => {
              InventoryHoldings.updateInventoryHoldingRecordViaApi({
                ...holding,
                callNumber: polHoldingCallNumbers[index],
              });
            });
          },
        );
      });

      // Precondition: another local instance with one holding (location of Holding 1) in the member tenant
      cy.then(() => {
        InventoryInstances.createFolioInstancesViaApi({
          folioInstances: [targetInstance],
          location: testData.location1,
        });
      });
      cy.then(() => {
        InventoryHoldings.getHoldingsRecordsViaApi({
          query: `instanceId==${testData.targetInstanceId}`,
        }).then((holdings) => {
          InventoryHoldings.getHoldingsRecordByIdViaApi(holdings[0].id).then((holding) => {
            InventoryHoldings.updateInventoryHoldingRecordViaApi({
              ...holding,
              callNumber: targetHoldingCallNumber,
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
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.orderLine1.instanceId);
      OrderLines.deleteOrderLineViaApi(testData.orderLine1Id, false);
      OrderLines.deleteOrderLineViaApi(testData.orderLine2Id, false);
      Orders.deleteOrderViaApi(testData.order1.id, false);
      Orders.deleteOrderViaApi(testData.order2.id, false);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C584536 ECS | Move holding to another instance when holding contains more than one related PO lines (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C584536'] },
      () => {
        const holding1Label = `${testData.location1.name} >  ${polHoldingCallNumbers[0]}`;
        const holding2Label = `${testData.location2.name} >  ${polHoldingCallNumbers[1]}`;
        const holding3Label = `${testData.location3.name} >  ${polHoldingCallNumbers[2]}`;
        const targetHoldingLabel = `${testData.location1.name} >  ${targetHoldingCallNumber}`;

        // Step 1: Navigate to the "Instance A" details pane from the POL in Preconditions
        InventoryInstances.searchByTitle(testData.polTitle);
        InventoryInstance.waitLoading();
        InventoryInstance.verifyNumberOfItemsInHoldingByName(holding1Label, 2);
        InventoryInstance.verifyNumberOfItemsInHoldingByName(holding2Label, 1);
        InventoryInstance.verifyNumberOfItemsInHoldingByName(holding3Label, 1);
        InventoryInstance.openAccordion(INSTANCE_DETAILS_ACCORDION_LABELS.ACQUISITION);
        InventoryInstance.verifyAcquisitionAccordionOrderLineLink(testData.orderLine1.poLineNumber);
        InventoryInstance.verifyAcquisitionAccordionOrderLineLink(testData.orderLine2.poLineNumber);

        // Step 2: Click "Actions" -> select "Move holdings/items to another instance" option
        InventoryInstance.clickActionsButton();
        InventoryInstance.clickMoveHoldingsToAnotherInstanceButton();
        InventoryInstanceSelectInstanceModal.waitLoading();

        // Step 3: Search for "Instance B" from Preconditions and click on it
        InventoryInstanceSelectInstanceModal.searchByTitle(testData.targetTitle);
        InventoryInstanceSelectInstanceModal.selectInstance();
        InventoryInstancesMovement.verifyHoldingsMoved(holding1Label, '2', {
          instancePaneIndex: 0,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(holding2Label, '1', {
          instancePaneIndex: 0,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(holding3Label, '1', {
          instancePaneIndex: 0,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(targetHoldingLabel, '0', {
          instancePaneIndex: 1,
        });

        // Step 4: Click "Move to" button next to "Holding 1" name on the left pane
        // Step 5: Click on the "Instance B" name
        InventoryInstancesMovement.moveFromMultiple(holding1Label, testData.targetTitle, {
          confirm: false,
        });
        InventoryInstancesMovement.verifyConfirmMovePopupDisplayed();
        InventoryInstancesMovement.verifyConfirmMovePopupHoldingItems(holding1Label, [
          { barcode: testData.itemBarcodeOrder1, status: ITEM_STATUS_NAMES.IN_PROCESS },
          { status: ITEM_STATUS_NAMES.ON_ORDER },
        ]);
        InventoryInstancesMovement.verifyConfirmMovePopupHoldingItems(holding2Label, [
          { status: ITEM_STATUS_NAMES.ON_ORDER },
        ]);
        InventoryInstancesMovement.verifyConfirmMovePopupHoldingItems(holding3Label, [
          { barcode: testData.itemBarcodeOrder2, status: ITEM_STATUS_NAMES.IN_PROCESS },
        ]);

        // Step 6: Click "Continue" button on "Confirm move" popup
        InventoryInstancesMovement.clickConfirmMoveButton();
        InventoryInstancesMovement.checkHoldingsMoveSuccessCallout(3);
        // Left pane: "Instance A" does not contain any holdings
        [holding1Label, holding2Label, holding3Label].forEach((holdingLabel) => {
          InventoryInstancesMovement.verifyHoldingsLocationInInstancePane(
            holdingLabel,
            testData.polTitle,
            false,
          );
        });
        // Right pane: "Instance B" contains the moved holdings and its own holding without items
        InventoryInstancesMovement.verifyHoldingsMoved(holding1Label, '2', {
          instancePaneIndex: 1,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(holding2Label, '1', {
          instancePaneIndex: 1,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(holding3Label, '1', {
          instancePaneIndex: 1,
        });
        InventoryInstancesMovement.verifyHoldingsMoved(targetHoldingLabel, '0', {
          instancePaneIndex: 1,
        });
        InventoryInstance.openHoldings(holding1Label);
        InventoryInstancesMovement.verifyItemBarcodeInHoldings(
          testData.itemBarcodeOrder1,
          holding1Label,
        );
        InventoryInstance.openHoldings(holding3Label);
        InventoryInstancesMovement.verifyItemBarcodeInHoldings(
          testData.itemBarcodeOrder2,
          holding3Label,
        );

        // Step 7: On the left pane scroll down to "Acquisition" accordion
        InventoryInstance.openAccordion(INSTANCE_DETAILS_ACCORDION_LABELS.ACQUISITION, {
          pane: inventoryInstancesMovementPaneFrom,
        });

        [testData.orderLine1.poLineNumber, testData.orderLine2.poLineNumber].forEach(
          (poLineNumber) => {
            InventoryInstance.verifyAcquisitionAccordionOrderLineLink(poLineNumber, {
              pane: inventoryInstancesMovementPaneFrom,
              shouldExist: false,
            });
          },
        );

        // Step 8: On the right pane scroll down to "Acquisition" accordion
        InventoryInstance.openAccordion(INSTANCE_DETAILS_ACCORDION_LABELS.ACQUISITION, {
          pane: inventoryInstancesMovementPaneTo,
        });

        [testData.orderLine1.poLineNumber, testData.orderLine2.poLineNumber].forEach(
          (poLineNumber) => {
            InventoryInstance.verifyAcquisitionAccordionOrderLineLink(poLineNumber, {
              pane: inventoryInstancesMovementPaneTo,
            });
          },
        );

        // Step 9: Click "<Order #1 POL>" hyperlink in "Acquisition" accordion on the right pane
        InventoryInstance.clickAcquisitionOrderLineLink(testData.orderLine1.poLineNumber, {
          pane: inventoryInstancesMovementPaneTo,
        });
        OrderLineDetails.waitLoading();
        OrderLineDetails.verifyLinesDetailTitle(testData.targetTitle);

        // Step 10: Click "Version history" icon - the first card contains "Current version" and "Instance ID"
        OrderLineDetails.openVersionHistory();
        OrderLines.assertVersionHistoryCard({
          index: 0,
          changedFields: [POLINE_DETAILS_FIELDS.TITLE, 'Instance ID'],
        });

        // Step 11: Close "Version history", click "Actions" -> "Receive" on the POL details pane
        OrderLines.closeVersionHistory();
        OrderLines.receiveOrderLinesViaActions();
        Receiving.waitLoading();
        Receiving.checkTitleInReceivingList(testData.targetTitle);
        Receiving.checkTitleInReceivingList(testData.polTitle, { shouldExist: false });

        // Step 12: Click on the title name hyperlink
        Receiving.selectFromResultsList(testData.targetTitle);
        Receiving.waitLoading();
        ReceivingDetails.assertExpectedPiecesTotalCount(1);
        ReceivingDetails.assertReceivedPiecesTotalCount(1);

        // Step 13: Go to the "Order #2 POL" details pane
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderLines();
        OrderLines.selectOrderLineByPolNumber(testData.orderLine2.poLineNumber);
        OrderLineDetails.waitLoading();
        OrderLineDetails.verifyLinesDetailTitle(testData.targetTitle);
      },
    );
  });
});
