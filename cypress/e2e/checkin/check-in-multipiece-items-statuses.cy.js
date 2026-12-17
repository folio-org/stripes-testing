import moment from 'moment';
import uuid from 'uuid';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import {
  APPLICATION_NAMES,
  FULFILMENT_PREFERENCES,
  ITEM_STATUS_NAMES,
  REQUEST_LEVELS,
  REQUEST_TYPES,
} from '../../support/constants';
import CheckInActions from '../../support/fragments/check-in-actions/checkInActions';
import CheckInModal from '../../support/fragments/check-in-actions/checkInModal';
import CheckInPane from '../../support/fragments/check-in-actions/checkInPane';
import ConfirmItemInModal from '../../support/fragments/check-in-actions/confirmItemInModal';
import AwaitingPickupForARequest from '../../support/fragments/checkin/modals/awaitingPickupForARequest';
import CheckInClaimedReturnedItem from '../../support/fragments/checkin/modals/checkInClaimedReturnedItem';
import CheckInDeclareLostItem from '../../support/fragments/checkin/modals/checkInDeclareLostItem';
import InTransit from '../../support/fragments/checkin/modals/inTransit';
import MultipieceCheckIn from '../../support/fragments/checkin/modals/multipieceCheckIn';
import RouteForDeliveryRequest from '../../support/fragments/checkin/modals/routeForDeliveryRequest';
import CheckOutActions from '../../support/fragments/check-out-actions/check-out-actions';
import Checkout from '../../support/fragments/checkout/checkout';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import Requests from '../../support/fragments/requests/requests';
import Locations from '../../support/fragments/settings/tenant/location-setup/locations';
import ServicePoints from '../../support/fragments/settings/tenant/servicePoints/servicePoints';
import SwitchServicePoint from '../../support/fragments/settings/tenant/servicePoints/switchServicePoint';
import TopMenu from '../../support/fragments/topMenu';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import UserEdit from '../../support/fragments/users/userEdit';
import UserLoans from '../../support/fragments/users/loans/userLoans';
import Users from '../../support/fragments/users/users';
import UsersOwners from '../../support/fragments/settings/users/usersOwners';
import getRandomPostfix from '../../support/utils/stringTools';

const TEST_ID = 'C1405049';
const prefix = `AT_${TEST_ID}`;

