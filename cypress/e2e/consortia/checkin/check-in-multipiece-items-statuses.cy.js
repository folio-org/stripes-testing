import moment from 'moment';
import uuid from 'uuid';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import Affiliations from '../../../support/dictionary/affiliations';
import {
  FULFILMENT_PREFERENCES,
  ITEM_STATUS_NAMES,
  REQUEST_LEVELS,
  REQUEST_TYPES,
} from '../../../support/constants';
import CheckInActions from '../../../support/fragments/check-in-actions/checkInActions';
import CheckInModal from '../../../support/fragments/check-in-actions/checkInModal';
import CheckInPane from '../../../support/fragments/check-in-actions/checkInPane';
import ConfirmItemInModal from '../../../support/fragments/check-in-actions/confirmItemInModal';
import AwaitingPickupForARequest from '../../../support/fragments/checkin/modals/awaitingPickupForARequest';
import CheckInDeclareLostItem from '../../../support/fragments/checkin/modals/checkInDeclareLostItem';
import InTransit from '../../../support/fragments/checkin/modals/inTransit';
import MultipieceCheckIn from '../../../support/fragments/checkin/modals/multipieceCheckIn';
import Checkout from '../../../support/fragments/checkout/checkout';
import InventoryHoldings from '../../../support/fragments/inventory/holdings/inventoryHoldings';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventoryItems from '../../../support/fragments/inventory/item/inventoryItems';
import Requests from '../../../support/fragments/requests/requests';
import Locations from '../../../support/fragments/settings/tenant/location-setup/locations';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import SwitchServicePoint from '../../../support/fragments/settings/tenant/servicePoints/switchServicePoint';
import TitleLevelRequests from '../../../support/fragments/settings/circulation/titleLevelRequests';
import TopMenu from '../../../support/fragments/topMenu';
import UserEdit from '../../../support/fragments/users/userEdit';
import UserLoans from '../../../support/fragments/users/loans/userLoans';
import Users from '../../../support/fragments/users/users';
import UsersOwners from '../../../support/fragments/settings/users/usersOwners';
import getRandomPostfix from '../../../support/utils/stringTools';

const TEST_ID = 'C1434629';
const prefix = `AT_${TEST_ID}`;

