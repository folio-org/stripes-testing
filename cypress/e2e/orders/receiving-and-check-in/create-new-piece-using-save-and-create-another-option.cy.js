import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  POLINE_DETAILS_FIELDS,
  RECEIVING_PIECE_FORM_FIELD_LABELS,
  RECEIVING_PIECE_FORMATS,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import {
  BasicOrderLine,
  NewOrder,
  OrderLineDetails,
  OrderLines,
  Orders,
  Pieces,
} from '../../../support/fragments/orders';
import OrderDetails from '../../../support/fragments/orders/orderDetails';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import { PieceForm, ReceivingDetails, Receivings } from '../../../support/fragments/receiving';
import EditPieceModal from '../../../support/fragments/receiving/modals/editPieceModal';
import Locations from '../../../support/fragments/settings/tenant/location-setup/locations';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import { getFullName } from '../../../support/utils/acquisitions';
import DateTools from '../../../support/utils/dateTools';
import getRandomPostfix from '../../../support/utils/stringTools';

const { DISPLAY_SUMMARY, PIECE_FORMAT } = RECEIVING_PIECE_FORM_FIELD_LABELS;

describe('Orders', () => {
  describe('Receiving and Check-in', () => {
    let testData;

    before('Create test data', () => {
      const postfix = getRandomPostfix();

      testData = {
        organization: {
          ...NewOrganization.getDefaultOrganization(),
          name: `AT_C423430_Organization_${postfix}`,
        },
        instanceTitle: `AT_C423430_FolioInstance_${postfix}`,
        pieceSummary: `AT_C423430_Piece_Summary_${postfix}`,
        editedPieceSummary: `AT_C423430_Piece_Summary_Edited_${postfix}`,
      };

      cy.clearLocalStorage();
      cy.getAdminToken();
      cy.getAdminUserDetails().then((admin) => {
        testData.admin = admin;
      });
      cy.getTenantLocaleApi().then((locale) => {
        testData.locale = locale;
      });
      Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
        testData.organization.id = organizationId;
      });
      Locations.getViaApiAnyDefault().then(([location]) => {
        testData.location = location;
      });
      cy.getBookMaterialType().then((materialType) => {
        testData.materialType = materialType;
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
      }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });

      cy.then(() => {
        Orders.createOrderViaApi(
          NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        ).then((order) => {
          testData.order = order;

          // Receiving workflow: Synchronized order and receipt quantity
          OrderLines.createOrderLineViaApi(
            BasicOrderLine.getDefaultOrderLine({
              title: testData.instanceTitle,
              quantity: 1,
              purchaseOrderId: order.id,
              acquisitionMethod: testData.acquisitionMethod.id,
              specialLocationId: testData.location.id,
              specialMaterialTypeId: testData.materialType.id,
            }),
          ).then((orderLine) => {
            Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
            OrderLines.getOrderLineByIdViaApi(orderLine.id).then((openedOrderLine) => {
              testData.orderLine = openedOrderLine;
            });
            Pieces.getOrderPiecesViaApi({ query: `poLineId==${orderLine.id}` }).then(
              ({ pieces: [piece] }) => {
                Pieces.updateOrderPieceViaApi({ ...piece, displaySummary: testData.pieceSummary });
              },
            );
          });
        });
      });

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;

        cy.assignCapabilitiesToExistingUser(
          testData.user.userId,
          [],
          [
            CapabilitySets.uiInventoryInstanceView,
            CapabilitySets.uiOrdersOrdersView,
            CapabilitySets.uiReceivingDelete,
          ],
        );

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.ordersPath,
          waiter: Orders.waitLoading,
        });
        Orders.searchByParameter('PO number', testData.order.poNumber);
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Orders.deleteOrderViaApi(testData.order.id);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.orderLine.instanceId);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      'C423430 Create new piece using "Save and create another" option (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C423430'] },
      () => {
        // Step 1: Click on the order from preconditions
        Orders.selectFromResultsList(testData.order.poNumber);
        OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);

        // Step 2: Click "Actions" -> "Receive"
        Orders.receiveOrderViaActions();
        Receivings.checkIsPiecesCreated(testData.instanceTitle);

        // Step 3: Click on the link with the title name from PO line
        Receivings.selectFromResultsList(testData.instanceTitle);
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.instanceTitle);
        ReceivingDetails.verifyExpectedRecordsCount(1);

        // Step 4: Expand "Title information" accordion
        ReceivingDetails.expandTitleInformationAccordion();
        ReceivingDetails.verifyTitleInformationAccordionExpanded();

        // Step 5: Expand "Record last updated" accordion
        ReceivingDetails.toggleMetadataAccordion();
        Receivings.getTitleByPoLineIdViaApi(testData.orderLine.id).then(({ metadata }) => {
          const adminFullName = getFullName(testData.admin);

          ReceivingDetails.verifyMetadataContent({
            updatedText: DateTools.getFormattedDateTimeInTimezoneForMetadata(
              metadata.updatedDate,
              testData.locale.timezone,
              testData.locale.locale,
            ),
            updatedByText: adminFullName,
            createdText: DateTools.getFormattedDateTimeInTimezoneForMetadata(
              metadata.createdDate,
              testData.locale.timezone,
              testData.locale.locale,
            ),
            createdByText: adminFullName,
          });
        });

        // Step 6: Click on the record in "Expected" accordion
        ReceivingDetails.openEditPieceModal({ displaySummary: testData.pieceSummary });
        EditPieceModal.waitLoading();
        EditPieceModal.checkFieldsConditions([
          { label: PIECE_FORMAT, conditions: { value: RECEIVING_PIECE_FORMATS.PHYSICAL } },
          { label: DISPLAY_SUMMARY, conditions: { value: testData.pieceSummary } },
        ]);
        EditPieceModal.verifySaveAndCloseButtonState({ disabled: false });
        EditPieceModal.verifyActionsMenuState({ disabled: false });

        // Step 7: Expand dropdown next to "Save & close" and select "Save and create another"
        EditPieceModal.openActionsMenu();
        EditPieceModal.clickSaveAndCreateAnotherButton();
        PieceForm.waitLoading();
        EditPieceModal.checkFieldsConditions([
          { label: PIECE_FORMAT, conditions: { value: RECEIVING_PIECE_FORMATS.PHYSICAL } },
          { label: DISPLAY_SUMMARY, conditions: { value: testData.pieceSummary } },
        ]);

        // Step 8: Make some changes in "Add piece" window
        EditPieceModal.fillPieceDetails({ [DISPLAY_SUMMARY]: testData.editedPieceSummary });
        EditPieceModal.checkFieldsConditions([
          { label: DISPLAY_SUMMARY, conditions: { value: testData.editedPieceSummary } },
        ]);

        // Step 9: Click "Save & close" button in "Add piece" window
        EditPieceModal.clickSaveAndCloseButton();
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.instanceTitle);
        ReceivingDetails.verifyExpectedRecordsCount(2);

        // Step 10: Click "POL number" link in "POL details" accordion
        ReceivingDetails.openOrderLineDetails();
        OrderLineDetails.checkOrderLineDetails({
          costDetails: [{ key: POLINE_DETAILS_FIELDS.QUANTITY_PHYSICAL, value: '2' }],
        });
      },
    );
  });
});
