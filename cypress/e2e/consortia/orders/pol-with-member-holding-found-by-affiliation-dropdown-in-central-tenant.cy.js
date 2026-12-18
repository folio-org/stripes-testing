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
import { InvoiceView, Invoices } from '../../../support/fragments/invoices';
import SelectOrderLinesModal from '../../../support/fragments/invoices/modal/selectOrderLinesModal';
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../../support/fragments/orders';
import SelectLocationModal from '../../../support/fragments/orders/modals/selectLocationModal';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import Receiving from '../../../support/fragments/receiving/receiving';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import MaterialTypes from '../../../support/fragments/settings/inventory/materialTypes';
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
    const memberCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const testData = { locations: {}, holdings: {}, orders: {} };

    const createOpenOrderWithOrderLine = ({ tenantId, title }) => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
      ).then((order) => {
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.getDefaultOrderLine({
            title,
            instanceId: testData.instanceId,
            purchaseOrderId: order.id,
            specialLocationId: testData.locations[tenantId].location.id,
            specialMaterialTypeId: testData.materialTypeIds[0],
            acquisitionMethod: testData.acquisitionMethod.id,
          }),
          locations: [
            {
              holdingId: testData.holdings[tenantId].id,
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
        name: `AT_C468190_Organization_${randomPostfix}`,
      };
      testData.instanceTitle = `AT_C468190_FolioInstance_${randomPostfix}`;
      testData.collegeOrderLineTitle = `AT_C468190_OrderLine_college_${randomPostfix}`;
      testData.universityOrderLineTitle = `AT_C468190_OrderLine_university_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.resetTenant();
      cy.getAdminToken();

      // Precondition 2: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 1: a unique location exists in each Member tenant
      memberTenants.forEach((tenantId) => {
        cy.setTenant(tenantId);
        ServicePoints.getViaApi({ limit: 1 }).then((servicePoints) => {
          const { location, campus, institution, library } = Locations.getDefaultLocation({
            servicePointId: servicePoints[0].id,
            locationName: `AT_C468190_Location_${tenantId}_${randomPostfix}`,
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
      // Material type must exist in Central and both Member tenants, items are created in Member tenants on order opening
      MaterialTypes.getMaterialTypesViaApi({ limit: 1000 }).then(({ mtypes }) => {
        testData.materialTypeIds = mtypes.map(({ id }) => id);
      });
      memberTenants.forEach((tenantId) => {
        cy.setTenant(tenantId);
        MaterialTypes.getMaterialTypesViaApi({ limit: 1000 }).then(({ mtypes }) => {
          const memberMaterialTypeIds = mtypes.map(({ id }) => id);

          testData.materialTypeIds = testData.materialTypeIds.filter((id) => {
            return memberMaterialTypeIds.includes(id);
          });
        });
      });
      cy.resetTenant();
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
      }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });

      // Precondition 3: shared Instance with Holdings in Member 1 and Member 2 and no items
      InventoryInstance.createInstanceViaApi({ instanceTitle: testData.instanceTitle }).then(
        ({ instanceData }) => {
          testData.instanceId = instanceData.instanceId;
        },
      );
      cy.then(() => {
        memberTenants.forEach((tenantId) => {
          cy.setTenant(tenantId);
          InventoryHoldings.getHoldingsFolioSource().then((folioSource) => {
            InventoryHoldings.createHoldingRecordViaApi({
              instanceId: testData.instanceId,
              permanentLocationId: testData.locations[tenantId].location.id,
              sourceId: folioSource.id,
            }).then((holding) => {
              testData.holdings[tenantId] = holding;
            });
          });
        });
        cy.resetTenant();
      });

      // Preconditions 4-5: Open orders with one PO line each in Central tenant, holdings from Member 1 and Member 2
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

      // Precondition 7: user has affiliations in Central, Member 1 and Member 2 with required capability sets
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

      // Precondition 8: user is logged into Central tenant on "Orders" app with "Order lines" toggle selected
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
        const { order, orderLine } = testData.orders[tenantId];

        OrderLines.deleteOrderLineViaApi(orderLine.id, false);
        Orders.deleteOrderViaApi(order.id, false);
      });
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
      'C468190 POL with holding from member tenant can be found using "Affiliation" dropdown in "Location" filter in Central tenant in "Orders", "Receiving" and "Invoices" app (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C468190', 'LOC'] },
      () => {
        const collegeLocationName = testData.locations[Affiliations.College].location.name;
        const universityLocationName = testData.locations[Affiliations.University].location.name;
        const { collegeOrderLineTitle, universityOrderLineTitle } = testData;

        // Step 1: Click on "Location" facet to expand it
        // Step 2: Click on the "Location look-up" link in "Location" facet
        OrderLines.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 3: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 4: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        OrderLines.assertTitlesInResults([collegeOrderLineTitle]);

        // Step 5: Click on the "Location look-up" link in "Location" facet
        OrderLines.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 6: Select Member 2 tenant, check the location related to the second order and click "Save"
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        OrderLines.assertTitlesInResults([collegeOrderLineTitle, universityOrderLineTitle]);

        // Step 7: Click "x" next to "Location" filter, then select only the location related to the second order
        OrderLines.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        OrderLines.openLocationLookUp();
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        OrderLines.assertTitlesInResults([universityOrderLineTitle]);

        // Step 8: Click on "x" icon next to "Location" filter on "Search & filter" pane
        OrderLines.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        OrderLines.assertNoFiltersApplied();

        // Step 9: Navigate to "Receiving" app and click on "Location" facet to expand it
        // Step 10: Click on the "Location look-up" link in "Location" facet
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
        Receiving.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 11: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 12: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        Receiving.assertReceivingResults([collegeOrderLineTitle]);

        // Step 13: Click on the "Location look-up" link in "Location" facet
        Receiving.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 14: Select Member 2 tenant, check the location related to the second order and click "Save"
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        Receiving.assertReceivingResults([collegeOrderLineTitle, universityOrderLineTitle]);

        // Step 15: Click on the "x" icon next to the location related to the first order in "Location" dropdown area
        // TODO: enable after UISACQCOMP-211 is implemented (the "x" on the location chip is disabled for now)

        // Step 16: Click on "x" icon next to "Location" filter on "Search & filter" pane
        Receiving.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        Receiving.verifyChooseFilterMessage();

        // Step 17: Click "Actions" -> "New" and click "POL number look-up" link under "POL number" field
        Receiving.clickNewTitleOption();
        Receiving.clickPOLNumberLookUpButton();
        SelectOrderLinesModal.verifyModalView({ multiselect: false });

        // Step 18: Click on "Location" facet to expand it and click on the "Location look-up" link
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 19: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 20: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([collegeOrderLineTitle]);

        // Step 21: Click on the "Location look-up" link in "Location" facet
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 22: Select Member 2 tenant, check the location related to the second order and click "Save"
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([
          collegeOrderLineTitle,
          universityOrderLineTitle,
        ]);

        // Step 23: Click on the "x" icon next to the location related to the first order in "Location" dropdown area
        // TODO: enable after UISACQCOMP-211 is implemented (the "x" on the location chip is disabled for now)

        // Step 24: Click on "x" icon next to "Location" filter on "Search & filter" pane
        SelectOrderLinesModal.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        SelectOrderLinesModal.checkChooseFilterMessageDisplayed();
        SelectOrderLinesModal.closeModal();

        // Step 25: Navigate to "Invoices" app, open the Invoice and select "Add line from POL"
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVOICES);
        Invoices.waitLoading();
        Invoices.selectInvoiceByNumber(testData.invoice.vendorInvoiceNo);
        InvoiceView.waitLoading();
        Invoices.openPolSearchPlugin();
        SelectOrderLinesModal.verifyModalView();

        // Step 26: Click on "Location" facet to expand it and click on the "Location look-up" link
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 27: Select Member 1 tenant in "Affiliation" dropdown
        SelectLocationsModal.selectAffiliation(tenantNames.college);
        SelectLocationModal.verifyNoLocationsFound(universityLocationName);

        // Step 28: Check the checkbox next to the location related to the first order and click "Save"
        SelectLocationModal.selectLocation(collegeLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([collegeOrderLineTitle]);

        // Step 29: Click on the "Location look-up" link in "Location" facet
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationsModal.assertSelectedAffiliation(tenantNames.central);

        // Step 30: Select Member 2 tenant, check the location related to the second order and click "Save"
        SelectLocationsModal.selectAffiliation(tenantNames.university);
        SelectLocationModal.selectLocation(universityLocationName, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([
          collegeOrderLineTitle,
          universityOrderLineTitle,
        ]);

        // Step 31: Click on the "x" icon next to the location related to the first order in "Location" dropdown area
        // TODO: enable after UISACQCOMP-211 is implemented (the "x" on the location chip is disabled for now)

        // Step 32: Click on "x" icon next to "Location" filter on "Search & filter" pane
        SelectOrderLinesModal.clearFilter(ORDER_LINE_FILTER_LABELS.LOCATION);
        SelectOrderLinesModal.checkChooseFilterMessageDisplayed();
      },
    );
  });
});
