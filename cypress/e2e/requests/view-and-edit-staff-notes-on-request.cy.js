import { FULFILMENT_PREFERENCES, REQUEST_LEVELS, REQUEST_TYPES } from '../../support/constants';
import { Permissions } from '../../support/dictionary';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import ExistingNoteEdit from '../../support/fragments/notes/existingNoteEdit';
import ExistingNoteView from '../../support/fragments/notes/existingNoteView';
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
    const noteType = `AT_C15181_NoteType_${randomFourDigitNumber()}`;
    const note = {
      title: `AT_C15181_Note_${getRandomPostfix()}`,
      details: `AT_C15181_Details_${getRandomPostfix()}`,
    };
    const testData = {
      folioInstances: InventoryInstances.generateFolioInstances({
        count: 1,
        instanceTitlePrefix: `AT_C15181_Instance_${getRandomPostfix()}`,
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
          // Edit and Delete actions of the note view are displayed only with the corresponding permissions
          cy.createTempUser([
            Permissions.uiRequestsAll.gui,
            Permissions.uiNotesItemView.gui,
            Permissions.uiNotesItemEdit.gui,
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
          // the note is assigned only to this request, so "Unassign" is not available in the Actions menu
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
      Notes.deleteViaApi(testData.note.id, true);
      Requests.deleteRequestViaApi(testData.requestId);
      Users.deleteViaApi(testData.user.userId);
      NoteTypes.deleteNoteTypeViaApi(testData.noteTypeId);
      InventoryInstances.deleteInstanceAndHoldingRecordAndAllItemsViaApi(
        testData.folioInstances[0].barcodes[0],
      );
    });

    it(
      'C15181 View and edit Staff notes on Requests (vega)',
      { tags: ['extendedPath', 'vega', 'C15181'] },
      () => {
        // Step 1: Click a note in the Staff notes accordion (view mode of the request record)
        Requests.findCreatedRequest(testData.folioInstances[0].barcodes[0]);
        Requests.selectFirstRequest(testData.folioInstances[0].instanceTitle);
        RequestDetail.waitLoading('title');
        RequestDetail.openStaffNotesAccordion();
        RequestDetail.verifyNoteInList(note.title);
        RequestDetail.clickNoteInList(note.title);
        ExistingNoteView.waitLoading();

        // Step 2: Actions button (Edit, Delete) and "X" in the upper left for closing the record
        ExistingNoteView.verifyActionsMenu({ unassign: false });
        ExistingNoteView.verifyCloseButtonExists();

        // Step 3: The header is the note name
        ExistingNoteView.verifyPaneTitle(note.title);

        // Step 4: Two main accordions: "General information" and "Assigned"
        ExistingNoteView.verifyAccordions();

        // Step 5: "General information" accordion: record metadata, note type, note title and details
        ExistingNoteView.verifyRecordMetadataExists();
        ExistingNoteView.verifyGeneralInformation({
          type: noteType,
          title: note.title,
          details: note.details,
        });

        // Step 6: Click "Edit" in the Actions menu
        ExistingNoteView.gotoEdit();
        ExistingNoteEdit.verifyEditFormHeader(note.title);
        ExistingNoteEdit.verifyEditFormAccordions();
        ExistingNoteEdit.verifyEditFormFields({
          type: noteType,
          title: note.title,
          details: note.details,
        });
        // dropdown contains the note types specified in Settings > Notes
        ExistingNoteEdit.verifyNoteTypeOptions([noteType, 'General note']);
        ExistingNoteEdit.verifyFooterButtons();
        ExistingNoteEdit.verifyCloseButtonExists();
      },
    );
  });
});
