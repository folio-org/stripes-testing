import {
  FULFILMENT_PREFERENCES,
  ITEM_STATUS_NAMES,
  ORDER_STATUSES,
  RECEIVING_PIECE_FORM_ACCORDIONS_LABELS,
  RECEIVING_PIECE_FORM_FIELD_LABELS,
  REQUEST_LEVELS,
  REQUEST_TYPES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import {
  ReceivingDetails,
  Receivings,
  ReceivingsListEditForm,
} from '../../support/fragments/receiving';
import EditPieceModal from '../../support/fragments/receiving/modals/editPieceModal';
import ReceivingStates from '../../support/fragments/receiving/receivingStates';
import Requests from '../../support/fragments/requests/requests';
import MaterialTypes from '../../support/fragments/settings/inventory/materialTypes';
import Locations from '../../support/fragments/settings/tenant/location-setup/locations';
import ServicePoints from '../../support/fragments/settings/tenant/servicePoints/servicePoints';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import InteractorsTools from '../../support/utils/interactorsTools';
import getRandomPostfix, { getCurrentTimestamp } from '../../support/utils/stringTools';

describe('Receiving', () => {
  const PIECES_QUANTITY = 8;
  const PIECES_RECEIVED_PER_CAPABILITY_SET = 2;
  const capabilitySets = [
    CapabilitySets.uiReceivingView,
    CapabilitySets.uiReceivingEdit,
    CapabilitySets.uiReceivingCreate,
    CapabilitySets.uiReceivingDelete,
  ];
  const pieceFormLabels = {
    copyNumber: RECEIVING_PIECE_FORM_FIELD_LABELS.COPY_NUMBER,
    barcode: RECEIVING_PIECE_FORM_FIELD_LABELS.BARCODE,
    enumeration: RECEIVING_PIECE_FORM_FIELD_LABELS.ENUMERATION,
    chronology: RECEIVING_PIECE_FORM_FIELD_LABELS.CHRONOLOGY,
    callNumber: RECEIVING_PIECE_FORM_FIELD_LABELS.CALL_NUMBER,
    accessionNumber: RECEIVING_PIECE_FORM_FIELD_LABELS.ACCESSION_NUMBER,
    comment: RECEIVING_PIECE_FORM_FIELD_LABELS.COMMENT,
  };
  let testData;

  before('Create test data', () => {
    const postfix = getRandomPostfix();

    testData = {
      organization: {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C986309_Organization_${postfix}`,
        code: `AT_C986309_${postfix}`,
      },
      instanceTitle: `AT_C986309_FolioInstance_${postfix}`,
    };

    cy.getAdminToken();

    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    MaterialTypes.getMaterialTypesViaApi().then(({ mtypes }) => {
      testData.materialType = mtypes[0];
    });
    cy.getAcquisitionMethodsApi().then(({ body }) => {
      testData.acquisitionMethod = body.acquisitionMethods[0];
    });
    Locations.getViaApiAnyDefault().then((locations) => {
      testData.location = locations[0];
    });
    ServicePoints.getCircDesk1ServicePointViaApi().then((servicePoint) => {
      testData.servicePoint = servicePoint;
    });

    // Precondition 3: User with only the "UI-Receiving - view" capability set
    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(testData.user.userId, [], [capabilitySets[0]]);
    });

    // Precondition 1: Open order with one PO line (Physical, Synchronized, quantity 8, Instance, Holdings, Item)
    cy.then(() => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
      ).then((order) => {
        testData.order = order;

        OrderLines.createOrderLineViaApi(
          BasicOrderLine.getDefaultOrderLine({
            title: testData.instanceTitle,
            purchaseOrderId: order.id,
            acquisitionMethod: testData.acquisitionMethod.id,
            specialLocationId: testData.location.id,
            specialMaterialTypeId: testData.materialType.id,
            quantity: PIECES_QUANTITY,
          }),
        ).then(({ id }) => {
          testData.orderLineId = id;

          Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
        });
      });
    });

    // Precondition 2: One item has an outstanding request
    cy.then(() => {
      OrderLines.getOrderLineByIdViaApi(testData.orderLineId).then(({ instanceId }) => {
        testData.instanceId = instanceId;
      });
      cy.getItems({
        query: `"purchaseOrderLineIdentifier"=="${testData.orderLineId}"`,
      }).then((item) => {
        Requests.createNewRequestViaApi({
          fulfillmentPreference: FULFILMENT_PREFERENCES.HOLD_SHELF,
          holdingsRecordId: item.holdingsRecordId,
          instanceId: testData.instanceId,
          itemId: item.id,
          pickupServicePointId: testData.servicePoint.id,
          requestDate: new Date(),
          requestLevel: REQUEST_LEVELS.ITEM,
          requestType: REQUEST_TYPES.HOLD,
          requesterId: testData.user.userId,
        }).then(({ body }) => {
          testData.requestId = body.id;
        });
      });
    });

    // Precondition 4: User is in "Receiving" app with the search results for the title
    cy.then(() => {
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.receivingPath,
        waiter: Receivings.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken(false);
    Requests.deleteRequestViaApi(testData.requestId);
    Orders.deleteOrderViaApi(testData.order.id, false);
    InventoryInstances.deleteFullInstancesByTitleViaApi(testData.instanceTitle);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C986309 A user with only UI-Receiving capability set is able to receive a piece (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C986309'] },
    () => {
      capabilitySets.forEach((capabilitySet, index) => {
        // Steps 8-13: Assign only the next UI-Receiving capability set to the user and log in again
        if (index > 0) {
          cy.getAdminToken();
          cy.assignCapabilitiesToExistingUser(testData.user.userId, [], [capabilitySet]);
          // Verify that the user has only the target capability set
          cy.getCapabilitySetIdViaApi({
            type: capabilitySet.type,
            resource: capabilitySet.resource,
            action: capabilitySet.action,
          }).then((capabilitySetId) => {
            cy.getCapabilitySetsForUserApi(testData.user.userId).then(({ body }) => {
              expect(body.capabilitySets).to.have.lengthOf(1);
              expect(body.capabilitySets[0].id).to.eq(capabilitySetId);
            });
          });
          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.receivingPath,
            waiter: Receivings.waitLoading,
          });
        }

        const piecesPostfix = `${index}_${getRandomPostfix()}`;
        const barcodePrefix = `${getCurrentTimestamp()}${index}`;
        const receivedPiece = {
          copyNumber: `AT_C986309_CopyReceive_${piecesPostfix}`,
          barcode: `${barcodePrefix}1`,
          enumeration: `AT_C986309_EnumReceive_${piecesPostfix}`,
          chronology: `AT_C986309_ChronReceive_${piecesPostfix}`,
          callNumber: `AT_C986309_CallReceive_${piecesPostfix}`,
          accessionNumber: `AT_C986309_AccessReceive_${piecesPostfix}`,
          comment: `AT_C986309_CommentReceive_${piecesPostfix}`,
        };
        const quickReceivedPiece = {
          copyNumber: `AT_C986309_CopyQuick_${piecesPostfix}`,
          barcode: `${barcodePrefix}2`,
          enumeration: `AT_C986309_EnumQuick_${piecesPostfix}`,
          chronology: `AT_C986309_ChronQuick_${piecesPostfix}`,
          callNumber: `AT_C986309_CallQuick_${piecesPostfix}`,
          accessionNumber: `AT_C986309_AccessQuick_${piecesPostfix}`,
          comment: `AT_C986309_CommentQuick_${piecesPostfix}`,
        };
        const expectedPiecesCount = PIECES_QUANTITY - index * PIECES_RECEIVED_PER_CAPABILITY_SET;

        // Step 1: Click on the Title name from Preconditions
        Receivings.searchByParameter({ value: testData.instanceTitle });
        Receivings.selectFromResultsList(testData.instanceTitle);
        ReceivingDetails.verifyExpectedRecordsCount(expectedPiecesCount);

        // Step 2: Click "Actions" button in the "Expected" accordion and select "Receive" option
        ReceivingDetails.openReceiveListEditForm();
        // The piece with the request is received during the first pass only
        cy.then(() => (index === 0 ? ReceivingsListEditForm.getRowIndexByRequest() : 0)).then(
          (rowIndex) => {
            ReceivingsListEditForm.verifyReceivingItemRow({
              rowIndex,
              itemStatus: ITEM_STATUS_NAMES.ON_ORDER,
              request: index === 0 ? 'Yes' : undefined,
            });

            // Step 3: Check the checkbox next to the piece, populate all fields and click "Receive" button
            ReceivingsListEditForm.fillReceivingFields({
              rowIndex,
              displayOnHolding: true,
              ...receivedPiece,
            });
            ReceivingsListEditForm.clickReceiveButton({ receiveSaved: index !== 0 });
          },
        );
        if (index === 0) {
          Receivings.verifyOpenedRequestsModal(testData.instanceTitle, receivedPiece.barcode);
          Receivings.closeOpenedRequestModal();
          InteractorsTools.checkCalloutMessage(ReceivingStates.receiveSavedSuccessfully);
        }
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.instanceTitle);
        ReceivingDetails.verifyExpectedRecordsCount(
          expectedPiecesCount - PIECES_RECEIVED_PER_CAPABILITY_SET / 2,
        );
        ReceivingDetails.checkReceivedPiecesPresent([receivedPiece.barcode]);

        // Step 4: Click on the just received piece in the "Received" accordion
        ReceivingDetails.openEditPieceModal({
          section: 'Received',
          barcode: receivedPiece.barcode,
        });
        EditPieceModal.waitLoading();
        EditPieceModal.expandAccordion(RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.ITEM_DETAILS);
        EditPieceModal.checkFieldsConditions(
          Object.entries(receivedPiece).map(([field, value]) => ({
            label: pieceFormLabels[field],
            conditions: { value },
          })),
        );
        EditPieceModal.verifyItemStatus(ITEM_STATUS_NAMES.IN_PROCESS);
        if (index === 0) {
          EditPieceModal.checkFieldsConditions([
            { label: RECEIVING_PIECE_FORM_FIELD_LABELS.REQUEST, conditions: { value: 'Yes' } },
          ]);
        }

        // Step 5: Close "Edit piece" form and click on any piece record in the "Expected" accordion
        EditPieceModal.clickCancelButton();
        ReceivingDetails.openEditPieceModal();
        EditPieceModal.waitLoading();
        EditPieceModal.verifyItemStatus(ITEM_STATUS_NAMES.ON_ORDER);

        // Step 6: Populate all fields for the piece and select "Quick receive" option from the dropdown
        EditPieceModal.expandAccordion(RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.ITEM_DETAILS);
        EditPieceModal.fillPieceDetails(
          Object.fromEntries(
            Object.entries(quickReceivedPiece).map(([field, value]) => [
              pieceFormLabels[field],
              value,
            ]),
          ),
        );
        EditPieceModal.openActionsMenu();
        EditPieceModal.clickQuickReceiveButton({
          keepHoldings: false,
          displaySummary: quickReceivedPiece.enumeration,
        });
        InteractorsTools.checkCalloutMessage(ReceivingStates.pieceSavedSuccessfully);
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.instanceTitle);
        ReceivingDetails.verifyExpectedRecordsCount(
          expectedPiecesCount - PIECES_RECEIVED_PER_CAPABILITY_SET,
        );
        ReceivingDetails.checkReceivedPiecesPresent([quickReceivedPiece.barcode]);

        // Step 7: Click on the just received piece in the "Received" accordion
        ReceivingDetails.openEditPieceModal({
          section: 'Received',
          barcode: quickReceivedPiece.barcode,
        });
        EditPieceModal.waitLoading();
        EditPieceModal.expandAccordion(RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.ITEM_DETAILS);
        EditPieceModal.checkFieldsConditions(
          Object.entries(quickReceivedPiece).map(([field, value]) => ({
            label: pieceFormLabels[field],
            conditions: { value },
          })),
        );
        EditPieceModal.verifyItemStatus(ITEM_STATUS_NAMES.IN_PROCESS);
        EditPieceModal.clickCancelButton();
      });
    },
  );
});
