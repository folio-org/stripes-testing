import { APPLICATION_NAMES, ORDER_STATUSES } from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import { NewOrder, OrderDetails, OrderLines, Orders } from '../../../support/fragments/orders';
import OrderLineDetails from '../../../support/fragments/orders/orderLineDetails';
import OrderLineEditForm from '../../../support/fragments/orders/orderLineEditForm';
import OrderStates from '../../../support/fragments/orders/orderStates';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import InventoryInteractions from '../../../support/fragments/settings/orders/inventoryInteractions';
import { Locations } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix, { randomNDigitNumber } from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const PRODUCT_ID_TYPE = 'ISBN';
    const centralCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiInventoryInstanceStaffSuppressedRecordsView,
    ];
    const memberCapabilitySets = [
      CapabilitySets.uiOrdersOrdersCreate,
      CapabilitySets.uiOrdersOrdersEdit,
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiInventoryInstanceStaffSuppressedRecordsView,
    ];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.isbn = `9781${randomNDigitNumber(9)}`;
      testData.sharedInstanceTitle = `AT_C889752_SharedInstance_${randomPostfix}`;
      testData.localInstanceTitle = `AT_C889752_LocalInstance_${randomPostfix}`;
      testData.orderLineTitle = `AT_C889752_OrderLine_${randomPostfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C889752_Organization_${randomPostfix}`,
      };

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Disable instance matching" is NOT active in the central and member tenants
      InventoryInteractions.getInstanceMatchingSettings().then((settings) => {
        if (settings?.length !== 0) {
          InventoryInteractions.setInstanceMatchingSetting({
            ...settings[0],
            value: JSON.stringify({ isInstanceMatchingDisabled: false }),
          });
        }
      });
      cy.setTenant(Affiliations.College);
      InventoryInteractions.getInstanceMatchingSettings().then((settings) => {
        if (settings?.length !== 0) {
          InventoryInteractions.setInstanceMatchingSetting({
            ...settings[0],
            value: JSON.stringify({ isInstanceMatchingDisabled: false }),
          });
        }
      });
      cy.resetTenant();

      // Preconditions 5-6: user has affiliations in the central and member tenants with required capabilities
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      // Precondition 2: Shared instance (NOT set for deletion) with unique ISBN is created in the central tenant
      cy.getProductIdTypes({ query: `name=="${PRODUCT_ID_TYPE}"` }).then((productIdType) => {
        InventoryInstances.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
          InventoryInstances.createFolioInstanceViaApi({
            instance: {
              instanceTypeId: instanceTypes[0].id,
              title: testData.sharedInstanceTitle,
              identifiers: [{ value: testData.isbn, identifierTypeId: productIdType.id }],
            },
          }).then(({ instanceId }) => {
            testData.sharedInstanceId = instanceId;
            cy.getInstanceHRID(instanceId).then((hrid) => {
              testData.sharedInstanceHrid = hrid;
            });
          });
        });
      });

      cy.setTenant(Affiliations.College);

      // Precondition 3: Local instance with the same ISBN is created in the member tenant and set for deletion
      cy.getProductIdTypes({ query: `name=="${PRODUCT_ID_TYPE}"` }).then((productIdType) => {
        InventoryInstances.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
          InventoryInstances.createFolioInstanceViaApi({
            instance: {
              instanceTypeId: instanceTypes[0].id,
              title: testData.localInstanceTitle,
              identifiers: [{ value: testData.isbn, identifierTypeId: productIdType.id }],
            },
          }).then(({ instanceId }) => {
            testData.localInstanceId = instanceId;
            InstanceRecordView.markAsDeletedViaApi(instanceId);
          });
        });
      });

      // Precondition 4: Pending order without PO line is created in the member tenant
      Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
        testData.organization.id = organizationId;
        Orders.createOrderViaApi(NewOrder.getDefaultOrder({ vendorId: organizationId })).then(
          (order) => {
            testData.order = order;
          },
        );
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College).then((location) => {
        testData.location = location;
      });
      cy.resetTenant();

      // Preconditions 6-7: user is logged into the member tenant, on "Orders" app with the order found
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password);
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();
        Orders.searchByParameter('PO number', testData.order.poNumber);
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken(false);
      Users.deleteViaApi(testData.user.userId);

      cy.setTenant(Affiliations.College);
      Orders.deleteOrderViaApi(testData.order.id, false);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.localInstanceId);
      Organizations.deleteOrganizationViaApi(testData.organization.id);

      cy.resetTenant();
      InventoryInstance.deleteInstanceViaApi(testData.sharedInstanceId);
    });

    it(
      'C889752 ECS | Local instances marked as "Set for Deletion" are excluded from the matching logic when a shared instance with a valid identifier exists (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C889752'] },
      () => {
        // Step 1: Click on the "PO number" link on "Orders" pane for order from Preconditions
        Orders.selectFromResultsList(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);

        // Step 2: Click "Actions" button in the "PO lines" accordion -> Select "Add PO line" option
        OrderLines.addPOLine();
        OrderLineEditForm.waitLoading();

        // Step 3: Fill in "Title" field and add "Product ID" with "Product ID type" from Preconditions
        OrderLineEditForm.fillItemDetails({ title: testData.orderLineTitle });
        OrderLineEditForm.fillProductId({
          productId: testData.isbn,
          productIdType: PRODUCT_ID_TYPE,
          clickAddButton: true,
        });
        OrderLineEditForm.checkItemDetailsSection([
          { label: 'title', conditions: { value: testData.orderLineTitle } },
          { label: 'productId', conditions: { value: testData.isbn } },
          { label: 'productIdType', conditions: { checkedOptionText: PRODUCT_ID_TYPE } },
        ]);

        // Step 4: Fill in all other mandatory fields -> Click "Save & close" button
        OrderLines.POLineInfoWithReceiptNotRequiredStatuswithSelectLocation(testData.location.name);
        OrderLines.submitOrderLine();
        InteractorsTools.checkCalloutMessage(OrderStates.orderLineCreatedSuccessfully);
        OrderLineDetails.waitLoading();

        // Step 5: Go back to the order, click "Actions" -> "Open" and submit the modal
        OrderLines.backToEditingOrder();
        Orders.openOrder();
        OrderDetails.waitLoading();
        OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);

        // Step 6: Click on the PO line record in the "PO lines" accordion
        OrderLines.selectPOLInOrder();
        OrderLineDetails.waitLoading();
        OrderLineDetails.checkItemDetailsSection([
          { key: 'Title', value: testData.orderLineTitle },
        ]);
        OrderLineDetails.checkLinkedInstancesTableContent([
          { title: testData.sharedInstanceTitle },
        ]);

        // Step 7: Click on the Title name in the "Item details" accordion
        OrderLines.openInstanceInPOL(testData.orderLineTitle);
        InstanceRecordView.verifyInstanceRecordViewOpened();
        InventoryInstance.checkInstanceTitle(testData.sharedInstanceTitle);
        InventoryInstance.checkSharedTextInDetailView();
        InstanceRecordView.verifyInstanceHridValue(testData.sharedInstanceHrid);
        cy.url().should('include', testData.sharedInstanceId);
        InstanceRecordView.verifyResourceIdentifier(PRODUCT_ID_TYPE, testData.isbn, 0);
      },
    );
  });
});
