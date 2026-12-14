import { FULFILMENT_PREFERENCES, REQUEST_LEVELS, REQUEST_TYPES } from '../../support/constants';
import { Permissions } from '../../support/dictionary';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import AssignNote from '../../support/fragments/notes/modal/assign-unassign-notes';
import Notes from '../../support/fragments/notes/notes';
import RequestDetail from '../../support/fragments/requests/requestDetail';
import Requests from '../../support/fragments/requests/requests';
import NoteTypes from '../../support/fragments/settings/notes/noteTypes';
import ServicePoints from '../../support/fragments/settings/tenant/servicePoints/servicePoints';
import TopMenu from '../../support/fragments/topMenu';
import UserEdit from '../../support/fragments/users/userEdit';
import Users from '../../support/fragments/users/users';
import getRandomPostfix, { randomFourDigitNumber } from '../../support/utils/stringTools';

describe('Requests', () => {
  describe('Staff Notes on Requests', () => {
    const noteType = `AT_C15180_NoteType_${randomFourDigitNumber()}`;
    const note = {
      title: `AT_C15180_Note_${getRandomPostfix()}`,
      details: `AT_C15180_Details_${getRandomPostfix()}`,
    };
    const testData = {
      // [0] - request opened in the test, [1] - another request the note is already assigned to
      folioInstances: [
        ...InventoryInstances.generateFolioInstances({
          count: 1,
          instanceTitlePrefix: `AT_C15180_Instance1_${getRandomPostfix()}`,
        }),
        ...InventoryInstances.generateFolioInstances({
          count: 1,
          instanceTitlePrefix: `AT_C15180_Instance2_${getRandomPostfix()}`,
        }),
      ],
      requestIds: [],
    };

    const createRequest = (instance) => {
      return Requests.createNewRequestViaApi({
        fulfillmentPreference: FULFILMENT_PREFERENCES.HOLD_SHELF,
        holdingsRecordId: instance.holdings[0].id,
        instanceId: instance.instanceId,
        item: { barcode: instance.barcodes[0] },
        itemId: instance.items[0].id,
        pickupServicePointId: testData.servicePoint.id,
        requestDate: new Date().toISOString(),
        requestLevel: REQUEST_LEVELS.ITEM,
        requestType: REQUEST_TYPES.PAGE,
        requesterId: testData.user.userId,
      }).then(({ body }) => {
        testData.requestIds.push(body.id);
      });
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
            Permissions.uiNotesAssignUnassign.gui,
            Permissions.uiNotesItemView.gui,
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
          createRequest(testData.folioInstances[0]);
          createRequest(testData.folioInstances[1]);
        })
        .then(() => NoteTypes.createNoteTypeViaApi({ name: noteType }))
        .then((createdNoteType) => {
          testData.noteTypeId = createdNoteType.id;
        })
        .then(() => {
          // the note is assigned only to the second request, so it can be assigned to the first one
          // and later unassigned from it (a note with a single assignment cannot be unassigned)
          testData.note = {
            ...Notes.defaultNote(
              { typeId: testData.noteTypeId, agreementId: testData.requestIds[1] },
              'requests',
            ),
            title: note.title,
            content: note.details,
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
      testData.folioInstances.forEach((instance) => {
        InventoryInstances.deleteInstanceAndHoldingRecordAndAllItemsViaApi(instance.barcodes[0]);
      });
    });

    it(
      'C15180 Assign/unassign staff note on Requests (vega)',
      { tags: ['criticalPath', 'vega', 'C15180'] },
      () => {
        // Precondition: request details pane is opened for a request with no notes assigned
        Requests.findCreatedRequest(testData.folioInstances[0].barcodes[0]);
        Requests.selectFirstRequest(testData.folioInstances[0].instanceTitle);
        RequestDetail.waitLoading('title');
        RequestDetail.openStaffNotesAccordion();
        RequestDetail.verifyNoNotesMessage();

        // Step 1: Click on "Assign / Unassign" button in "Staff notes" accordion
        RequestDetail.verifyAssignUnassignButtonExists();
        RequestDetail.clickAssignUnassignButton();
        AssignNote.verifyModalIsShown();
        AssignNote.verifyModalElements();

        // Step 2: Check "Unassigned" checkbox in "Note assignment status" filter
        AssignNote.selectUnassignedNoteStatusCheckbox();
        AssignNote.searchForNote(note.title);
        AssignNote.verifyDesiredNoteIsShown(note.title);
        AssignNote.verifyResultsColumns();

        // Step 3: Check the checkbox next to any found staff note
        AssignNote.verifyNoteCheckbox(note.title, false);
        AssignNote.clickCheckboxForNote(note.title);
        AssignNote.verifyNoteCheckbox(note.title, true);

        // Step 4: Click "Cancel" button on "Assign / Unassign note" modal
        AssignNote.clickCancelButton();
        AssignNote.verifyModalIsClosed();
        RequestDetail.verifyNoteNotInList(note.title);
        RequestDetail.verifyNoNotesMessage();

        // Step 5: Open the modal again, apply "Unassigned" filter and check the checkbox next to the note
        RequestDetail.clickAssignUnassignButton();
        AssignNote.verifyModalIsShown();
        AssignNote.selectUnassignedNoteStatusCheckbox();
        AssignNote.searchForNote(note.title);
        AssignNote.verifyDesiredNoteIsShown(note.title);
        AssignNote.clickCheckboxForNote(note.title);
        AssignNote.verifyNoteCheckbox(note.title, true);

        // Step 6: Click on "x" button in top-left corner of modal
        AssignNote.closeModalWithX();
        AssignNote.verifyModalIsClosed();
        RequestDetail.verifyNoteNotInList(note.title);
        RequestDetail.verifyNoNotesMessage();

        // Step 7: Open the modal, apply "Unassigned" filter, check the note, note its # of assignments, click "Save"
        RequestDetail.clickAssignUnassignButton();
        AssignNote.verifyModalIsShown();
        AssignNote.selectUnassignedNoteStatusCheckbox();
        AssignNote.searchForNote(note.title);
        AssignNote.verifyDesiredNoteIsShown(note.title);
        AssignNote.verifyAssignmentsCount(note.title, 1);
        AssignNote.clickCheckboxForNote(note.title);
        AssignNote.verifyNoteCheckbox(note.title, true);
        AssignNote.clickSaveButton();
        AssignNote.verifyModalIsClosed();
        RequestDetail.verifyNoteRowInList({
          title: note.title,
          details: note.details,
          type: noteType,
        });

        // Step 8: Open the modal and check "Unassigned" checkbox in "Note assignment status" filter
        RequestDetail.clickAssignUnassignButton();
        AssignNote.verifyModalIsShown();
        AssignNote.selectUnassignedNoteStatusCheckbox();
        AssignNote.searchForNote(note.title);
        AssignNote.verifyNoteNotShown(note.title);

        // Step 9: Uncheck "Unassigned" and check "Assigned" checkbox in "Note assignment status" filter
        AssignNote.unselectUnassignedNoteStatusCheckbox();
        AssignNote.selectAssignedNoteStatusCheckbox();
        AssignNote.verifyStatusFilters({ assigned: true, unassigned: false });
        AssignNote.searchForNote(note.title);
        AssignNote.verifyDesiredNoteIsShown(note.title);
        // "# of assignments" has increased by 1 (the note was assigned to 1 request before)
        AssignNote.verifyAssignmentsCount(note.title, 2);

        // Step 10: Uncheck the checkbox next to the note assigned in step 7
        AssignNote.verifyNoteCheckbox(note.title, true);
        AssignNote.clickCheckboxForNote(note.title);
        AssignNote.verifyNoteCheckbox(note.title, false);

        // Step 11: Click "Save" button on "Assign / Unassign note" modal
        AssignNote.clickSaveButton();
        AssignNote.verifyModalIsClosed();
        RequestDetail.verifyNoteNotInList(note.title);
        RequestDetail.verifyNoNotesMessage();
      },
    );
  });
});
