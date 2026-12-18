import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  CENTRAL_ORDERING_DEFAULT_RECEIVING_SEARCH_VALUES,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { InvoiceView, Invoices } from '../../../support/fragments/invoices';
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
import Receiving from '../../../support/fragments/receiving/receiving';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import SettingsOrders from '../../../support/fragments/settings/orders/settingsOrders';
import { Locations, ServicePoints } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const centralCapabilitySets = [
      CapabilitySets.uiConsortiaSettingsSettingsNetworkOrderingView,
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiReceivingCreate,
    ];
    const memberCapabilitySets = [
      CapabilitySets.uiInvoiceInvoiceCreate,
      CapabilitySets.uiOrdersOrdersEdit,
      CapabilitySets.uiReceivingCreate,
      CapabilitySets.uiInventoryInstanceView,
    ];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();

      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C473258_Organization_${randomPostfix}`,
      };
      testData.orderLineTitle = `AT_C473258_OrderLine_${randomPostfix}`;
      testData.packageTitle = `AT_C473258_PackagePOL_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.resetTenant();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      cy.setTenant(Affiliations.College);

      // Precondition 2: "Active affiliation only" setting is selected in Member tenant
      SettingsOrders.setCentralOrderingDefaultReceivingSearchViaApi(
        CENTRAL_ORDERING_DEFAULT_RECEIVING_SEARCH_VALUES.ACTIVE_AFFILIATION_ONLY,
      );

      Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
        testData.organization.id = organizationId;
      });
      // Unique location, so the POLs are on the first page of results in a busy environment
      ServicePoints.getViaApi({ limit: 1 }).then((servicePoints) => {
        const { location, campus, institution, library } = Locations.getDefaultLocation({
          servicePointId: servicePoints[0].id,
          locationName: `AT_C473258_Location_${randomPostfix}`,
        });

        testData.location = location;
        testData.locationRelations = {
          libraryId: library.id,
          campusId: campus.id,
          institutionId: institution.id,
        };
        Locations.createViaApi(location);
      });
      cy.getMaterialTypes({ limit: 1 }).then((materialType) => {
        testData.materialType = materialType;
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
      }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });

      // Precondition 3: Purchase order with order line exists in Member tenant
      cy.then(() => {
        Orders.createOrderViaApi(
          NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        ).then((order) => {
          testData.order = order;

          OrderLines.createOrderLineViaApi(
            BasicOrderLine.getDefaultOrderLine({
              title: testData.orderLineTitle,
              purchaseOrderId: order.id,
              specialLocationId: testData.location.id,
              specialMaterialTypeId: testData.materialType.id,
              acquisitionMethod: testData.acquisitionMethod.id,
            }),
          ).then((orderLine) => {
            testData.orderLine = orderLine;
          });
        });
      });

      // Precondition 4: Purchase order with Package order line exists in Member tenant
      cy.then(() => {
        Orders.createOrderViaApi(
          NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        ).then((order) => {
          testData.packageOrder = order;

          OrderLines.createOrderLineViaApi({
            ...BasicOrderLine.getDefaultOrderLine({
              title: testData.packageTitle,
              purchaseOrderId: order.id,
              specialLocationId: testData.location.id,
              specialMaterialTypeId: testData.materialType.id,
              acquisitionMethod: testData.acquisitionMethod.id,
            }),
            isPackage: true,
          });
        });
      });

      // Precondition 5: Open Invoice exists in Member tenant
      cy.then(() => {
        Invoices.createInvoiceViaApi({
          vendorId: testData.organization.id,
          accountingCode: testData.organization.erpCode,
        }).then((invoice) => {
          testData.invoice = invoice;
        });
      });
      cy.resetTenant();

      // Preconditions 6-7: user has affiliations in Central and Member tenants with required capability sets
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      // Preconditions 8-9: user is logged into Member tenant on "Receiving" app main page
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password);
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
        Receiving.verifyPageDisplayed();
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);

      cy.setTenant(Affiliations.College);
      Invoices.deleteInvoiceViaApi(testData.invoice.id);
      Orders.deleteOrderViaApi(testData.order.id, false);
      Orders.deleteOrderViaApi(testData.packageOrder.id, false);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      Locations.deleteViaApi({ id: testData.location.id, ...testData.locationRelations });
    });

    it(
      'C473258 "Location" filter does not contain "Affiliation" dropdown in member tenant in "Receiving", "Orders" and "Invoices" apps (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C473258', 'LOC'] },
      () => {
        // Step 1: Click on "Location" facet to expand it
        // Step 2: Click on the "Location look-up" link in "Location" facet
        Receiving.openLocationLookUp();
        SelectLocationModal.verifyAffiliationDropdownAbsent();

        // Step 3: Select location specified in PO line from Preconditions and click "Save" button
        SelectLocationModal.selectLocation(testData.location.name, { multiselect: true });
        Receiving.checkExistingPOLInReceivingList(testData.orderLine.poLineNumber);

        // Step 4: Click "Actions" -> "New" and click "POL number look-up" link under "POL number" field
        Receiving.clickNewTitleOption();
        Receiving.clickPOLNumberLookUpButton();
        SelectOrderLinesModal.verifyModalView({ multiselect: false });

        // Step 5: Click on "Location" facet to expand it
        // Step 6: Click on the "Location look-up" link in "Location" facet
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationModal.verifyAffiliationDropdownAbsent();

        // Step 7: Select location specified in PO line from Preconditions and click "Save" button
        SelectLocationModal.selectLocation(testData.location.name, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([testData.packageTitle], {
          verifyRowCount: false,
        });
        SelectOrderLinesModal.closeModal();

        // Step 8: Navigate to "Orders" app, select "Order lines" toggle, reset filters
        // and click on the "Location look-up" link in "Location" facet
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrderLines();
        OrderLines.resetFiltersIfActive();
        OrderLines.openLocationLookUp();
        SelectLocationModal.verifyAffiliationDropdownAbsent();
        SelectLocationModal.closeModal();

        // Step 9: Search for an order line in "Pending" status and select "Edit" in "Actions"
        OrderLines.selectOrderLineByPolNumber(testData.orderLine.poLineNumber);
        OrderLines.editPOLInOrder();
        OrderLineEditForm.waitLoading();

        // Step 10: Click on "Lookup package POL" link under "Linked package" field
        OrderLineEditForm.clickLookupPackagePolButton();
        SelectOrderLinesModal.verifyModalView({ multiselect: false });

        // Step 11: Click on "Location" facet to expand it and click on the "Location look-up" link
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationModal.verifyAffiliationDropdownAbsent();

        // Step 12: Select location specified in PO line from Preconditions and click "Save" button
        SelectLocationModal.selectLocation(testData.location.name, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([testData.packageTitle], {
          verifyRowCount: false,
        });
        SelectOrderLinesModal.closeModal();

        // Step 13: Navigate to "Invoices" app, open the Invoice and select "Add line from POL"
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVOICES);
        Invoices.waitLoading();
        Invoices.selectInvoiceByNumber(testData.invoice.vendorInvoiceNo);
        InvoiceView.waitLoading();
        Invoices.openPolSearchPlugin();
        SelectOrderLinesModal.verifyModalView();

        // Step 14: Click on "Location" facet to expand it and click on the "Location look-up" link
        SelectOrderLinesModal.openLocationLookUp();
        SelectLocationModal.verifyAffiliationDropdownAbsent();

        // Step 15: Select location specified in PO line from Preconditions and click "Save" button
        SelectLocationModal.selectLocation(testData.location.name, { multiselect: true });
        SelectOrderLinesModal.assertSearchResults([testData.orderLineTitle], {
          verifyRowCount: false,
        });
      },
    );
  });
});
