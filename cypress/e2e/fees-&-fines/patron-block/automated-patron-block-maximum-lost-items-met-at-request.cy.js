import { CONDITION_AND_LIMIT_TYPES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import Checkout from '../../../support/fragments/checkout/checkout';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import NewRequest from '../../../support/fragments/requests/newRequest';
import Location from '../../../support/fragments/settings/tenant/locations/newLocation';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import Conditions from '../../../support/fragments/settings/users/conditions';
import Limits from '../../../support/fragments/settings/users/limits';
import PatronGroups from '../../../support/fragments/settings/users/patronGroups';
import UsersOwners from '../../../support/fragments/settings/users/usersOwners';
import TopMenu from '../../../support/fragments/topMenu';
import UserLoans from '../../../support/fragments/users/loans/userLoans';
import UserEdit from '../../../support/fragments/users/userEdit';
import Users from '../../../support/fragments/users/users';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const conditionName = CONDITION_AND_LIMIT_TYPES.MAX_LOST_ITEMS;
    const limit = 2;
    const blockMessage = `AT_C11011_Max_lost_items_${getRandomPostfix()}`;
    const blockModalTitle = 'Patron blocked from requesting';
    const patronGroup = { name: `AT_C11011_Group_${getRandomPostfix()}` };
    const testData = {
      // Requests are blocked only when the number of lost items exceeds the limit,
      // so the patron has limit + 1 lost items
      folioInstances: InventoryInstances.generateFolioInstances({
        count: limit + 1,
        instanceTitlePrefix: `AT_C11011_Instance_${getRandomPostfix()}`,
      }),
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
      // Declaring an item lost needs a fee/fine owner for the item's location
      UsersOwners.createViaApi({
        owner: `AT_C11011_Owner_${getRandomPostfix()}`,
        servicePointOwner: [
          {
            value: testData.servicePoint.id,
            label: testData.servicePoint.name,
          },
        ],
      }).then((ownerResponse) => {
        testData.ownerId = ownerResponse.id;
      });
      testData.defaultLocation = Location.getDefaultLocation(testData.servicePoint.id);
      Location.createViaApi(testData.defaultLocation).then((location) => {
        InventoryInstances.createFolioInstancesViaApi({
          folioInstances: testData.folioInstances,
          location,
        });
      });

      PatronGroups.createViaApi(patronGroup.name).then((patronGroupId) => {
        patronGroup.id = patronGroupId;

        cy.createTempUser([], patronGroup.name).then((patronProperties) => {
          testData.patron = patronProperties;
          UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.patron.userId);
        });
      });

      cy.createTempUser([
        Permissions.checkoutAll.gui,
        Permissions.uiUsersView.gui,
        Permissions.usersViewRequests.gui,
        Permissions.uiRequestsAll.gui,
        Permissions.uiUsersPatronBlocks.gui,
      ]).then((userProperties) => {
        testData.staffUser = userProperties;
        UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.staffUser.userId);
      });

      cy.then(() => {
        // Items are checked out and declared lost before the condition and the limit are set,
        // otherwise the API can refuse the checkouts for a blocked patron
        testData.folioInstances.forEach((instance) => {
          Checkout.checkoutItemViaApi({
            itemBarcode: instance.barcodes[0],
            servicePointId: testData.servicePoint.id,
            userBarcode: testData.patron.barcode,
          }).then((loan) => {
            UserLoans.declareLoanLostViaApi({ servicePointId: testData.servicePoint.id }, loan.id);
          });
        });
        Conditions.getConditionsViaApi().then((conditions) => {
          const condition = conditions.find(({ name }) => name === conditionName);
          Conditions.updateViaApi({
            ...condition,
            blockBorrowing: true,
            blockRenewals: true,
            blockRequests: true,
            message: blockMessage,
          });
          Limits.createViaApi(patronGroup.id, condition.id, limit).then((limitId) => {
            testData.limitId = limitId;
          });
        });
        Users.waitForAutomatedPatronBlocksForUser(testData.patron.userId, 4 * 60);
        cy.login(testData.staffUser.username, testData.staffUser.password, {
          path: TopMenu.usersPath,
          waiter: UsersSearchPane.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      (testData.folioInstances || []).forEach((instance) => {
        InventoryInstances.deleteInstanceViaApi({
          instance,
          servicePoint: testData.servicePoint,
          shouldCheckIn: true,
        });
      });
      Conditions.resetConditionViaApi(conditionName);
      if (testData.patron) {
        UserEdit.changeServicePointPreferenceViaApi(testData.patron.userId, [
          testData.servicePoint.id,
        ]);
      }
      if (testData.staffUser) {
        UserEdit.changeServicePointPreferenceViaApi(testData.staffUser.userId, [
          testData.servicePoint.id,
        ]);
      }
      if (testData.patron) {
        Users.deleteViaApi(testData.patron.userId);
      }
      if (testData.staffUser) {
        Users.deleteViaApi(testData.staffUser.userId);
      }
      if (testData.limitId) {
        Limits.deleteViaApi(testData.limitId, true);
      }
      if (patronGroup.id) {
        PatronGroups.deleteViaApi(patronGroup.id);
      }
      if (testData.ownerId) {
        UsersOwners.deleteViaApi(testData.ownerId);
      }
      ServicePoints.deleteViaApi(testData.servicePoint.id);
      Location.deleteInstitutionCampusLibraryLocationViaApi(
        testData.defaultLocation.institutionId,
        testData.defaultLocation.campusId,
        testData.defaultLocation.libraryId,
        testData.defaultLocation.id,
      );
    });

    it(
      'C11011 Verify behavior when automated patron block "Maximum number of lost items" met for patron at request (vega)',
      { tags: ['extendedPath', 'vega', 'C11011', 'nonParallel'] },
      () => {
        // Step 1: Open the patron's page and start creating a new request for the patron
        UsersSearchPane.searchByKeywords(testData.patron.username);
        UsersCard.expandRequestSection();
        UsersCard.createNewRequest();
        NewRequest.verifyModal(blockModalTitle, blockMessage);

        // Step 2: Click "View block details" - the automated block is listed on the patron's page
        NewRequest.viewBlockDetails();
        UsersCard.verifyPatronBlockDescription(1, blockMessage);
      },
    );
  });
});
