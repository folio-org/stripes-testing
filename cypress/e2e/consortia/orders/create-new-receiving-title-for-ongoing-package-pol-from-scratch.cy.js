import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  ORDER_STATUSES,
  POLINE_DETAILS_FIELDS,
  RECEIVING_PIECE_STATUSES,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import SelectOrderLinesModal from '../../../support/fragments/invoices/modal/selectOrderLinesModal';
import {
  BasicOrderLine,
  NewOrder,
  OrderLineDetails,
  OrderLines,
  Orders,
} from '../../../support/fragments/orders';
import SelectLocationModal from '../../../support/fragments/orders/modals/selectLocationModal';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import EditPieceModal from '../../../support/fragments/receiving/modals/editPieceModal';
import Receiving from '../../../support/fragments/receiving/receiving';
import ReceivingDetails from '../../../support/fragments/receiving/receivingDetails';
import ReceivingEditForm from '../../../support/fragments/receiving/receivingEditForm';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import { Locations } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const centralCapabilitySets = [CapabilitySets.uiConsortiaSettingsSettingsNetworkOrderingView];
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersView,
      CapabilitySets.uiReceivingCreate,
    ];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();

      testData.packageName = `AT_C464074_PackagePOL_${randomPostfix}`;
      testData.titleName = `AT_C464074_Title_${randomPostfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C464074_Organization_${randomPostfix}`,
      };

      cy.clearLocalStorage();
      cy.resetTenant();
      cy.getAdminToken();

      // Preconditions: Open ongoing order with one package PO line is created in the member tenant
      cy.setTenant(Affiliations.College);
      Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
        testData.organization.id = organizationId;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College).then((location) => {
        testData.location = location;
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College, 2).then((location) => {
        testData.secondLocation = location;
      });
      cy.getMaterialTypes({ limit: 1 }).then((materialType) => {
        testData.materialType = materialType;
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
      }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });

      cy.then(() => {
        Orders.createOrderViaApi(
          NewOrder.getDefaultOngoingOrder({ vendorId: testData.organization.id }),
        ).then((order) => {
          testData.order = order;

          OrderLines.createOrderLineViaApi({
            ...BasicOrderLine.getDefaultOrderLine({
              title: testData.packageName,
              checkinItems: true,
              purchaseOrderId: order.id,
              specialLocationId: testData.location.id,
              specialMaterialTypeId: testData.materialType.id,
              acquisitionMethod: testData.acquisitionMethod.id,
            }),
            isPackage: true,
          }).then((orderLine) => {
            testData.orderLine = orderLine;
          });
          Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
        });
      });
      cy.resetTenant();

      // Preconditions: user is created in central tenant and affiliated with the member tenant
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      // Preconditions: user is logged in the member tenant, in "Receiving" app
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
      Receiving.getTitleByPoLineIdViaApi(testData.orderLine.id).then((title) => {
        Orders.deleteOrderViaApi(testData.order.id, false);
        if (title?.instanceId) {
          InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(title.instanceId);
        }
      });
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C464074 ECS - Create a new Receiving title for ongoing package POL from scratch (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C464074'] },
      () => {
        const polNumber = testData.orderLine.poLineNumber;

        // Step 1: Click "Actions" button on "Receiving" pane and select "New" option
        Receiving.clickNewTitleOption();
        Receiving.verifyNewTitlePageOpened();
        ReceivingEditForm.verifyTitleFieldEnabled(false);
        ReceivingEditForm.verifyCancelButtonEnabled(true);
        ReceivingEditForm.verifySaveButtonEnabled(false);

        // Step 2: Click "POL number look-up" link in "PO line details" accordion
        Receiving.clickPOLNumberLookUpButton();
        SelectOrderLinesModal.verifyModalView({ multiselect: false });

        // Step 3: Search for PO line from Preconditions and click on it
        SelectOrderLinesModal.searchByName(polNumber);
        SelectOrderLinesModal.selectOrderLineByNumber(polNumber, { multiselect: false });
        ReceivingEditForm.checkReceivingFormContent({ lineDetails: { poLineNumber: polNumber } });
        ReceivingEditForm.verifyTitleFieldEnabled(true);

        // Step 4: Enter any value in "Title" field in "Item details" accordion
        ReceivingEditForm.fillItemDetailsFields({ title: testData.titleName });
        ReceivingEditForm.checkReceivingFormContent({ itemDetails: { title: testData.titleName } });
        ReceivingEditForm.verifySaveButtonEnabled(true);

        // Step 5: Click "Save & close" button
        Receiving.clickSaveAndCloseInNewTitle(testData.titleName, polNumber);
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.titleName);
        ReceivingDetails.checkReceivingDetails({
          orderLineDetails: [{ key: 'POL number', value: polNumber }],
        });
        ReceivingDetails.verifyExpectedRecordsCount(0);
        ReceivingDetails.verifyReceivedRecordsCount(0);
        ReceivingDetails.verifyUnreceivableRecordsCount(0);

        // Step 6: Add piece with holding from related POL
        Receiving.addPieceInActions();
        EditPieceModal.waitLoading();
        EditPieceModal.verifySelectedLocation(testData.location.name);
        EditPieceModal.clickSaveAndCloseButton();
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.titleName);
        ReceivingDetails.verifyExpectedRecordsCount(1);
        ReceivingDetails.checkExpectedTableContent([{ status: RECEIVING_PIECE_STATUSES.EXPECTED }]);

        // Step 7: Add one more piece with holding different from related POL
        Receiving.addPieceInActions();
        EditPieceModal.waitLoading();
        EditPieceModal.clearSelectedLocation();
        EditPieceModal.clickCreateNewholdingsForLocation();
        SelectLocationModal.selectLocation(testData.secondLocation.name);
        EditPieceModal.verifySelectedLocation(testData.secondLocation.name);
        EditPieceModal.clickSaveAndCloseButton();
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.titleName);
        ReceivingDetails.verifyExpectedRecordsCount(2);
        ReceivingDetails.checkExpectedTableContent([
          { status: RECEIVING_PIECE_STATUSES.EXPECTED },
          { status: RECEIVING_PIECE_STATUSES.EXPECTED },
        ]);

        // Step 8: Click "POL number" link in "POL details" accordion
        ReceivingDetails.openOrderLineDetails();
        OrderLineDetails.checkOrderLineDetails({
          costDetails: [
            { key: POLINE_DETAILS_FIELDS.UNIT_PRICE, value: '$1.00' },
            { key: POLINE_DETAILS_FIELDS.QUANTITY, value: '1' },
          ],
        });

        // Step 9: Expand "Package titles" accordion
        OrderLines.verifyPackageTitlesAccordionExists();
        OrderLines.expandPackageTitles();
        OrderLines.verifyPackageTitleExists(testData.titleName);

        // Step 10: Click "<Title name>" link in "Package titles" accordion
        OrderLines.selectInstanceInPackageTitles(testData.titleName);
        InventoryInstance.waitInventoryLoading();
        InventoryInstance.checkInstanceTitle(testData.titleName);
        InventoryInstance.verifyHoldingsAccordionsCount(2);
        InventoryInstance.checkHoldingTitle({ title: testData.location.name });
        InventoryInstance.checkHoldingTitle({ title: testData.secondLocation.name });
      },
    );
  });
});
