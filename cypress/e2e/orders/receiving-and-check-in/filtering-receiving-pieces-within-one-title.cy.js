import { v4 as uuid } from 'uuid';

import {
  APPLICATION_NAMES,
  EXPECTED_TABLE_COLUMN_HEADERS,
  ORDER_FORMAT_VALUES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  RECEIVED_TABLE_COLUMN_HEADERS,
  RECEIVING_PIECE_STATUSES,
  RECEIVING_RECEIVED_PIECE_FILTER_LABELS,
  RECEIVING_TITLE_ACCORDION_NAMES,
  UNRECEIVABLE_TABLE_COLUMN_HEADERS,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { InventoryInstances } from '../../../support/fragments/inventory';
import {
  BasicOrderLine,
  NewOrder,
  OrderLines,
  Orders,
  Pieces,
} from '../../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import { ReceivingDetails, Receivings } from '../../../support/fragments/receiving';
import Locations from '../../../support/fragments/settings/tenant/location-setup/locations';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Receiving and Check-in', () => {
    const { RECEIVED, UNRECEIVABLE, EXPECTED } = RECEIVING_PIECE_STATUSES;
    const { SUPPLEMENTS, NON_SUPPLEMENTS } = RECEIVING_RECEIVED_PIECE_FILTER_LABELS;
    const textFilterFields = [
      'displaySummary',
      'copyNumber',
      'enumeration',
      'chronology',
      'comment',
    ];
    const pieceTables = [
      {
        accordion: RECEIVING_TITLE_ACCORDION_NAMES.EXPECTED,
        status: EXPECTED,
        headers: Object.values(EXPECTED_TABLE_COLUMN_HEADERS),
        filterFields: textFilterFields,
        verifyCount: (count) => ReceivingDetails.verifyExpectedRecordsCount(count),
        checkContent: (records) => ReceivingDetails.checkExpectedTableContent(records),
      },
      {
        accordion: RECEIVING_TITLE_ACCORDION_NAMES.RECEIVED,
        status: RECEIVED,
        headers: Object.values(RECEIVED_TABLE_COLUMN_HEADERS),
        filterFields: ['barcode', ...textFilterFields, 'receivedDate'],
        verifyCount: (count) => ReceivingDetails.verifyReceivedRecordsCount(count),
        checkContent: (records) => ReceivingDetails.checkReceivedTableContent(records),
      },
      {
        accordion: RECEIVING_TITLE_ACCORDION_NAMES.UNRECEIVABLE,
        status: UNRECEIVABLE,
        headers: Object.values(UNRECEIVABLE_TABLE_COLUMN_HEADERS),
        filterFields: [...textFilterFields, 'receivedDate'],
        verifyCount: (count) => ReceivingDetails.verifyUnreceivableRecordsCount(count),
        checkContent: (records) => ReceivingDetails.checkUnreceivableTableContent(records),
      },
    ];
    let testData;

    // Steps 5-7: text filter by each column value, "Supplements" and "Non supplements" filters
    const checkPiecesFiltering = ({
      accordion,
      status,
      filterFields,
      verifyCount,
      checkContent,
    }) => {
      // The first piece of each status is the only one with supplement
      const [supplementPiece, filteredPiece] = testData.pieceValues[status];

      filterFields.forEach((field) => {
        ReceivingDetails.filterPiecesByText({ accordion, value: filteredPiece[field] });
        verifyCount(1);
        checkContent([{ displaySummary: filteredPiece.displaySummary }]);
      });
      ReceivingDetails.filterPiecesByText({ accordion, value: '' });
      verifyCount(3);

      ReceivingDetails.filterReceivedPiecesByOptions([SUPPLEMENTS], { accordion });
      verifyCount(1);
      checkContent([{ displaySummary: supplementPiece.displaySummary }]);
      ReceivingDetails.filterReceivedPiecesByOptions([SUPPLEMENTS], { accordion, checked: false });
      verifyCount(3);

      ReceivingDetails.filterReceivedPiecesByOptions([NON_SUPPLEMENTS], { accordion });
      verifyCount(2);
      ReceivingDetails.filterReceivedPiecesByOptions([NON_SUPPLEMENTS], {
        accordion,
        checked: false,
      });
      verifyCount(3);
    };

    before('Create test data', () => {
      const postfix = getRandomPostfix();

      testData = {
        organization: {
          ...NewOrganization.getDefaultOrganization(),
          name: `AT_C350751_Organization_${postfix}`,
        },
        instanceTitle: `AT_C350751_FolioInstance_${postfix}`,
        pieceValues: {},
      };

      [RECEIVED, UNRECEIVABLE, EXPECTED].forEach((status) => {
        testData.pieceValues[status] = [0, 1, 2].map((index) => {
          const prefix = `AT_C350751_${status}_${index}`;

          return {
            displaySummary: `${prefix}_Summary_${postfix}`,
            copyNumber: `${prefix}_Copy_${postfix}`,
            enumeration: `${prefix}_Enum_${postfix}`,
            chronology: `${prefix}_Chron_${postfix}`,
            comment: `${prefix}_Comment_${postfix}`,
            supplement: index === 0,
            ...(status === RECEIVED ? { barcode: `${prefix}_Barcode_${postfix}` } : {}),
            ...(status !== EXPECTED
              ? {
                  // Different date for each piece, the displayed value is MM/DD/YYYY
                  receivedDate: `03/${status === RECEIVED ? 1 : 2}${index + 1}/2026`,
                  receivedDateIso: `2026-03-${status === RECEIVED ? 1 : 2}${index + 1}T12:00:00.000+00:00`,
                }
              : {}),
          };
        });
      });

      cy.clearLocalStorage();
      cy.getAdminToken();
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
            acquisitionMethod: testData.acquisitionMethod.id,
            orderFormat: ORDER_FORMAT_VALUES.PHYSICAL_RESOURCE,
            locations: [{ locationId: testData.location.id, quantity: 9, quantityPhysical: 9 }],
            cost: {
              ...BasicOrderLine.defaultOrderLine.cost,
              quantityPhysical: 9,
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

            Receivings.getPiecesViaApi(orderLine.id).then((allPieces) => {
              const pieces = [...allPieces].sort((a, b) => a.sequenceNumber - b.sequenceNumber);
              const piecesByStatus = {
                [RECEIVED]: pieces.slice(0, 3),
                [UNRECEIVABLE]: pieces.slice(3, 6),
                [EXPECTED]: pieces.slice(6, 9),
              };

              Object.entries(piecesByStatus).forEach(([status, statusPieces]) => {
                statusPieces.forEach((piece, index) => {
                  const {
                    displaySummary,
                    copyNumber,
                    enumeration,
                    chronology,
                    comment,
                    supplement,
                  } = testData.pieceValues[status][index];

                  Pieces.updateOrderPieceViaApi({
                    ...piece,
                    displaySummary,
                    copyNumber,
                    enumeration,
                    chronology,
                    comment,
                    supplement,
                  });
                });
              });

              Receivings.receivePieceViaApi({
                poLineId: orderLine.id,
                pieces: piecesByStatus[RECEIVED].map(({ id }, index) => ({
                  id,
                  barcode: testData.pieceValues[RECEIVED][index].barcode,
                })),
              }).then(() => {
                Receivings.getPiecesViaApi(orderLine.id).then((currentPieces) => {
                  piecesByStatus[RECEIVED].forEach(({ id }, index) => {
                    Pieces.updateOrderPieceViaApi({
                      ...currentPieces.find((piece) => piece.id === id),
                      receivedDate: testData.pieceValues[RECEIVED][index].receivedDateIso,
                    });
                  });
                });
              });
              Pieces.updateOrderPiecesStatusesBatchViaApi({
                pieceIds: piecesByStatus[UNRECEIVABLE].map(({ id }) => id),
                receivingStatus: UNRECEIVABLE,
              }).then(() => {
                Receivings.getPiecesViaApi(orderLine.id).then((currentPieces) => {
                  piecesByStatus[UNRECEIVABLE].forEach(({ id }, index) => {
                    Pieces.updateOrderPieceViaApi({
                      ...currentPieces.find((piece) => piece.id === id),
                      receivedDate: testData.pieceValues[UNRECEIVABLE][index].receivedDateIso,
                    });
                  });
                });
              });
            });
          });
        });
      });

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;

        cy.assignCapabilitiesToExistingUser(
          testData.user.userId,
          [],
          [CapabilitySets.uiReceivingCreate, CapabilitySets.uiOrdersOrdersCreate],
        );

        cy.login(testData.user.username, testData.user.password);
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Receivings.getPiecesViaApi(testData.orderLine.id).then((pieces) => {
        const receivedPieceIds = pieces
          .filter(({ receivingStatus }) => receivingStatus === RECEIVED)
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
      'C350751 Filtering receiving pieces within one title (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C350751'] },
      () => {
        const [expectedTable, receivedTable, unreceivableTable] = pieceTables;

        // Step 1: Navigate to Receiving app
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
        Receivings.verifySearchAndActionsAvailable();

        // Step 2: Search for the Title by POL number
        Receivings.searchByParameter({
          parameter: 'POL number',
          value: testData.orderLine.poLineNumber,
        });
        Receivings.checkTitleInReceivingList(testData.instanceTitle);

        // Step 3: Click selected Title
        Receivings.selectFromResultsList(testData.instanceTitle);
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.instanceTitle);
        ReceivingDetails.verifyExpectedRecordsCount(3);

        // Step 4: Expand "Expected" accordion and check table columns
        ReceivingDetails.checkAccordionColumnsDisplayed({
          accordion: expectedTable.accordion,
          columns: expectedTable.headers,
        });

        // Steps 5-7: Filter pieces in "Expected" accordion
        checkPiecesFiltering(expectedTable);

        // Step 8: Expand "Received" accordion and check table columns
        ReceivingDetails.verifyReceivedRecordsCount(3);
        ReceivingDetails.checkAccordionColumnsDisplayed({
          accordion: receivedTable.accordion,
          columns: receivedTable.headers,
        });

        // Step 9: Repeat steps 5-7 for "Received" table filtering
        checkPiecesFiltering(receivedTable);

        // Step 10: Expand "Unreceivable" accordion and check table columns
        ReceivingDetails.verifyUnreceivableRecordsCount(3);
        ReceivingDetails.checkAccordionColumnsDisplayed({
          accordion: unreceivableTable.accordion,
          columns: unreceivableTable.headers,
        });

        // Step 11: Repeat steps 5-7 for "Unreceivable" table filtering
        checkPiecesFiltering(unreceivableTable);
      },
    );
  });
});