describe('Check in', () => {
  const testData = {
    // Central tenant SPs (for staff user and hold shelf pickup)
    pickupSP: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    altSP: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    // College tenant SPs (for items' effective locations)
    holdingDataSP: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    itemBDataSP: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    instanceId: uuid(),
    instanceTitle: `${prefix}_Instance_${getRandomPostfix()}`,
    holdingId: uuid(),
    requestIds: [],
    materialType: null,
    instanceTypeId: null,
    loanTypeId: null,
    holdingSourceId: null,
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
  };

  before('Create test data', () => {
    cy.resetTenant();
    cy.getAdminToken()
      .then(() => {
        // Central: enable TLR + consortium TLR, create Central SPs, get instance type
        TitleLevelRequests.enableTLRViaApi();
        TitleLevelRequests.enableConsortiaTlrViaApi();
        ServicePoints.createViaApi(testData.pickupSP);
        ServicePoints.createViaApi(testData.altSP);
        cy.getInstanceTypes({ limit: 1 }).then((types) => {
          testData.instanceTypeId = types[0].id;
        });

        // College: enable TLR, create SPs + locations, get types
        cy.setTenant(Affiliations.College);
        TitleLevelRequests.enableTLRViaApi();
        ServicePoints.createViaApi(testData.holdingDataSP);
        ServicePoints.createViaApi(testData.itemBDataSP);

        const { location: locationHolding } = Locations.getDefaultLocation({
          servicePointId: testData.holdingDataSP.id,
        });
        testData.locationHolding = locationHolding;
        Locations.createViaApi(locationHolding);

        const { location: locationItemB } = Locations.getDefaultLocation({
          servicePointId: testData.itemBDataSP.id,
        });
        testData.locationItemB = locationItemB;
        Locations.createViaApi(locationItemB);

        cy.getDefaultMaterialType().then((mt) => {
          testData.materialType = mt;
        });
        cy.getLoanTypes({ limit: 1 }).then((loanTypes) => {
          testData.loanTypeId = loanTypes[0].id;
        });
        InventoryHoldings.getHoldingsFolioSource().then((source) => {
          testData.holdingSourceId = source.id;
        });

        cy.resetTenant();
      })
      .then(() => {
        // Central: create shared instance; College: create holding + items
        InventoryInstances.createFolioInstanceViaApi({
          instance: {
            id: testData.instanceId,
            instanceTypeId: testData.instanceTypeId,
            title: testData.instanceTitle,
          },
        });
        // Wait for instance to propagate to College tenant
        cy.wait(10000);

        cy.setTenant(Affiliations.College);
        InventoryHoldings.createHoldingRecordViaApi({
          id: testData.holdingId,
          instanceId: testData.instanceId,
          permanentLocationId: testData.locationHolding.id,
          sourceId: testData.holdingSourceId,
        });

        cy.then(() => {
          [
            testData.itemA,
            testData.itemB,
            testData.itemC,
            testData.itemD,
            testData.itemE,
            testData.itemF,
          ].forEach((item) => {
            InventoryItems.createItemViaApi({
              id: item.id,
              barcode: item.barcode,
              holdingsRecordId: testData.holdingId,
              materialType: { id: testData.materialType.id },
              permanentLoanType: { id: testData.loanTypeId },
              status: { name: ITEM_STATUS_NAMES.AVAILABLE },
            });
          });
        });
        cy.resetTenant();
      })
      .then(() => {
        // College: update items with specific properties
        cy.setTenant(Affiliations.College);

        cy.getItems({
          limit: 1,
          expandAll: true,
          query: `"barcode"=="${testData.itemA.barcode}"`,
        }).then((item) => {
          item.numberOfPieces = String(testData.itemA.numberOfPieces);
          item.descriptionOfPieces = testData.itemA.descriptionOfPieces;
          cy.updateItemViaApi(item);
        });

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

        cy.getItems({
          limit: 1,
          expandAll: true,
          query: `"barcode"=="${testData.itemC.barcode}"`,
        }).then((item) => {
          item.status.name = ITEM_STATUS_NAMES.MISSING;
          cy.updateItemViaApi(item);
        });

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

        // College: create fee/fine owner for item F declare-lost (covers holdingDataSP)
        // Owner must cover item F's effective location SP (holdingDataSP) in College tenant
        UsersOwners.createViaApi({
          owner: `${prefix}_Owner_${getRandomPostfix()}`,
          servicePointOwner: [
            { value: testData.holdingDataSP.id, label: testData.holdingDataSP.name },
            { value: testData.itemBDataSP.id, label: testData.itemBDataSP.name },
          ],
        }).then((ownerResponse) => {
          testData.ownerId = ownerResponse.id;
        });

        cy.resetTenant();
      })
      .then(() => {
        // Central: create patron, affiliate with College
        cy.createTempUser([]).then((patronProps) => {
          testData.patronUser = patronProps;
          cy.assignAffiliationToUser(Affiliations.College, patronProps.userId);
          UserEdit.addServicePointsViaApi(
            [testData.pickupSP.id, testData.altSP.id],
            patronProps.userId,
            testData.pickupSP.id,
          );

          // Central: checkout item F to patron, then declare lost
          Checkout.checkoutItemViaApi({
            id: uuid(),
            itemBarcode: testData.itemF.barcode,
            loanDate: moment.utc().format(),
            servicePointId: testData.pickupSP.id,
            userBarcode: patronProps.barcode,
          });
        });
      })
      .then(() => {
        UserLoans.getUserLoansIdViaApi(testData.patronUser.userId).then((userLoans) => {
          const loanF = userLoans.loans.find((l) => l.item.barcode === testData.itemF.barcode);
          UserLoans.declareLoanLostViaApi({ servicePointId: testData.pickupSP.id }, loanF.id);
        });
      })
      .then(() => {
        // Central: create ECS hold shelf request for item A
        Requests.createNewEcsRequestViaApi({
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
          requester: {
            barcode: testData.patronUser.barcode,
            id: testData.patronUser.userId,
            active: true,
            personal: {
              firstName: testData.patronUser.firstName,
              lastName: testData.patronUser.lastName,
            },
          },
        }).then((req) => {
          testData.requestIds.push(req.body.id);
        });
      })
      .then(() => {
        // College: pre-check-in item A at holdingDataSP (non-pickupSP) so it goes
        // "In transit" to pickupSP — satisfies precondition 5
        cy.setTenant(Affiliations.College);
        CheckInActions.checkinItemViaApi({
          itemBarcode: testData.itemA.barcode,
          servicePointId: testData.holdingDataSP.id,
          checkInDate: new Date().toISOString(),
        });
        cy.resetTenant();
      });

    // Central: create staff user with uiCheckin capability only
    cy.createTempUser([]).then((staffProps) => {
      testData.staffUser = staffProps;
      cy.assignCapabilitiesToExistingUser(staffProps.userId, [], [CapabilitySets.uiCheckin]);
      UserEdit.addServicePointsViaApi(
        [testData.pickupSP.id, testData.altSP.id],
        staffProps.userId,
        testData.altSP.id,
      );
      cy.login(staffProps.username, staffProps.password, {
        path: TopMenu.checkInPath,
        waiter: CheckInActions.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.resetTenant();
    cy.getAdminToken();
    // Check in all items via API (College context since items are in College)
    cy.setTenant(Affiliations.College);
    [
      testData.itemA,
      testData.itemB,
      testData.itemC,
      testData.itemD,
      testData.itemE,
      testData.itemF,
    ].forEach((item) => {
      CheckInActions.checkinItemViaApi({
        itemBarcode: item.barcode,
        servicePointId: testData.holdingDataSP.id,
        checkInDate: new Date().toISOString(),
      });
    });
    cy.resetTenant();
    testData.requestIds.forEach((id) => Requests.deleteRequestViaApi(id));
    Users.deleteViaApi(testData.patronUser.userId);
    Users.deleteViaApi(testData.staffUser.userId);
    // College cleanup
    cy.setTenant(Affiliations.College);
    [
      testData.itemA,
      testData.itemB,
      testData.itemC,
      testData.itemD,
      testData.itemE,
      testData.itemF,
    ].forEach((item) => {
      InventoryItems.deleteItemViaApi(item.id);
    });
    InventoryHoldings.deleteHoldingRecordViaApi(testData.holdingId);
    if (testData.ownerId) UsersOwners.deleteViaApi(testData.ownerId);
    Locations.deleteViaApi(testData.locationHolding);
    Locations.deleteViaApi(testData.locationItemB);
    ServicePoints.deleteViaApi(testData.holdingDataSP.id);
    ServicePoints.deleteViaApi(testData.itemBDataSP.id);
    cy.resetTenant();
    // Central cleanup
    InventoryInstance.deleteInstanceViaApi(testData.instanceId);
    ServicePoints.deleteViaApi(testData.pickupSP.id);
    ServicePoints.deleteViaApi(testData.altSP.id);
  });

  it(
    'C1434629 [LoC] Check in multipiece items in Central tenant (vega)',
    { tags: ['extendedPathECS', 'vega', 'C1434629'] },
    () => {
      // Step 1: Switch to pick up service point, scan Item A (currently "In transit" to pickupSP)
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

      // Step 5: Switch service point to any other than Item B effective location SP (holdingDataSP/itemBDataSP),
      // scan Item B (missing pieces, no regular pieces)
      // Any Central SP is different from College's itemBDataSP, so altSP qualifies
      SwitchServicePoint.switchServicePoint(testData.altSP.name);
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

      // Step 13: Scan Item D (has check-in note, goes In transit)
      CheckInActions.checkInItemGui(testData.itemD.barcode);

      // Step 13 result: "Confirm check in" modal appears with 1 note, "Confirm" button has keyboard focus
      CheckInModal.verifyModalTitle();
      cy.focused().should('contain', 'Confirm');

      // Step 14: Hit Enter — "Confirm check in" modal closes, "In transit" modal appears,
      // "Print slip" checkbox is active, "Close" button has keyboard focus
      CheckInModal.confirmModal();
      InTransit.verifyModalTitle();
      InTransit.verifySelectedCheckboxPrintSlip();
      cy.focused().should('contain', 'Close');
      // Uncheck "Print slip" to prevent the native browser print dialog,
      // which Cypress cannot interact with or close via {esc}
      InTransit.unselectCheckboxPrintSlip();

      // Step 15: Hit Enter — "In transit" modal closes
      // (transit slip display and Esc to close it are skipped — no print dialog since "Print slip" was unchecked)
      InTransit.closeModal();

      // Step 16 result: focus returns to barcode input, Item D = "In transit"
      CheckInActions.verifyBarcodeFieldIsEmpty();
      CheckInPane.checkResultsInTheRowByIncludes([testData.itemD.barcode, 'In transit']);

      // Step 17: Scan Item E (Missing status)
      CheckInActions.checkInItemGui(testData.itemE.barcode);

      // Step 17 result: "Check in missing item?" modal appears, "Confirm" button has keyboard focus
      ConfirmItemInModal.verifyMissingModalExists();
      cy.focused().should('contain', 'Confirm');

      // Step 18: Hit Enter — "Check in missing item?" modal closes,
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

      // Step 19: Hit Enter — "Confirm multipiece check in" modal closes,
      // "Confirm check in" modal appears with 1 note, "Confirm" button has keyboard focus
      ConfirmItemInModal.confirmMultipieceCheckInModal();
      CheckInModal.verifyModalTitle();
      cy.focused().should('contain', 'Confirm');

      // Step 20: Hit Enter — "Confirm check in" modal closes,
      // "In transit" modal appears, "Print slip" checkbox is active, "Close" button has keyboard focus
      CheckInModal.confirmModal();
      InTransit.verifyModalTitle();
      InTransit.verifySelectedCheckboxPrintSlip();
      cy.focused().should('contain', 'Close');
      // Uncheck "Print slip" to prevent the native browser print dialog,
      // which Cypress cannot interact with or close via {esc}
      InTransit.unselectCheckboxPrintSlip();

      // Step 21: Hit Enter — "In transit" modal closes
      // (transit slip display and Esc to close it are skipped — no print dialog since "Print slip" was unchecked)
      InTransit.closeModal();

      // Step 22 result: focus returns to barcode input, Item E = "In transit"
      CheckInActions.verifyBarcodeFieldIsEmpty();
      CheckInPane.checkResultsInTheRowByIncludes([testData.itemE.barcode, 'In transit']);

      // Step 23: Scan Item F (Declared lost)
      CheckInActions.checkInItemGui(testData.itemF.barcode);

      // Step 23 result: "Check in declared lost item?" modal appears, "Confirm" button has keyboard focus
      CheckInDeclareLostItem.verifyModalContent(testData.itemF.barcode);
      cy.focused().should('contain', 'Confirm');

      // Step 24: Hit Esc — modal closes, no new record for Item F in the table
      cy.get('body').type('{esc}');
      CheckInPane.verifyItemBarcodeAbsentInResults(testData.itemF.barcode);
    },
  );
});
