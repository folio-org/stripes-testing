import { FULFILMENT_PREFERENCES, REQUEST_LEVELS, REQUEST_TYPES } from '../../support/constants';
import { Permissions } from '../../support/dictionary';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import ExistingNoteEdit from '../../support/fragments/notes/existingNoteEdit';
import ExistingNoteView from '../../support/fragments/notes/existingNoteView';
import NewNote from '../../support/fragments/notes/newNote';
import NoteAssignedAccordion from '../../support/fragments/notes/noteAssignedAccordion';
import Notes from '../../support/fragments/notes/notes';
import RequestDetail from '../../support/fragments/requests/requestDetail';
import Requests from '../../support/fragments/requests/requests';
import NoteTypes from '../../support/fragments/settings/notes/noteTypes';
import ServicePoints from '../../support/fragments/settings/tenant/servicePoints/servicePoints';
import TopMenu from '../../support/fragments/topMenu';
import UserEdit from '../../support/fragments/users/userEdit';
import Users from '../../support/fragments/users/users';
import DateTools from '../../support/utils/dateTools';
import getRandomPostfix, { randomFourDigitNumber } from '../../support/utils/stringTools';

describe('Requests', () => {
  describe('Staff Notes on Requests', () => {
    const noteType = `AT_C15183_NoteType_${randomFourDigitNumber()}`;
    const note = {
      title: `AT_C15183_Note_${getRandomPostfix()}`,
      details: `AT_C15183_Details_${getRandomPostfix()}`,
    };
    const testData = {
      // [0] - request opened in the test, [1] - another request the same note is assigned to
      folioInstances: [
        ...InventoryInstances.generateFolioInstances({
          count: 1,
          instanceTitlePrefix: `AT_C15183_Instance1_${getRandomPostfix()}`,
        }),
        ...InventoryInstances.generateFolioInstances({
          count: 1,
          instanceTitlePrefix: `AT_C15183_Instance2_${getRandomPostfix()}`,
        }),
      ],
      requestIds: [],
    };
    const instance = testData.folioInstances[0];

    const createRequest = (folioInstance) => {
      return Requests.createNewRequestViaApi({
        fulfillmentPreference: FULFILMENT_PREFERENCES.HOLD_SHELF,
        holdingsRecordId: folioInstance.holdings[0].id,
        instanceId: folioInstance.instanceId,
        item: { barcode: folioInstance.barcodes[0] },
        itemId: folioInstance.items[0].id,
        pickupServicePointId: testData.servicePoint.id,
        requestDate: new Date().toISOString(),
        requestLevel: REQUEST_LEVELS.ITEM,
        requestType: REQUEST_TYPES.PAGE,
        requesterId: testData.user.userId,
      }).then(({ body }) => {
        testData.requestIds.push(body.id);

        return body;
      });
    };

    const openAssignedAccordionAndVerifyRecord = () => {
      NoteAssignedAccordion.verifyAccordionClosed();
      NoteAssignedAccordion.expandAccordion();
      NoteAssignedAccordion.verifyRequestRecord({
        instanceTitle: instance.instanceTitle,
        itemBarcode: instance.barcodes[0],
        requesterLastName: testData.user.lastName,
        requestDate: testData.requestDate,
      });
      NoteAssignedAccordion.verifyInstanceLink(instance.instanceId, instance.instanceTitle);
      NoteAssignedAccordion.verifyItemLink(instance.items[0].id, instance.barcodes[0]);
      NoteAssignedAccordion.verifyRequesterLink(testData.user.userId, testData.user.lastName);
    };

    before('Create test data', () => {
      cy.getAdminToken()
        .then(() => {
          ServicePoints.getCircDesk1ServicePointViaApi().then((servicePoint) => {
            testData.servicePoint = servicePoint;
          });
        })
        .then(() => {
          cy.getMainLibraryLocation().then((location) => {
            InventoryInstances.createFolioInstancesViaApi({
              folioInstances: testData.folioInstances,
              location: { id: location.id },
            });
          });
        })
        .then(() => {
          cy.createTempUser([
            Permissions.uiRequestsAll.gui,
            Permissions.uiNotesItemView.gui,
            Permissions.uiNotesItemCreate.gui,
            Permissions.uiNotesItemEdit.gui,
          ]).then((userProperties) => {
            testData.user = userProperties;
            UserEdit.addServicePointViaApi(
              testData.servicePoint.id,
              testData.user.userId,
              testData.servicePoint.id,
            );
          });
        })
        .then(() => {
          createRequest(testData.folioInstances[0]).then((request) => {
            // the date is displayed in the locale format, e.g. 12/2/2026
            testData.requestDate = DateTools.getFormattedDate(
              { date: new Date(request.metadata.createdDate) },
              'M/D/YYYY',
            );
          });
          createRequest(testData.folioInstances[1]);
        })
        .then(() => NoteTypes.createNoteTypeViaApi({ name: noteType }))
        .then((createdNoteType) => {
          testData.noteTypeId = createdNoteType.id;
        })
        .then(() => {
          // the note is assigned to both requests, so the total number of assignments is 2
          testData.note = {
            ...Notes.defaultNote(
              { typeId: testData.noteTypeId, agreementId: testData.requestIds[0] },
              'requests',
            ),
            title: note.title,
            content: note.details,
            links: testData.requestIds.map((requestId) => ({ type: 'request', id: requestId })),
          };
          Notes.createViaApi(testData.note);
        })
        .then(() => {
          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.requestsPath,
            waiter: Requests.waitLoading,
          });
        });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Notes.deleteViaApi(testData.note.id, true);
      testData.requestIds.forEach((requestId) => Requests.deleteRequestViaApi(requestId));
      Users.deleteViaApi(testData.user.userId);
      NoteTypes.deleteNoteTypeViaApi(testData.noteTypeId);
      testData.folioInstances.forEach((folioInstance) => {
        InventoryInstances.deleteInstanceAndHoldingRecordAndAllItemsViaApi(
          folioInstance.barcodes[0],
        );
      });
    });

    it(
      'C15183 View assigned Staff notes on Requests (vega)',
      { tags: ['extendedPath', 'vega', 'C15183'] },
      () => {
        // Step 1: Request record in view mode, Staff notes accordion is open
        Requests.findCreatedRequest(instance.barcodes[0]);
        Requests.selectFirstRequest(instance.instanceTitle);
        RequestDetail.waitLoading('title');
        RequestDetail.openStaffNotesAccordion();
        RequestDetail.verifyNoteInList(note.title);

        // Step 2: Note in create mode: "Assigned" accordion is displayed and closed by default
        RequestDetail.clickNewNoteButton();
        NewNote.verifyNewNoteIsDisplayed();
        openAssignedAccordionAndVerifyRecord();
        // total number of assignments is displayed only in view and edit modes
        NoteAssignedAccordion.verifyNoAssignmentsCount();
        NewNote.clickCancel();
        RequestDetail.waitLoading('title');

        // Step 3: Note in view mode: "Assigned" accordion is closed by default; open it
        RequestDetail.openStaffNotesAccordion();
        RequestDetail.clickNoteInList(note.title);
        ExistingNoteView.waitLoading();
        ExistingNoteView.verifyAccordions();
        openAssignedAccordionAndVerifyRecord();
        NoteAssignedAccordion.verifyAssignmentsCount(2);

        // Step 4: Note in edit mode: "Assigned" accordion is closed by default; open it
        ExistingNoteView.gotoEdit();
        ExistingNoteEdit.verifyEditFormHeader(note.title);
        openAssignedAccordionAndVerifyRecord();
        NoteAssignedAccordion.verifyAssignmentsCount(2);
      },
    );
  });
});
