import {
  APPLICATION_NAMES,
  INSTANCE_SOURCE_NAMES,
  ORDER_STATUSES,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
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
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const PRODUCT_ID_TYPE = 'ISBN';
    const ISBN = '9789876543217';
    const centralCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersCreate,
      CapabilitySets.uiOrdersOrdersEdit,
    ];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.sharedInstanceTitle = `AT_C784479_SharedInstance_${randomPostfix}`;
      testData.localInstanceTitle = `AT_C784479_LocalInstance_${randomPostfix}`;
      testData.orderLineTitle = `AT_C784479_OrderLine_${randomPostfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C784479_Organization_${randomPostfix}`,
      };

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Delete leftover instances with the hardcoded ISBN to keep it unique
      cy.setTenant(Affiliations.College);
      InventorySearchAndFilter.getInstancesByIdentifierViaApi(ISBN).then((response) => {
        response.instances?.forEach(({ id }) => {
          InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(id);
        });
      });
      cy.resetTenant();
      InventorySearchAndFilter.getInstancesByIdentifierViaApi(ISBN).then((response) => {
        response.instances?.forEach(({ id }) => {
          InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(id);
        });
      });

      // Preconditions 5-6: user is created in central tenant and affiliated with the member tenant
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      // Precondition 2: Shared instance with valid and unique ISBN is created in the central tenant
      cy.getProductIdTypes({ query: `name=="${PRODUCT_ID_TYPE}"` }).then((productIdType) => {
        InventoryInstances.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
          InventoryInstances.createFolioInstanceViaApi({
            instance: {
              instanceTypeId: instanceTypes[0].id,
              title: testData.sharedInstanceTitle,
              identifiers: [{ value: ISBN, identifierTypeId: productIdType.id }],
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

      // Precondition 3: Local instance with the same ISBN is created in the member tenant
      cy.getProductIdTypes({ query: `name=="${PRODUCT_ID_TYPE}"` }).then((productIdType) => {
        InventoryInstances.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
          InventoryInstances.createFolioInstanceViaApi({
            instance: {
              instanceTypeId: instanceTypes[0].id,
              title: testData.localInstanceTitle,
              identifiers: [{ value: ISBN, identifierTypeId: productIdType.id }],
            },
          }).then(({ instanceId }) => {
            testData.localInstanceId = instanceId;
            cy.getInstanceHRID(instanceId).then((hrid) => {
              testData.localInstanceHrid = hrid;
            });
          });
        });
      });

      // Precondition 1: "Disable instance matching" is NOT active in the member tenant
      InventoryInteractions.getInstanceMatchingSettings().then((settings) => {
        if (settings?.length !== 0) {
          InventoryInteractions.setInstanceMatchingSetting({
            ...settings[0],
            value: JSON.stringify({ isInstanceMatchingDisabled: false }),
          });
        }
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

      // Preconditions 6-7: user is logged in the member tenant, in "Orders" app with the order found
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
      'C784479 ECS | Local instance is used when product ID matches both local and shared titles — no new instance is created (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C784479'] },
      () => {
        // Step 1: Click on "PO number" link on "Orders" pane for order from Preconditions
        Orders.selectFromResultsList(testData.order.poNumber);
        OrderDetails.waitLoading();
        OrderDetails.checkOrderStatus(ORDER_STATUSES.PENDING);

        // Step 2: Click "Actions" button in the "PO lines" accordion and select "Add PO line" option
        OrderLines.addPOLine();
        OrderLineEditForm.waitLoading();

        // Step 3: Fill in "Title" field and add "Product ID" with "Product ID type" from Preconditions
        OrderLineEditForm.fillItemDetails({ title: testData.orderLineTitle });
        OrderLineEditForm.fillProductId({
          productId: ISBN,
          productIdType: PRODUCT_ID_TYPE,
          clickAddButton: true,
        });
        OrderLineEditForm.checkItemDetailsSection([
          { label: 'title', conditions: { value: testData.orderLineTitle } },
          { label: 'productId', conditions: { value: ISBN } },
          { label: 'productIdType', conditions: { checkedOptionText: PRODUCT_ID_TYPE } },
        ]);

        // Step 4: Fill in all other mandatory fields and click "Save & close" button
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
        cy.intercept({ method: 'GET', pathname: '/inventory/instances' }).as('getInstances');
        OrderLines.selectPOLInOrder();
        OrderLineDetails.waitLoading();
        OrderLineDetails.checkItemDetailsSection([
          { key: 'Title', value: testData.orderLineTitle },
        ]);
        OrderLineDetails.checkLinkedInstancesTableContent([{ title: testData.localInstanceTitle }]);

        // Step 7: Check the content of the response from the "GET" request to /inventory/instances
        cy.wait('@getInstances').then(({ response }) => {
          const instance = response.body.instances.find(
            ({ id }) => id === testData.localInstanceId,
          );

          expect(instance).to.include({
            hrid: testData.localInstanceHrid,
            source: INSTANCE_SOURCE_NAMES.FOLIO,
            title: testData.localInstanceTitle,
          });
        });

        // Step 8: Click on the Title name in the "Item details" accordion
        OrderLines.openInstanceInPOL(testData.orderLineTitle);
        InstanceRecordView.verifyInstanceRecordViewOpened();
        InventoryInstance.checkInstanceTitle(testData.localInstanceTitle);
        InstanceRecordView.verifyInstanceHridValue(testData.localInstanceHrid);
        cy.url().should('include', testData.localInstanceId);

        // Step 9: Search by ISBN from Preconditions
        InventorySearchAndFilter.clearDefaultHeldbyFilter();
        InventorySearchAndFilter.searchByParameter(PRODUCT_ID_TYPE, ISBN);
        InventorySearchAndFilter.verifyNumberOfSearchResults(2);
        InventorySearchAndFilter.verifySearchResult(testData.sharedInstanceTitle);
        InventorySearchAndFilter.verifySharedIconForResult(testData.sharedInstanceTitle);
        InventorySearchAndFilter.verifySearchResult(testData.localInstanceTitle);
        InventorySearchAndFilter.verifySharedIconForResult(testData.localInstanceTitle, false);

        // Step 10: Switch active affiliation to Central tenant and search by ISBN in "Inventory"
        ConsortiumManager.switchActiveAffiliation(tenantNames.college, tenantNames.central);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
        InventorySearchAndFilter.searchByParameter(PRODUCT_ID_TYPE, ISBN);
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifySearchResult(testData.sharedInstanceTitle);
        InventoryInstances.selectInstanceByTitle(testData.sharedInstanceTitle);
        InstanceRecordView.verifyInstanceRecordViewOpened();
        InventoryInstance.checkInstanceTitle(testData.sharedInstanceTitle);
        InstanceRecordView.verifyInstanceHridValue(testData.sharedInstanceHrid);
        cy.url().should('include', testData.sharedInstanceId);
      },
    );
  });
});
