import { v4 as uuid } from 'uuid';

import {
  ITEM_STATUS_NAMES,
  NO_VALUE,
  ORDER_FORMAT_VALUES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  POLINE_DETAILS_FIELDS,
  RECEIPT_STATUS_VIEW,
  RECEIVING_PIECE_FORM_ACCORDIONS_LABELS,
  RECEIVING_PIECE_STATUSES,
  RECEIVING_TITLE_ACCORDION_NAMES,
  UNRECEIVABLE_TABLE_COLUMN_HEADERS,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import HoldingsRecordView from '../../../support/fragments/inventory/holdingsRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import { InventoryInstances } from '../../../support/fragments/inventory';
import {
  BasicOrderLine,
  NewOrder,
  OrderLineDetails,
  OrderLines,
  Orders,
} from '../../../support/fragments/orders';
import Pieces from '../../../support/fragments/orders/pieces/pieces';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import { ReceivingDetails, Receivings } from '../../../support/fragments/receiving';
import EditPieceModal from '../../../support/fragments/receiving/modals/editPieceModal';
import Locations from '../../../support/fragments/settings/tenant/location-setup/locations';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import { formatDate } from '../../../support/utils/acquisitions';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Receiving and Check-in', () => {
    const unreceivableColumns = Object.values(UNRECEIVABLE_TABLE_COLUMN_HEADERS);
    const someColumns = [
      UNRECEIVABLE_TABLE_COLUMN_HEADERS.BARCODE,
      UNRECEIVABLE_TABLE_COLUMN_HEADERS.COMMENT,
    ];
    const otherColumns = unreceivableColumns.filter((column) => !someColumns.includes(column));
    let testData;

    before('Create test data', () => {
      const postfix = getRandomPostfix();

      testData = {
        organization: {
          ...NewOrganization.getDefaultOrganization(),
          name: `AT_C423616_Organization_${postfix}`,
        },
        instanceTitle: `AT_C423616_FolioInstance_${postfix}`,
        editedPieceSummary: `AT_C423616_EditedPiece_${postfix}`,
      };

      cy.getAdminToken();
      cy.getTenantLocaleApi().then((locale) => {
        testData.locale = locale;
      });
      cy.getAdminUserDetails().then(({ personal }) => {
        testData.adminUserName = `${personal.lastName}, ${personal.firstName}`;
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
      cy.getAcquisitionMethodsApi({ limit: 1 }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });

      cy.then(() => {
        Orders.createOrderViaApi(
          NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        ).then((order) => {
          testData.order = order;

          OrderLines.createOrderLineViaApi({
            ...BasicOrderLine.defaultOrderLine,
            id: uuid(),
            purchaseOrderId: order.id,
            titleOrPackage: testData.instanceTitle,
            // Receiving workflow: Synchronized order and receipt quantity
            checkinItems: false,
            acquisitionMethod: testData.acquisitionMethod.id,
            orderFormat: ORDER_FORMAT_VALUES.PHYSICAL_RESOURCE,
            locations: [{ locationId: testData.location.id, quantity: 2, quantityPhysical: 2 }],
            cost: {
              ...BasicOrderLine.defaultOrderLine.cost,
              quantityPhysical: 2,
            },
            physical: {
              createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
              materialType: testData.materialType.id,
              materialSupplier: testData.organization.id,
              volumes: [],
            },
          }).then((orderLine) => {
            Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
            OrderLines.getOrderLineByIdViaApi(orderLine.id).then((openedOrderLine) => {
              testData.orderLine = openedOrderLine;
            });
            // Display summary is used to tell the edited piece apart from the other one
            Receivings.getPiecesViaApi(orderLine.id).then(([piece]) => {
              Pieces.updateOrderPieceViaApi({
                ...piece,
                displaySummary: testData.editedPieceSummary,
              });
            });
          });
        });
      });

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        testData.userName = `${userProperties.personal.lastName}, ${userProperties.personal.firstName}`;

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
          path: TopMenu.receivingPath,
          waiter: Receivings.waitLoading,
        });
        Receivings.searchByParameter({ value: testData.instanceTitle });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Receivings.getPiecesViaApi(testData.orderLine.id).then((pieces) => {
        const receivedPieceIds = pieces
          .filter(({ receivingStatus }) => receivingStatus === RECEIVING_PIECE_STATUSES.RECEIVED)
          .map(({ id }) => id);

        if (receivedPieceIds.length) {
          Receivings.unreceivePiecesViaApi({
            poLineId: testData.orderLine.id,
            pieceIds: receivedPieceIds,
          });
        }
      });
      Orders.deleteOrderViaApi(testData.order.id);
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.orderLine.instanceId);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      'C423616 Change piece status from "Expected" to "Unreceivable" and check "Status log" accordion (thunderjet)',
      { tags: ['criticalPath', 'thunderjet', 'C423616'] },
      () => {
        const statusLogDate = formatDate(testData.locale, new Date());

        // Step 1: Click on Receiving Title from precondition #1
        Receivings.selectFromResultsList(testData.instanceTitle);
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.instanceTitle);
        ReceivingDetails.verifyExpectedRecordsCount(2);
        ReceivingDetails.verifyUnreceivableRecordsCount(0);

        // Step 2: Click on any record in "Expected" accordion
        ReceivingDetails.openEditPieceModal({ displaySummary: testData.editedPieceSummary });
        EditPieceModal.waitLoading();
        EditPieceModal.verifySaveAndCloseButtonState({ disabled: false });
        EditPieceModal.verifyActionsMenuState({ disabled: false });

        // Step 3: Expand dropdown next to "Save & close" button and select "Unreceivable" option
        EditPieceModal.openActionsMenu();
        EditPieceModal.clickUnreceivableButton();
        ReceivingDetails.verifyExpectedRecordsCount(1);
        ReceivingDetails.verifyUnreceivableRecordsCount(1);
        ReceivingDetails.checkAccordionColumnsDisplayed({
          accordion: RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE,
          columns: unreceivableColumns,
        });

        // Step 4: Click "Actions" button in "Unreceivable" accordion
        Receivings.clickActionsInUnreceivableSection();
        Receivings.checkActionsMenuOptionsInUnreceivableSection();
        // Close the menu, the next step opens it again
        Receivings.clickActionsInUnreceivableSection();

        // Step 5: Uncheck all checkboxes in "Show columns" sub-header
        ReceivingDetails.setAccordionColumnsVisibility({
          accordion: RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE,
          columns: unreceivableColumns,
          checked: false,
        });
        ReceivingDetails.checkAccordionColumnsDisplayed({
          accordion: RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE,
          columns: unreceivableColumns,
          displayed: false,
        });

        // Step 6: Check some checkboxes in "Show columns" sub-header
        ReceivingDetails.setAccordionColumnsVisibility({
          accordion: RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE,
          columns: someColumns,
          checked: true,
        });
        ReceivingDetails.checkAccordionColumnsDisplayed({
          accordion: RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE,
          columns: someColumns,
        });

        // Step 7: Check all checkboxes in "Show columns" sub-header
        ReceivingDetails.setAccordionColumnsVisibility({
          accordion: RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE,
          columns: otherColumns,
          checked: true,
        });
        ReceivingDetails.checkAccordionColumnsDisplayed({
          accordion: RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE,
          columns: unreceivableColumns,
        });

        // Step 8: Open instance and expand holding accordion with Expected and Unreceivable pieces
        ReceivingDetails.openInstanceDetailsByTitle(testData.instanceTitle);
        InventoryInstance.checkHoldingsTableContent({
          name: testData.location.name,
          records: [{ status: ITEM_STATUS_NAMES.ON_ORDER }, { status: ITEM_STATUS_NAMES.ON_ORDER }],
        });

        // Step 9: Open holding and click POL number in "Acquisition" accordion
        InventoryInstance.openHoldingView();
        HoldingsRecordView.openHotlinkToPOL(testData.orderLine.poLineNumber);
        OrderLineDetails.waitLoading();
        OrderLineDetails.checkOrderLineDetails({
          poLineInformation: [
            {
              key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS,
              value: RECEIPT_STATUS_VIEW.PARTIALLY_RECEIVED,
            },
          ],
        });

        // Step 10: Receive from POL actions, open title and click on the record in "Unreceivable" accordion
        OrderLines.receiveOrderLineViaActions();
        Receivings.waitLoading();
        Receivings.selectFromResultsList(testData.instanceTitle);
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.instanceTitle);
        Receivings.selectRecordInUnreceivableList();
        EditPieceModal.waitLoading();
        EditPieceModal.checkAccordionsConditions([
          {
            label: RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.STATUS_LOG,
            conditions: { open: false },
          },
        ]);

        // Step 11: Expand "Status log" accordion
        EditPieceModal.expandAccordion(RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.STATUS_LOG);
        EditPieceModal.checkStatusLogContent([
          {
            status: RECEIVING_PIECE_STATUSES.UNRECEIVABLE,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.userName,
          },
          {
            status: RECEIVING_PIECE_STATUSES.EXPECTED,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.adminUserName,
          },
        ]);

        // Step 12: Select "Expect" option in dropdown next to "Save & close" button
        EditPieceModal.openActionsMenu();
        EditPieceModal.clickExpectButton();
        ReceivingDetails.verifyExpectedRecordsCount(2);
        ReceivingDetails.verifyUnreceivableRecordsCount(0);

        // Step 13: Click on the record in "Expected" accordion
        ReceivingDetails.openEditPieceModal({ displaySummary: testData.editedPieceSummary });
        EditPieceModal.waitLoading();
        EditPieceModal.checkAccordionsConditions([
          {
            label: RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.STATUS_LOG,
            conditions: { open: false },
          },
        ]);

        // Step 14: Expand "Status log" accordion
        EditPieceModal.expandAccordion(RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.STATUS_LOG);
        EditPieceModal.checkStatusLogContent([
          {
            status: RECEIVING_PIECE_STATUSES.EXPECTED,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.userName,
          },
          {
            status: RECEIVING_PIECE_STATUSES.UNRECEIVABLE,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.userName,
          },
          {
            status: RECEIVING_PIECE_STATUSES.EXPECTED,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.adminUserName,
          },
        ]);

        // Step 15: Select "Quick receive" option in dropdown next to "Save & close" button
        EditPieceModal.openActionsMenu();
        EditPieceModal.clickQuickReceiveButton({ keepHoldings: false });
        ReceivingDetails.verifyExpectedRecordsCount(1);
        ReceivingDetails.verifyReceivedRecordsCount(1);

        // Step 16: Click on the record in "Received" accordion
        Receivings.selectRecordInReceivedList();
        EditPieceModal.waitLoading();
        EditPieceModal.checkAccordionsConditions([
          {
            label: RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.STATUS_LOG,
            conditions: { open: false },
          },
        ]);

        // Step 17: Expand "Status log" accordion
        EditPieceModal.expandAccordion(RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.STATUS_LOG);
        EditPieceModal.checkStatusLogContent([
          {
            status: RECEIVING_PIECE_STATUSES.RECEIVED,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.userName,
          },
          {
            status: RECEIVING_PIECE_STATUSES.EXPECTED,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.userName,
          },
          {
            status: RECEIVING_PIECE_STATUSES.UNRECEIVABLE,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.userName,
          },
          {
            status: RECEIVING_PIECE_STATUSES.EXPECTED,
            date: statusLogDate,
            interval: NO_VALUE,
            updatedBy: testData.adminUserName,
          },
        ]);
      },
    );
  });
});
