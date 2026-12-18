import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  CURRENCY_CODES,
  INSTANCE_DETAILS_ACCORDION_LABELS,
  ORDER_LINE_DISCOUNT_TYPES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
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
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../../support/fragments/orders';
import OrderLineDetails from '../../../support/fragments/orders/orderLineDetails';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import MaterialTypes from '../../../support/fragments/settings/inventory/materialTypes';
import { Locations } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const centralCapabilitySets = [CapabilitySets.uiReceivingView];
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryHoldingsMove,
      CapabilitySets.uiInventoryItemMove,
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersView,
      CapabilitySets.uiReceivingView,
    ];
    const polHoldingCallNumber = 'polHolding';
    const targetHoldingCallNumbers = ['targetHolding-0', 'targetHolding-1'];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.polTitle = `AT_C569614_POL_${randomPostfix}`;
      testData.targetTitle = `AT_C569614_TARGET_${randomPostfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C569614_Organization_${randomPostfix}`,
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

      // Precondition: another instance with two holdings is created in the member tenant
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

      // Precondition: Open order with one PO line (Synchronized, quantity 1, Instance-Holding-Item)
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
            quantityPhysical: 1,
            poLineEstimatedPrice: 20,
          },
          locations: [{ locationId: testData.location.id, quantity: 1, quantityPhysical: 1 }],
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
      cy.then(() => {
        InventoryHoldings.getHoldingsRecordsViaApi({
          query: `instanceId==${testData.orderLine.instanceId}`,
        }).then((holdings) => {
          holdings.forEach(({ id }) => {
            InventoryHoldings.getHoldingsRecordByIdViaApi(id).then((holding) => {
              InventoryHoldings.updateInventoryHoldingRecordViaApi({
                ...holding,
                callNumber: polHoldingCallNumber,
              });
            });
          });
        });
      });
      cy.resetTenant();

      // Preconditions: user is logged into the member tenant on the "Inventory" app
      cy.then(() => {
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
      OrderLines.deleteOrderLineViaApi(testData.orderLineId, false);
      Orders.deleteOrderViaApi(testData.order.id, false);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.targetInstanceId);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.orderLine.instanceId);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      cy.resetTenant();
    });

    it(
      'C569614 ECS | Alert does not appear when moving holding to another instance (related POL contains only this holding) (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C569614'] },
      () => {
        const polHoldingLabel = `${testData.location.name} >  ${polHoldingCallNumber}`;
        const targetHoldingLabels = targetHoldingCallNumbers.map(
          (callNumber) => `${testData.location.name} >  ${callNumber}`,
        );

        // Step 1: Navigate to the instance details pane from the POL in Preconditions
        InventoryInstances.searchByTitle(testData.polTitle);
        InventoryInstance.waitLoading();
        InventoryInstance.verifyNumberOfItemsInHoldingByName(polHoldingLabel, 1);
        InventoryInstance.openAccordion(INSTANCE_DETAILS_ACCORDION_LABELS.ACQUISITION);
        InventoryInstance.verifyAcquisitionAccordionOrderLineLink(testData.orderLine.poLineNumber);

        // Step 2: Click "Actions" -> select "Move holdings/items to another instance" option
        InventoryInstance.clickActionsButton();
        InventoryInstance.clickMoveHoldingsToAnotherInstanceButton();
        InventoryInstanceSelectInstanceModal.waitLoading();
        InventoryInstanceSelectInstanceModal.verifyAffiliationsDropdownAbsent();

        // Step 3: Search for the instance from Preconditions and click on it
        InventoryInstanceSelectInstanceModal.searchByTitle(testData.targetTitle);
        InventoryInstanceSelectInstanceModal.selectInstance();
        InventoryInstancesMovement.verifyHoldingsMoved(polHoldingLabel, '1', {
          instancePaneIndex: 0,
        });

        targetHoldingLabels.forEach((holdingLabel) => {
          InventoryInstancesMovement.verifyHoldingsMoved(holdingLabel, '0', {
            instancePaneIndex: 1,
          });
        });

        // Step 4: Click "Move to" button next to the holding name on the left pane
        // Step 5: Click on the instance from Preconditions name
        InventoryInstancesMovement.moveFromMultiple(polHoldingLabel, testData.targetTitle, {
          confirm: false,
        });
        InventoryInstancesMovement.verifyConfirmMovePopupContent(1, testData.targetTitle);

        // Step 6: Click "Continue" button on "Confirm move" popup
        InventoryInstancesMovement.clickConfirmMoveButton();
        InventoryInstancesMovement.checkHoldingsMoveSuccessCallout(1);
        InventoryInstancesMovement.verifyHoldingsLocationInInstancePane(
          polHoldingLabel,
          testData.polTitle,
          false,
        );
        InventoryInstancesMovement.verifyHoldingsMoved(polHoldingLabel, '1', {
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
      },
    );
  });
});
