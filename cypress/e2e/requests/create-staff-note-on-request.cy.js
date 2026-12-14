import { FULFILMENT_PREFERENCES, REQUEST_LEVELS, REQUEST_TYPES } from '../../support/constants';
import { Permissions } from '../../support/dictionary';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import NewNote from '../../support/fragments/notes/newNote';
import Notes from '../../support/fragments/notes/notes';
import NoteTypes from '../../support/fragments/settings/notes/noteTypes';
import RequestDetail from '../../support/fragments/requests/requestDetail';
import Requests from '../../support/fragments/requests/requests';
import ServicePoints from '../../support/fragments/settings/tenant/servicePoints/servicePoints';
import TopMenu from '../../support/fragments/topMenu';
import UserEdit from '../../support/fragments/users/userEdit';
import Users from '../../support/fragments/users/users';
import getRandomPostfix, { randomFourDigitNumber } from '../../support/utils/stringTools';

describe('Requests', () => {
  let testUser;
  let requestId;
  let servicePoint;
  let noteTypeId;
  const noteType = `AT_C15179_NoteType_${randomFourDigitNumber()}`;
  const noteTitle = `AT_C15179_Note_${getRandomPostfix()}`;
  const noteDetails = `AT_C15179_Details_${getRandomPostfix()}`;
  const testData = {
    folioInstances: InventoryInstances.generateFolioInstances({
      count: 1,
      instanceTitlePrefix: `AT_C15179_Instance_${getRandomPostfix()}`,
    }),
  };

  before('Create test data', () => {
    cy.getAdminToken()
      .then(() => {
        ServicePoints.getCircDesk1ServicePointViaApi().then((sp) => {
          servicePoint = sp;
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
        NoteTypes.createNoteTypeViaApi({ name: noteType }).then((note) => {
          noteTypeId = note.id;
        });
      })
      .then(() => {
        cy.createTempUser([
          Permissions.uiRequestsAll.gui,
          Permissions.uiNotesAssignUnassign.gui,
          Permissions.uiNotesItemCreate.gui,
        ]).then((userProperties) => {
          testUser = userProperties;
          UserEdit.addServicePointViaApi(servicePoint.id, testUser.userId, servicePoint.id);

          Requests.createNewRequestViaApi({
            fulfillmentPreference: FULFILMENT_PREFERENCES.HOLD_SHELF,
            holdingsRecordId: testData.folioInstances[0].holdings[0].id,
            instanceId: testData.folioInstances[0].instanceId,
            item: { barcode: testData.folioInstances[0].barcodes[0] },
            itemId: testData.folioInstances[0].items[0].id,
            pickupServicePointId: servicePoint.id,
            requestDate: new Date().toISOString(),
            requestLevel: REQUEST_LEVELS.ITEM,
            requestType: REQUEST_TYPES.PAGE,
            requesterId: testUser.userId,
          }).then((createdRequest) => {
            requestId = createdRequest.body.id;
          });
        });
      })
      .then(() => {
        cy.login(testUser.username, testUser.password, {
          path: TopMenu.requestsPath,
          waiter: Requests.waitLoading,
        });
      });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    // The note is created through the UI, so look it up by title; it must go before its note type
    Notes.getNotesViaApi({ query: `title=="${noteTitle}"`, limit: 10 }).then(({ body }) => {
      body.notes.forEach(({ id }) => Notes.deleteViaApi(id, true));
    });
    Requests.deleteRequestViaApi(requestId);
    Users.deleteViaApi(testUser.userId);
    NoteTypes.deleteNoteTypeViaApi(noteTypeId);
    InventoryInstances.deleteInstanceAndHoldingRecordAndAllItemsViaApi(
      testData.folioInstances[0].barcodes[0],
    );
  });

  it(
    'C15179 Create Staff note on Request (vega)',
    { tags: ['extendedPath', 'vega', 'C15179'] },
    () => {
      // Step 1: Find the request and open its details
      Requests.findCreatedRequest(testData.folioInstances[0].barcodes[0]);
      Requests.selectFirstRequest(testData.folioInstances[0].instanceTitle);
      // Staff notes accordion is displayed at the bottom of the form (under Requester information)
      RequestDetail.waitLoading('title');

      // Step 2: When Staff notes accordion is closed, count indicator is displayed showing the total number of notes
      // The accordion is open by default, so close it explicitly to show the badge
      RequestDetail.closeStaffNotesAccordion();
      RequestDetail.verifyStaffNotesCountIndicator(0);

      // Step 3: When Staff notes accordion is opened, New button and Assign/Unassign button are displayed
      RequestDetail.openStaffNotesAccordion();
      RequestDetail.verifyNewNoteButtonExists();
      RequestDetail.verifyAssignUnassignButtonExists();
      RequestDetail.verifyNoNotesMessage();

      // Step 4: When New button is clicked, the "New note" form opens with header "New staff note",
      // Note type dropdown, Details text area, Cancel and Save & close buttons
      RequestDetail.clickNewNoteButton();
      NewNote.verifyNewNoteIsDisplayed();

      // Step 5: Fill in the note form and save; form closes and user is returned to request record
      NewNote.chooseSelectTypeByTitle(noteType);
      NewNote.fill({ title: noteTitle, details: noteDetails });
      NewNote.save();
      RequestDetail.waitLoading('title');

      // Step 6: Created note is displayed in the open Staff notes accordion with Date, Title, Type columns
      RequestDetail.openStaffNotesAccordion();
      RequestDetail.verifyNoteInList(noteTitle);

      // Step 7: Notes that have been created are displayed in the open Notes accordion
      RequestDetail.clickNoteInList(noteTitle);
    },
  );
});
