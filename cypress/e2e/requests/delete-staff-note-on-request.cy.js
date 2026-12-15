import { FULFILMENT_PREFERENCES, REQUEST_LEVELS, REQUEST_TYPES } from '../../support/constants';
import { Permissions } from '../../support/dictionary';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import ExistingNoteView from '../../support/fragments/notes/existingNoteView';
import DeleteConfirmationModal from '../../support/fragments/notes/modal/deleteConfirmationModal';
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
    const noteType = `AT_C15182_NoteType_${randomFourDigitNumber()}`;
    const note = {
      title: `AT_C15182_Note_${getRandomPostfix()}`,
      details: `AT_C15182_Details_${getRandomPostfix()}`,
    };
    const testData = {
      folioInstances: InventoryInstances.generateFolioInstances({
        count: 1,
        instanceTitlePrefix: `AT_C15182_Instance_${getRandomPostfix()}`,
      }),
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
          // "Requests: All permissions" alone does not give access to notes:
          // view and delete note permissions are needed for the Staff notes accordion and the Delete action
          cy.createTempUser([
            Permissions.uiRequestsAll.gui,
            Permissions.uiNotesItemView.gui,
            Permissions.uiNotesItemDelete.gui,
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
          Requests.createNewRequestViaApi({
            fulfillmentPreference: FULFILMENT_PREFERENCES.HOLD_SHELF,
            holdingsRecordId: testData.folioInstances[0].holdings[0].id,
            instanceId: testData.folioInstances[0].instanceId,
            item: { barcode: testData.folioInstances[0].barcodes[0] },
            itemId: testData.folioInstances[0].items[0].id,
            pickupServicePointId: testData.servicePoint.id,
            requestDate: new Date().toISOString(),
            requestLevel: REQUEST_LEVELS.ITEM,
            requestType: REQUEST_TYPES.PAGE,
            requesterId: testData.user.userId,
          }).then(({ body }) => {
            testData.requestId = body.id;
          });
        })
        .then(() => NoteTypes.createNoteTypeViaApi({ name: noteType }))
        .then((createdNoteType) => {
          testData.noteTypeId = createdNoteType.id;
        })
        .then(() => {
          testData.note = {
            ...Notes.defaultNote(
              { typeId: testData.noteTypeId, agreementId: testData.requestId },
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
      // the note is expected to be deleted by the test itself
      Notes.deleteViaApi(testData.note.id, true);
      Requests.deleteRequestViaApi(testData.requestId);
      Users.deleteViaApi(testData.user.userId);
      NoteTypes.deleteNoteTypeViaApi(testData.noteTypeId);
      InventoryInstances.deleteInstanceAndHoldingRecordAndAllItemsViaApi(
        testData.folioInstances[0].barcodes[0],
      );
    });

    it(
      'C15182 Delete Staff note on Request (vega)',
      { tags: ['extendedPath', 'vega', 'C15182'] },
      () => {
        // Precondition: request details pane is opened for a request with a Staff note
        Requests.findCreatedRequest(testData.folioInstances[0].barcodes[0]);
        Requests.selectFirstRequest(testData.folioInstances[0].instanceTitle);
        RequestDetail.waitLoading('title');
        RequestDetail.openStaffNotesAccordion();
        RequestDetail.verifyNoteInList(note.title);

        // Step 1: Click on the Staff note in the "Staff notes" accordion
        RequestDetail.clickNoteInList(note.title);
        ExistingNoteView.waitLoading();
        ExistingNoteView.verifyPaneTitle(note.title);

        // Step 2: Click on "Actions" button > select "Delete" option
        ExistingNoteView.gotoDelete();
        DeleteConfirmationModal.verifyMessage(note.title, 1);
        DeleteConfirmationModal.verifyButtons();

        // Step 3: Click on "Cancel" button
        DeleteConfirmationModal.clickCancel();
        ExistingNoteView.waitLoading();
        ExistingNoteView.verifyPaneTitle(note.title);

        // Step 4: Click on "Actions" button > select "Delete" option
        ExistingNoteView.gotoDelete();

        // Step 5: Click on "Delete" button
        DeleteConfirmationModal.confirmDeleteNote();
        DeleteConfirmationModal.verifyModalIsClosed();
        // user is returned to the request details; the note count decreased by one (UIREQ-759)
        RequestDetail.waitLoading('title');
        RequestDetail.closeStaffNotesAccordion();
        RequestDetail.verifyStaffNotesCountIndicator(0);
        RequestDetail.openStaffNotesAccordion();
        RequestDetail.verifyNoteNotInList(note.title);
        RequestDetail.verifyNoNotesMessage();
      },
    );
  });
});
