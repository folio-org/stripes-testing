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
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import { InvoiceView, Invoices } from '../../../support/fragments/invoices';
import SelectOrderLinesModal from '../../../support/fragments/invoices/modal/selectOrderLinesModal';
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../../support/fragments/orders';
import SelectLocationModal from '../../../support/fragments/orders/modals/selectLocationModal';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import Receiving from '../../../support/fragments/receiving/receiving';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import { Locations, ServicePoints } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const memberTenants = [Affiliations.College, Affiliations.University];
    const centralCapabilitySets = [
      CapabilitySets.uiInvoiceInvoiceCreate,
      CapabilitySets.uiReceivingCreate,
      CapabilitySets.uiOrdersOrdersView,
      CapabilitySets.uiConsortiaSettingsSettingsNetworkOrderingView,
      CapabilitySets.uiInventoryInstanceView,
    ];
    const testData = { locations: {}, materialTypes: {}, orders: {} };

    const createOpenOrderWithOrderLine = ({ tenantId, title }) => {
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
          OrderLines.getOrderLineByIdViaApi(orderLine.id).then(({ instanceId }) => {
            testData.orders[tenantId].instanceId = instanceId;
          });
        });
      });
    };

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();

      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C468197_Organization_${randomPostfix}`,
      };
      testData.collegeOrderLineTitle = `AT_C468197_OrderLine_college_${randomPostfix}`;
      testData.universityOrderLineTitle = `AT_C468197_OrderLine_university_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.resetTenant();
      cy.getAdminToken();

      // Precondition 3: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 1: all consortium tenants are expected in "Affiliation" dropdown, Central is user's primary affiliation
      cy.getAllTenants().then((tenants) => {
        testData.allTenantNames = tenants.map(({ name, isCentral }) => {
          return isCentral ? `${name} (Primary)` : name;
        });
      });

      // Precondition 2: a unique location exists in each Member tenant
      memberTenants.forEach((tenantId) => {
        cy.setTenant(tenantId);
        cy.getMaterialTypes({ limit: 1 }).then((materialType) => {
          testData.materialTypes[tenantId] = materialType;
        });
        ServicePoints.getViaApi({ limit: 1 }).then((servicePoints) => {
          const { location, campus, institution, library } = Locations.getDefaultLocation({
            servicePointId: servicePoints[0].id,
            locationName: `AT_C468197_Location_${tenantId}_${randomPostfix}`,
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
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
      }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });

      // Preconditions 4-5: Open orders with one PO line each in Central tenant, locations from Member 1 and Member 2
      cy.then(() => {
        createOpenOrderWithOrderLine({
          tenantId: Affiliations.College,
          title: testData.collegeOrderLineTitle,
        });
        createOpenOrderWithOrderLine({
          tenantId: Affiliations.University,
          title: testData.universityOrderLineTitle,
        });
      });

      // Precondition 6: Open Invoice exists in Central tenant
      cy.then(() => {
        Invoices.createInvoiceViaApi({
          vendorId: testData.organization.id,
          accountingCode: testData.organization.erpCode,
        }).then((invoice) => {
          testData.invoice = invoice;
        });
      });

      // Preconditions 7-8: user has affiliations only in Central and Member 1 with required capability sets
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
      });

      // Preconditions 8-9: user is logged into Central tenant on "Orders" app with "Order lines" toggle selected
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password);
        ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderLines();
        OrderLines.waitLoading();
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);
      Invoices.deleteInvoiceViaApi(testData.invoice.id);

      memberTenants.forEach((tenantId) => {
        cy.setTenant(tenantId);
        InventoryHoldings.deleteHoldingRecordByLocationIdViaApi(
          testData.locations[tenantId].location.id,
        );
      });
      cy.resetTenant();
      memberTenants.forEach((tenantId) => {
        const { order, orderLine, instanceId } = testData.orders[tenantId];

        OrderLines.deleteOrderLineViaApi(orderLine.id, false);
        Orders.deleteOrderViaApi(order.id, false);
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instanceId);
      });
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
      'C468197 ECS | "Affiliation" dropdown in "Location" filter contains all tenants regardless user\'s assigned affiliations in "Orders", "Receiving" and "Invoices" apps (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C468197', 'LOC'] },
      () => {
        const collegeLocationName = testData.locations[Affiliations.College].location.name;
        const universityLocationName = testData.locations[Affiliations.University].location.name;
        const { collegeOrderLineTitle, universityOrderLineTitle } = testData;

        // Step 1: Click on "Location" facet to expand it
        // Step 2: Click on the "Location look-up" link in "Location" facet
        OrderLines.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);
        SelectLocationsModal.assertAffiliationOptions(testData.allTenantNames);

        // Step 3: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 4: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        OrderLines.assertTitlesInResults([collegeOrderLineTitle]);

        // Step 5: Click on "x" icon next to "Location" filter on "Search & filter" pane
        OrderLines.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        OrderLines.assertNoFiltersApplied();

        // Step 6: Search for Order #2 using Member 2 tenant in "Affiliation" dropdown
        OrderLines.openLocationLookUp();
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        OrderLines.assertTitlesInResults([universityOrderLineTitle]);

        // Step 7: Navigate to "Receiving" app, expand "Location" facet and click on the "Location look-up" link
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
        Receiving.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);
        SelectLocationsModal.assertAffiliationOptions(testData.allTenantNames);

        // Step 8: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 9: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        Receiving.assertReceivingResults([collegeOrderLineTitle]);

        // Step 10: Click on "x" icon next to "Location" filter on "Search & filter" pane
        Receiving.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        Receiving.verifyChooseFilterMessage();

        // Step 11: Search for Order #2 using Member 2 tenant in "Affiliation" dropdown
        Receiving.openLocationLookUp();
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        Receiving.assertReceivingResults([universityOrderLineTitle]);

        // Step 12: Click "Actions" -> "New" on "Receiving" main page and click "POL number look-up" link
        // Step 12: Expand "Location" facet and click on the "Location look-up" link
        Receiving.clickNewTitleOption();
        Receiving.clickPOLNumberLookUpButton();
        SelectOrderLinesModal.verifyModalView({ multiselect: false });
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);
        SelectLocationsModal.assertAffiliationOptions(testData.allTenantNames);

        // Step 13: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 14: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([collegeOrderLineTitle]);

        // Step 15: Click on "x" icon next to "Location" filter on "Search & filter" pane
        SelectOrderLinesModal.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        SelectOrderLinesModal.checkChooseFilterMessageDisplayed();

        // Step 16: Search for Order #2 using Member 2 tenant in "Affiliation" dropdown
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([universityOrderLineTitle]);
        SelectOrderLinesModal.closeModal();

        // Step 17: Navigate to "Invoices" app, open the Invoice and select "Add line from POL"
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVOICES);
        Invoices.waitLoading();
        Invoices.selectInvoiceByNumber(testData.invoice.vendorInvoiceNo);
        InvoiceView.waitLoading();
        Invoices.openPolSearchPlugin();
        SelectOrderLinesModal.verifyModalView();

        // Step 18: Click on "Location" facet to expand it and click on the "Location look-up" link
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);
        SelectLocationsModal.assertAffiliationOptions(testData.allTenantNames);

        // Step 19: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 20: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([collegeOrderLineTitle]);

        // Step 21: Click on "x" icon next to "Location" filter on "Search & filter" pane
        SelectOrderLinesModal.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        SelectOrderLinesModal.checkChooseFilterMessageDisplayed();

        // Step 22: Search for Order #2 using Member 2 tenant in "Affiliation" dropdown
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([universityOrderLineTitle]);
      },
    );
  });
});
