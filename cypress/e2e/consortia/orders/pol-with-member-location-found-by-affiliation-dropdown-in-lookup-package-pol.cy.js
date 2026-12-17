import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  ORDER_LINE_FILTER_LABELS,
  ORDER_STATUSES,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import SelectLocationsModal from '../../../support/fragments/finance/modals/selectLocationsModal';
import InventoryHoldings from '../../../support/fragments/inventory/holdings/inventoryHoldings';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import SelectOrderLinesModal from '../../../support/fragments/invoices/modal/selectOrderLinesModal';
import {
  BasicOrderLine,
  NewOrder,
  OrderLineEditForm,
  OrderLines,
  Orders,
} from '../../../support/fragments/orders';
import SelectLocationModal from '../../../support/fragments/orders/modals/selectLocationModal';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import { Locations, ServicePoints } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const memberTenants = [Affiliations.College, Affiliations.University];
    const centralCapabilitySets = [
      CapabilitySets.uiOrdersOrdersEdit,
      CapabilitySets.uiConsortiaSettingsSettingsNetworkOrderingView,
      CapabilitySets.uiInventoryInstanceView,
    ];
    const memberCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const testData = { locations: {}, materialTypes: {}, orders: {} };

    const createOpenPackageOrderWithOrderLine = ({ tenantId, title }) => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
      ).then((order) => {
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.getDefaultOrderLine({
            title,
            purchaseOrderId: order.id,
            specialLocationId: testData.locations[tenantId].location.id,
            specialMaterialTypeId: testData.materialTypes[tenantId].id,
            acquisitionMethod: testData.acquisitionMethod.id,
          }),
          isPackage: true,
          locations: [
            {
              locationId: testData.locations[tenantId].location.id,
              tenantId,
              quantity: 1,
              quantityPhysical: 1,
            },
          ],
        }).then((orderLine) => {
          testData.orders[tenantId] = { order, orderLine };
          Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
        });
      });
    };

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();

      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C476745_Organization_${randomPostfix}`,
      };
      testData.collegePackageTitle = `AT_C476745_PackagePOL_college_${randomPostfix}`;
      testData.universityPackageTitle = `AT_C476745_PackagePOL_university_${randomPostfix}`;
      testData.pendingOrderLineTitle = `AT_C476745_PendingOrderLine_${randomPostfix}`;
      testData.packageInstanceTitle = `AT_C476745_FolioInstance_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.resetTenant();
      cy.getAdminToken();

      // Precondition 3: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: a unique location exists in each Member tenant
      memberTenants.forEach((tenantId) => {
        cy.setTenant(tenantId);
        cy.getMaterialTypes({ limit: 1 }).then((materialType) => {
          testData.materialTypes[tenantId] = materialType;
        });
        ServicePoints.getViaApi({ limit: 1 }).then((servicePoints) => {
          const { location, campus, institution, library } = Locations.getDefaultLocation({
            servicePointId: servicePoints[0].id,
            locationName: `AT_C476745_Location_${tenantId}_${randomPostfix}`,
          });

          Locations.createViaApi(location);
          testData.locations[tenantId] = {
            location,
            relations: {
              libraryId: library.id,
              campusId: campus.id,
              institutionId: institution.id,
            },
          };
        });
      });
      cy.resetTenant();

      Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
        testData.organization.id = organizationId;
      });
      cy.getMaterialTypes({ limit: 1 }).then((materialType) => {
        testData.materialType = materialType;
      });
      Locations.getViaApiAnyDefault().then((locations) => {
        testData.centralLocation = locations[0];
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
      }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });
      InventoryInstance.createInstanceViaApi({ instanceTitle: testData.packageInstanceTitle }).then(
        ({ instanceData }) => {
          testData.instanceId = instanceData.instanceId;
        },
      );

      // Preconditions 4-5: Open orders with one Package PO line each in Central tenant, locations from Member 1 and Member 2
      cy.then(() => {
        createOpenPackageOrderWithOrderLine({
          tenantId: Affiliations.College,
          title: testData.collegePackageTitle,
        });
        createOpenPackageOrderWithOrderLine({
          tenantId: Affiliations.University,
          title: testData.universityPackageTitle,
        });
      });

      // Precondition 4: one title is added to the Package PO line of Order #1
      cy.then(() => {
        OrderLines.addPackageTitleViaApi({
          title: testData.packageInstanceTitle,
          poLineId: testData.orders[Affiliations.College].orderLine.id,
          instanceId: testData.instanceId,
        });
      });

      // Precondition 8: Pending order with PO line exists in Central tenant
      cy.then(() => {
        Orders.createOrderViaApi(
          NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        ).then((order) => {
          testData.pendingOrder = order;

          OrderLines.createOrderLineViaApi(
            BasicOrderLine.getDefaultOrderLine({
              title: testData.pendingOrderLineTitle,
              purchaseOrderId: order.id,
              specialLocationId: testData.centralLocation.id,
              specialMaterialTypeId: testData.materialType.id,
              acquisitionMethod: testData.acquisitionMethod.id,
            }),
          );
        });
      });

      // Preconditions 6-7: user has affiliations in Central, Member 1 and Member 2 with required capability sets
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        memberTenants.forEach((tenantId) => {
          cy.assignAffiliationToUser(tenantId, testData.user.userId);
          cy.setTenant(tenantId);
          cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
          cy.resetTenant();
        });
      });

      // Preconditions 7-8: user is logged into Central tenant on "Orders" app with details pane open for the pending order
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password);
        ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();
        Orders.selectOrderByPONumber(testData.pendingOrder.poNumber);
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);

      memberTenants.forEach((tenantId) => {
        cy.setTenant(tenantId);
        InventoryHoldings.deleteHoldingRecordByLocationIdViaApi(
          testData.locations[tenantId].location.id,
        );
      });
      cy.resetTenant();
      memberTenants.forEach((tenantId) => {
        const { order, orderLine } = testData.orders[tenantId];

        OrderLines.deleteOrderLineViaApi(orderLine.id, false);
        Orders.deleteOrderViaApi(order.id, false);
      });
      Orders.deleteOrderViaApi(testData.pendingOrder.id, false);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
      Organizations.deleteOrganizationViaApi(testData.organization.id);

      memberTenants.forEach((tenantId) => {
        cy.setTenant(tenantId);
        Locations.deleteViaApi({
          id: testData.locations[tenantId].location.id,
          ...testData.locations[tenantId].relations,
        });
      });
    });

    it(
      'C476745 POL with location from member tenant can be found using "Affiliation" dropdown in "Location" filter in "Lookup package POL" from "Orders" app (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C476745', 'LOC'] },
      () => {
        const collegeLocationName = testData.locations[Affiliations.College].location.name;
        const universityLocationName = testData.locations[Affiliations.University].location.name;
        const { collegePackageTitle, universityPackageTitle } = testData;

        // Step 1: Click on POL record in "PO lines" accordion and click "Actions" -> "Edit" on POL details pane
        OrderLines.selectPOLInOrder();
        OrderLines.editPOLInOrder();
        OrderLineEditForm.waitLoading();

        // Step 2: In "Item details" accordion click on "Lookup package POL" link under "Linked package" field
        OrderLineEditForm.clickLookupPackagePolButton();
        SelectOrderLinesModal.verifyModalView({ multiselect: false });

        // Step 3: Click on "Location" facet to expand it
        // Step 4: Click on the "Location look-up" link in "Location" facet
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 5: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 6: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSelectedLocationsInFilter([collegeLocationName]);
        SelectOrderLinesModal.assertSearchResults([collegePackageTitle]);

        // Step 7: Click on the "Location look-up" link in "Location" facet
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 8: Select Member 2 tenant, check the location related to the second order and click "Save"
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSelectedLocationsInFilter([
          collegeLocationName,
          universityLocationName,
        ]);
        SelectOrderLinesModal.assertSearchResults([collegePackageTitle, universityPackageTitle]);

        // Step 9: Click on "x" icon next to "Location" filter on "Search & filter" pane
        SelectOrderLinesModal.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        SelectOrderLinesModal.assertSelectedLocationsInFilter([]);
        SelectOrderLinesModal.assertSearchResults([collegePackageTitle, universityPackageTitle], {
          verifyRowCount: false,
        });
      },
    );
  });
});
