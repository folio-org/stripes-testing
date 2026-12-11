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
    const ISBN = '9781234567897';
    const centralCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersCreate,
      CapabilitySets.uiOrdersOrdersEdit,
    ];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.instanceTitle = `AT_C784409_SharedInstance_${randomPostfix}`;
      testData.orderLineTitle = `AT_C784409_OrderLine_${randomPostfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C784409_Organization_${randomPostfix}`,
      };

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Delete leftover instances with the hardcoded ISBN to keep it unique
      InventorySearchAndFilter.getInstancesByIdentifierViaApi(ISBN).then((response) => {
        response.instances?.forEach(({ id }) => {
          InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(id);
        });
      });

      // Preconditions 4-5: user is created in central tenant and affiliated with the member tenant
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
              title: testData.instanceTitle,
              identifiers: [{ value: ISBN, identifierTypeId: productIdType.id }],
            },
          }).then(({ instanceId }) => {
            testData.instanceId = instanceId;
            cy.getInstanceHRID(instanceId).then((hrid) => {
              testData.instanceHrid = hrid;
            });
          });
        });
      });

      cy.setTenant(Affiliations.College);

      // Precondition 1: "Disable instance matching" is NOT active in the member tenant
      InventoryInteractions.getInstanceMatchingSettings().then((settings) => {
        if (settings?.length !== 0) {
          InventoryInteractions.setInstanceMatchingSetting({
            ...settings[0],
            value: JSON.stringify({ isInstanceMatchingDisabled: false }),
          });
        }
      });

      // Precondition 3: Pending order without PO line is created in the member tenant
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

      // Precondition 6: user is logged in the member tenant, in "Orders" app with the order found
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
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
      Organizations.deleteOrganizationViaApi(testData.organization.id);

      cy.resetTenant();
      InventoryInstance.deleteInstanceViaApi(testData.instanceId);
    });

    it(
      'C784409 ECS | Shadow instance is created instead of local when a local order matches a shared title (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C784409'] },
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
        OrderLineDetails.checkLinkedInstancesTableContent([{ title: testData.instanceTitle }]);

        // Step 7: Check the content of the response from the "GET" request to /inventory/instances
        cy.wait('@getInstances').then(({ response }) => {
          const instance = response.body.instances.find(({ id }) => id === testData.instanceId);

          expect(instance).to.include({
            hrid: testData.instanceHrid,
            source: INSTANCE_SOURCE_NAMES.CONSORTIUM_FOLIO,
            title: testData.instanceTitle,
          });
        });

        // Step 8: Click on the Title name in the "Item details" accordion
        OrderLines.openInstanceInPOL(testData.orderLineTitle);
        InstanceRecordView.verifyInstanceRecordViewOpened();
        InventoryInstance.checkInstanceTitle(testData.instanceTitle);
        InstanceRecordView.verifyInstanceHridValue(testData.instanceHrid);
        cy.url().should('include', testData.instanceId);

        // Step 9: Search by ISBN from Preconditions
        InventorySearchAndFilter.clearDefaultHeldbyFilter();
        InventorySearchAndFilter.searchByParameter(PRODUCT_ID_TYPE, ISBN);
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifySearchResult(testData.instanceTitle);
        InventorySearchAndFilter.verifySharedIconForResult(testData.instanceTitle);
      },
    );
  });
});