describe('Check in', () => {
  const testData = {
    pickupSP: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    // holdingSP is the SP for the holding's location (must differ from pickupSP so that
    // items C, E, G trigger "In transit" when checked in at pickupSP)
    holdingSP: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    itemBSP: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    instanceId: uuid(),
    instanceTitle: `${prefix}_Instance_${getRandomPostfix()}`,
    holdingId: uuid(),
    requestIds: [],
    materialType: null,
    itemA: {
      barcode: `${prefix}_A_${getRandomPostfix()}`,
      id: uuid(),
      numberOfPieces: 2,
      descriptionOfPieces: `${prefix}_descA_${getRandomPostfix()}`,
    },
    itemB: {
      barcode: `${prefix}_B_${getRandomPostfix()}`,
      id: uuid(),
      numberOfMissingPieces: 1,
      missingPieces: `${prefix}_missingB_${getRandomPostfix()}`,
    },
    itemC: { barcode: `${prefix}_C_${getRandomPostfix()}`, id: uuid() },
    itemD: {
      barcode: `${prefix}_D_${getRandomPostfix()}`,
      id: uuid(),
      checkInNote: `${prefix}_noteD_${getRandomPostfix()}`,
    },
    itemE: {
      barcode: `${prefix}_E_${getRandomPostfix()}`,
      id: uuid(),
      numberOfPieces: 2,
      descriptionOfPieces: `${prefix}_descE_${getRandomPostfix()}`,
      numberOfMissingPieces: 1,
      missingPieces: `${prefix}_missingE_${getRandomPostfix()}`,
      checkInNote: `${prefix}_noteE_${getRandomPostfix()}`,
    },
    itemF: { barcode: `${prefix}_F_${getRandomPostfix()}`, id: uuid() },
    itemG: { barcode: `${prefix}_G_${getRandomPostfix()}`, id: uuid() },
  };

  before('Create test data', () => {
    cy.getAdminToken()
      .then(() => {
        ServicePoints.createViaApi(testData.pickupSP);
        ServicePoints.createViaApi(testData.holdingSP);
        ServicePoints.createViaApi(testData.itemBSP);

        // locationHolding is linked to holdingSP (not pickupSP) so items inherit an effective
        // location SP that differs from the check-in SP, triggering "In transit" modals
        const { location: locationHolding } = Locations.getDefaultLocation({
          servicePointId: testData.holdingSP.id,
        });
        testData.locationHolding = locationHolding;
        Locations.createViaApi(locationHolding);

        const { location: locationItemB } = Locations.getDefaultLocation({
          servicePointId: testData.itemBSP.id,
        });
        testData.locationItemB = locationItemB;
        Locations.createViaApi(locationItemB);

        cy.getDefaultMaterialType().then((mt) => {
          testData.materialType = mt;
        });
        cy.getAddressTypesApi({ limit: 1 }).then((addressTypes) => {
          testData.addressTypeId = addressTypes[0].id;
        });
      })
      .then(() => {
        InventoryInstances.createFolioInstancesViaApi({
          folioInstances: [
            {
              instanceId: testData.instanceId,
              instanceTitle: testData.instanceTitle,
              holdings: [{ id: testData.holdingId }],
              items: [
                {
                  id: testData.itemA.id,
                  barcode: testData.itemA.barcode,
                  holdingsRecordId: testData.holdingId,
                  status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                },
                {
                  id: testData.itemB.id,
                  barcode: testData.itemB.barcode,
                  holdingsRecordId: testData.holdingId,
                  status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                },
                {
                  id: testData.itemC.id,
                  barcode: testData.itemC.barcode,
                  holdingsRecordId: testData.holdingId,
                  status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                },
                {
                  id: testData.itemD.id,
                  barcode: testData.itemD.barcode,
                  holdingsRecordId: testData.holdingId,
                  status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                },
                {
                  id: testData.itemE.id,
                  barcode: testData.itemE.barcode,
                  holdingsRecordId: testData.holdingId,
                  status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                },
                {
                  id: testData.itemF.id,
                  barcode: testData.itemF.barcode,
                  holdingsRecordId: testData.holdingId,
                  status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                },
                {
                  id: testData.itemG.id,
                  barcode: testData.itemG.barcode,
                  holdingsRecordId: testData.holdingId,
                  status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                },
              ],
              barcodes: [
                testData.itemA.barcode,
                testData.itemB.barcode,
                testData.itemC.barcode,
                testData.itemD.barcode,
                testData.itemE.barcode,
                testData.itemF.barcode,
                testData.itemG.barcode,
              ],
              properties: {},
            },
          ],
          location: testData.locationHolding,
        });
      })
      .then(() => {
        // Step Item A: set numberOfPieces and descriptionOfPieces
        cy.getItems({
          limit: 1,
          expandAll: true,
          query: `"barcode"=="${testData.itemA.barcode}"`,
        }).then((item) => {
          item.numberOfPieces = String(testData.itemA.numberOfPieces);
          item.descriptionOfPieces = testData.itemA.descriptionOfPieces;
          cy.updateItemViaApi(item);
        });

        // Item B: set numberOfMissingPieces, missingPieces, permanentLocationId (different SP)
        cy.getItems({
          limit: 1,
          expandAll: true,
          query: `"barcode"=="${testData.itemB.barcode}"`,
        }).then((item) => {
          item.numberOfMissingPieces = String(testData.itemB.numberOfMissingPieces);
          item.missingPieces = testData.itemB.missingPieces;
          item.permanentLocationId = testData.locationItemB.id;
          cy.updateItemViaApi(item);
        });

        // Item C: set status to Missing
        cy.getItems({
          limit: 1,
          expandAll: true,
          query: `"barcode"=="${testData.itemC.barcode}"`,
        }).then((item) => {
          item.status.name = ITEM_STATUS_NAMES.MISSING;
          cy.updateItemViaApi(item);
        });

        // Item D: add check-in note
        cy.getItems({
          limit: 1,
          expandAll: true,
          query: `"barcode"=="${testData.itemD.barcode}"`,
        }).then((item) => {
          item.circulationNotes = [
            { noteType: 'Check in', note: testData.itemD.checkInNote, staffOnly: true },
          ];
          cy.updateItemViaApi(item);
        });

        // Item E: set pieces, missing pieces, check-in note, then Missing status
        cy.getItems({
          limit: 1,
          expandAll: true,
          query: `"barcode"=="${testData.itemE.barcode}"`,
        }).then((item) => {
          item.numberOfPieces = String(testData.itemE.numberOfPieces);
          item.descriptionOfPieces = testData.itemE.descriptionOfPieces;
          item.numberOfMissingPieces = String(testData.itemE.numberOfMissingPieces);
          item.missingPieces = testData.itemE.missingPieces;
          item.circulationNotes = [
            { noteType: 'Check in', note: testData.itemE.checkInNote, staffOnly: true },
          ];
          item.status.name = ITEM_STATUS_NAMES.MISSING;
          cy.updateItemViaApi(item);
        });
      })
      .then(() => {
        // Create patron user, enable delivery, checkout items F and G
        cy.createTempUser([]).then((patronProps) => {
          testData.patronUser = patronProps;

          UserEdit.addServicePointsViaApi(
            [testData.pickupSP.id],
            patronProps.userId,
            testData.pickupSP.id,
          );

          // Owner must cover holdingSP because items F/G effective location is at holdingSP;
          // also include pickupSP and itemBSP for completeness
          UsersOwners.createViaApi({
            owner: `${prefix}_Owner_${getRandomPostfix()}`,
            servicePointOwner: [
              { value: testData.pickupSP.id, label: testData.pickupSP.name },
              { value: testData.holdingSP.id, label: testData.holdingSP.name },
              { value: testData.itemBSP.id, label: testData.itemBSP.name },
            ],
          }).then((ownerResponse) => {
            testData.ownerId = ownerResponse.id;
          });

          cy.getUsers({ limit: 1, query: `id=="${patronProps.userId}"` }).then(([user]) => {
            cy.updateUser({
              ...user,
              personal: {
                ...user.personal,
                addresses: [
                  {
                    addressTypeId: testData.addressTypeId,
                    addressLine1: `${prefix}_Address`,
                    city: 'Test City',
                    primaryAddress: true,
                  },
                ],
              },
            });
          });

          cy.getRequestPreference({ query: `userId=="${patronProps.userId}"` }).then((res) => {
            const existing = res.body.requestPreferences[0];
            cy.updateRequestPreference(existing.id, {
              ...existing,
              delivery: true,
              defaultDeliveryAddressTypeId: testData.addressTypeId,
              fulfillment: FULFILMENT_PREFERENCES.DELIVERY,
            });
          });

          Checkout.checkoutItemViaApi({
            id: uuid(),
            itemBarcode: testData.itemF.barcode,
            loanDate: moment.utc().format(),
            servicePointId: testData.pickupSP.id,
            userBarcode: patronProps.barcode,
          });
          Checkout.checkoutItemViaApi({
            id: uuid(),
            itemBarcode: testData.itemG.barcode,
            loanDate: moment.utc().format(),
            servicePointId: testData.pickupSP.id,
            userBarcode: patronProps.barcode,
          });
        });
      })
      .then(() => {
        UserLoans.getUserLoansIdViaApi(testData.patronUser.userId).then((userLoans) => {
          const loanF = userLoans.loans.find((l) => l.item.barcode === testData.itemF.barcode);
          const loanG = userLoans.loans.find((l) => l.item.barcode === testData.itemG.barcode);
          UserLoans.declareLoanLostViaApi({ servicePointId: testData.pickupSP.id }, loanF.id);
          UserLoans.claimItemReturnedViaApi(
            { itemClaimedReturnedDateTime: moment.utc().format() },
            loanG.id,
          );
        });
      })
      .then(() => {
        Requests.createNewRequestViaApi({
          fulfillmentPreference: FULFILMENT_PREFERENCES.HOLD_SHELF,
          holdingsRecordId: testData.holdingId,
          instanceId: testData.instanceId,
          item: { barcode: testData.itemA.barcode },
          itemId: testData.itemA.id,
          pickupServicePointId: testData.pickupSP.id,
          requestDate: new Date(),
          requestExpirationDate: new Date(new Date().getTime() + 86400000),
          requestLevel: REQUEST_LEVELS.ITEM,
          requestType: REQUEST_TYPES.PAGE,
          requesterId: testData.patronUser.userId,
        }).then((req) => {
          testData.requestIds.push(req.body.id);
        });

        Requests.createNewRequestViaApi({
          fulfillmentPreference: FULFILMENT_PREFERENCES.DELIVERY,
          holdingsRecordId: testData.holdingId,
          instanceId: testData.instanceId,
          item: { barcode: testData.itemD.barcode },
          itemId: testData.itemD.id,
          deliveryAddressTypeId: testData.addressTypeId,
          requestDate: new Date(),
          requestExpirationDate: new Date(new Date().getTime() + 86400000),
          requestLevel: REQUEST_LEVELS.ITEM,
          requestType: REQUEST_TYPES.PAGE,
          requesterId: testData.patronUser.userId,
        }).then((req) => {
          testData.requestIds.push(req.body.id);
        });
      });

    cy.createTempUser([]).then((staffProps) => {
      testData.staffUser = staffProps;
      cy.assignCapabilitiesToExistingUser(
        staffProps.userId,
        [],
        [CapabilitySets.uiCheckin, CapabilitySets.uiCheckout],
      );
      UserEdit.addServicePointsViaApi(
        [testData.pickupSP.id, testData.holdingSP.id, testData.itemBSP.id],
        staffProps.userId,
        testData.itemBSP.id,
      );
      cy.login(staffProps.username, staffProps.password, {
        path: TopMenu.checkInPath,
        waiter: CheckInActions.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    [
      testData.itemA,
      testData.itemB,
      testData.itemC,
      testData.itemD,
      testData.itemE,
      testData.itemF,
      testData.itemG,
    ].forEach((item) => {
      CheckInActions.checkinItemViaApi({
        itemBarcode: item.barcode,
        servicePointId: testData.pickupSP.id,
        checkInDate: new Date().toISOString(),
      });
    });
    testData.requestIds.forEach((id) => Requests.deleteRequestViaApi(id));
    InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
    Locations.deleteViaApi(testData.locationHolding);
    Locations.deleteViaApi(testData.locationItemB);
    ServicePoints.deleteViaApi(testData.pickupSP.id);
    ServicePoints.deleteViaApi(testData.holdingSP.id);
    ServicePoints.deleteViaApi(testData.itemBSP.id);
    Users.deleteViaApi(testData.patronUser.userId);
    Users.deleteViaApi(testData.staffUser.userId);
    if (testData.ownerId) UsersOwners.deleteViaApi(testData.ownerId);
  });

  it(
    'C1405049 Check in multipiece items (vega)',
    { tags: ['extendedPath', 'vega', 'C1405049'] },
    () => {
      // Step 1: Switch to pick up service point, scan Item A
      SwitchServicePoint.switchServicePoint(testData.pickupSP.name);
      CheckInActions.checkInItemGui(testData.itemA.barcode);

      // Step 1 result: "Confirm multipiece check in" modal appears with pieces info,
      // "Check in" button has keyboard focus
      MultipieceCheckIn.checkContent({
        barcodes: [testData.itemA.barcode],
        instanceTitle: testData.instanceTitle,
        properties: {
          materialTypeName: testData.materialType.name,
          numberOfPieces: testData.itemA.numberOfPieces,
          descriptionOfPieces: testData.itemA.descriptionOfPieces,
        },
      });
      cy.focused().should('contain', 'Check in');

      // Step 2: Hit Enter — Confirm multipiece modal closes, "Awaiting pickup for a request" modal appears,
      // "Print slip" checkbox is active, "Close" button has keyboard focus
      ConfirmItemInModal.confirmMultipieceCheckInModal();
      AwaitingPickupForARequest.verifyModalTitle();
      AwaitingPickupForARequest.verifySelectedCheckboxPrintSlip();
      cy.focused().should('contain', 'Close');
      // Uncheck "Print slip" to prevent the native browser print dialog,
      // which Cypress cannot interact with or close via {esc}
      AwaitingPickupForARequest.unselectCheckboxPrintSlip();

      // Step 3: Hit Enter — "Awaiting pickup for a request" modal closes
      // (hold slip display and Esc to close it are skipped — no print dialog since "Print slip" was unchecked)
      AwaitingPickupForARequest.closeModal();

      // Step 4 result: focus returns to barcode input, Item A = "Awaiting pickup"
      CheckInActions.verifyBarcodeFieldIsEmpty();
      CheckInPane.checkResultsInTheRowByIncludes([testData.itemA.barcode, 'Awaiting pickup']);

      // Step 5: Switch service point to any other than Item B effective location SP,
      // scan Item B (missing pieces, no regular pieces)
      SwitchServicePoint.switchServicePoint(testData.pickupSP.name);
      CheckInActions.checkInItemGui(testData.itemB.barcode);

      // Step 5 result: "Confirm multipiece check in" modal — number/description of pieces show "-",
      // missing pieces info is present, "Check in" button has keyboard focus
      MultipieceCheckIn.checkContent({
        barcodes: [testData.itemB.barcode],
        instanceTitle: testData.instanceTitle,
        properties: {
          materialTypeName: testData.materialType.name,
          numberOfMissingPieces: testData.itemB.numberOfMissingPieces,
          missingPieces: testData.itemB.missingPieces,
        },
      });
      cy.focused().should('contain', 'Check in');

      // Step 6: Hit Enter — Confirm multipiece modal closes, "In transit" modal appears,
      // "Print slip" checkbox is active, "Close" button has keyboard focus
      ConfirmItemInModal.confirmMultipieceCheckInModal();
      InTransit.verifyModalTitle();
      InTransit.verifySelectedCheckboxPrintSlip();
      cy.focused().should('contain', 'Close');
      // Uncheck "Print slip" to prevent the native browser print dialog,
      // which Cypress cannot interact with or close via {esc}
      InTransit.unselectCheckboxPrintSlip();

      // Step 7: Hit Enter — "In transit" modal closes
      // (transit slip display and Esc to close it are skipped — no print dialog since "Print slip" was unchecked)
      InTransit.closeModal();

      // Step 8 result: focus returns to barcode input, Item B = "In transit"
      CheckInActions.verifyBarcodeFieldIsEmpty();
      CheckInPane.checkResultsInTheRowByIncludes([testData.itemB.barcode, 'In transit']);
      // Step 9: Scan Item C (Missing status)
      CheckInActions.checkInItemGui(testData.itemC.barcode);

      // Step 9 result: "Check in missing item?" modal appears, "Confirm" button has keyboard focus
      ConfirmItemInModal.verifyMissingModalExists();
      cy.focused().should('contain', 'Confirm');

      // Step 10: Hit Enter — "Check in missing item?" modal closes, "In transit" modal appears,
      // "Print slip" checkbox is active, "Close" button has keyboard focus
      ConfirmItemInModal.confirmMissingModal();
      InTransit.verifyModalTitle();
      InTransit.verifySelectedCheckboxPrintSlip();
      cy.focused().should('contain', 'Close');
      // Uncheck "Print slip" to prevent the native browser print dialog,
      // which Cypress cannot interact with or close via {esc}
      InTransit.unselectCheckboxPrintSlip();

      // Step 11: Hit Enter — "In transit" modal closes
      // (transit slip display and Esc to close it are skipped — no print dialog since "Print slip" was unchecked)
      InTransit.closeModal();

      // Step 12 result: focus returns to barcode input, Item C = "In transit"
      CheckInActions.verifyBarcodeFieldIsEmpty();
      CheckInPane.checkResultsInTheRowByIncludes([testData.itemC.barcode, 'In transit']);
      // Step 13: Scan Item D (has check-in note + delivery request)
      CheckInActions.checkInItemGui(testData.itemD.barcode);

      // Step 13 result: "Confirm check in" modal appears with 1 note, "Confirm" button has keyboard focus
      CheckInModal.verifyModalTitle();
      cy.focused().should('contain', 'Confirm');

      // Step 14: Hit Enter — "Confirm check in" modal closes,
      // "Route for delivery request" modal appears, "Print slip" checkbox is active,
      // "Close and check out" button has keyboard focus
      CheckInModal.confirmModal();
      RouteForDeliveryRequest.verifyModalTitle();
      RouteForDeliveryRequest.verifySelectedCheckboxPrintSlip();
      cy.focused().should('contain', 'Close and check out');
      // Uncheck "Print slip" to prevent the native browser print dialog,
      // which Cypress cannot interact with or close via {esc}
      RouteForDeliveryRequest.unselectCheckboxPrintSlip();

      // Step 15: Hit Enter — "Route for delivery request" modal closes, user is redirected to Check out app
      // (delivery slip display and Esc to close it are skipped — no print dialog since "Print slip" was unchecked)
      RouteForDeliveryRequest.closeAndCheckOut();

      // Step 16-17: "Items awaiting pickup" popup appears and is closed; item is checked out
      CheckOutActions.waitLoading();
      ConfirmItemInModal.confirmAwaitingPickupCheckInModal();

      // Step 18: Go back to Check in app, scan Item E (Missing status)
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.CHECK_IN);
      CheckInActions.waitLoading();
      CheckInActions.checkInItemGui(testData.itemE.barcode);

      // Step 18 result: "Check in missing item?" modal appears, "Confirm" button has keyboard focus
      ConfirmItemInModal.verifyMissingModalExists();
      cy.focused().should('contain', 'Confirm');

      // Step 19: Hit Enter — "Check in missing item?" modal closes,
      // "Confirm multipiece check in" modal appears with all pieces/missing info,
      // "Check in" button has keyboard focus
      // (actual FOLIO modal order: Missing → Multipiece → Notes, as verified in C7149)
      ConfirmItemInModal.confirmMissingModal();
      MultipieceCheckIn.checkContent({
        barcodes: [testData.itemE.barcode],
        instanceTitle: testData.instanceTitle,
        properties: {
          materialTypeName: testData.materialType.name,
          numberOfPieces: testData.itemE.numberOfPieces,
          descriptionOfPieces: testData.itemE.descriptionOfPieces,
          numberOfMissingPieces: testData.itemE.numberOfMissingPieces,
          missingPieces: testData.itemE.missingPieces,
        },
      });
      cy.focused().should('contain', 'Check in');

      // Step 20: Hit Enter — "Confirm multipiece check in" modal closes,
      // "Confirm check in" modal appears with 1 note, "Confirm" button has keyboard focus
      ConfirmItemInModal.confirmMultipieceCheckInModal();
      CheckInModal.verifyModalTitle();
      cy.focused().should('contain', 'Confirm');

      // Step 21: Hit Enter — "Confirm check in" modal closes,
      // "In transit" modal appears, "Print slip" checkbox is active, "Close" button has keyboard focus
      CheckInModal.confirmModal();
      InTransit.verifyModalTitle();
      InTransit.verifySelectedCheckboxPrintSlip();
      cy.focused().should('contain', 'Close');
      // Uncheck "Print slip" to prevent the native browser print dialog,
      // which Cypress cannot interact with or close via {esc}
      InTransit.unselectCheckboxPrintSlip();

      // Step 22: Hit Enter — "In transit" modal closes
      // (transit slip display and Esc to close it are skipped — no print dialog since "Print slip" was unchecked)
      InTransit.closeModal();

      // Step 23 result: focus returns to barcode input, Item E = "In transit"
      CheckInActions.verifyBarcodeFieldIsEmpty();
      CheckInPane.checkResultsInTheRowByIncludes([testData.itemE.barcode, 'In transit']);
      // Step 24: Scan Item F (Declared lost)
      CheckInActions.checkInItemGui(testData.itemF.barcode);

      // Step 24 result: "Check in declared lost item?" modal appears, "Confirm" button has keyboard focus
      CheckInDeclareLostItem.verifyModalContent(testData.itemF.barcode);
      cy.focused().should('contain', 'Confirm');

      // Step 25: Hit Esc — modal closes, no new record for Item F in the table
      cy.get('body').type('{esc}');
      CheckInPane.verifyItemBarcodeAbsentInResults(testData.itemF.barcode);

      // Step 26: Switch service point to Item G effective location SP (holdingSP), scan Item G (Claimed returned)
      // Checking in at holdingSP (= item G's effective location SP) means no transit → resolves to Available
      SwitchServicePoint.switchServicePoint(testData.holdingSP.name);
      CheckInActions.checkInItemGui(testData.itemG.barcode);

      // Step 26 result: "Check in claimed returned item" modal appears,
      // "Returned by patron" button has keyboard focus
      CheckInClaimedReturnedItem.verifyModalContent(testData.itemG.barcode);
      cy.focused().should('contain', 'Returned by patron');

      // Step 27: Hit Enter — modal closes, focus returns to barcode input, Item G = "Available"
      CheckInClaimedReturnedItem.chooseItemReturnedByPatron();
      CheckInActions.verifyBarcodeFieldIsEmpty();
      CheckInPane.checkResultsInTheRow([testData.itemG.barcode, ITEM_STATUS_NAMES.AVAILABLE]);
    },
  );
});
