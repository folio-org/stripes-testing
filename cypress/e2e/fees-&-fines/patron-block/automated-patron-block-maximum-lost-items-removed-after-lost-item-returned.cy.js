import { APPLICATION_NAMES, CONDITION_AND_LIMIT_TYPES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import CheckInActions from '../../../support/fragments/check-in-actions/checkInActions';
import Checkout from '../../../support/fragments/checkout/checkout';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import Location from '../../../support/fragments/settings/tenant/locations/newLocation';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import Conditions from '../../../support/fragments/settings/users/conditions';
import Limits from '../../../support/fragments/settings/users/limits';
import PatronGroups from '../../../support/fragments/settings/users/patronGroups';
import UsersOwners from '../../../support/fragments/settings/users/usersOwners';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import UserLoans from '../../../support/fragments/users/loans/userLoans';
import NewFeeFine from '../../../support/fragments/users/newFeeFine';
import UserEdit from '../../../support/fragments/users/userEdit';
import Users from '../../../support/fragments/users/users';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const conditionName = CONDITION_AND_LIMIT_TYPES.MAX_LOST_ITEMS;
    // Lost items block only when their number exceeds the limit, so the patron has limit + 1
    // lost items; returning one of them brings the count back to the limit
    const limit = 4;
    const blockMessage = `AT_C350648_Max_lost_items_${getRandomPostfix()}`;
    const blockType = 'Automated (cannot be edited)';
    const patronGroup = { name: `AT_C350648_Group_${getRandomPostfix()}` };
    const testData = {
      folioInstances: InventoryInstances.generateFolioInstances({
        count: limit + 1,
        instanceTitlePrefix: `AT_C350648_Instance_${getRandomPostfix()}`,
      }),
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
      // Declaring an item lost needs a fee/fine owner for the item's location
      UsersOwners.createViaApi({
        owner: `AT_C350648_Owner_${getRandomPostfix()}`,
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
        Permissions.checkinAll.gui,
        Permissions.uiUsersView.gui,
        Permissions.uiUsersPatronBlocks.gui,
        // Without check out permission the patron page shows no automated blocks
        Permissions.checkoutAll.gui,
      ]).then((userProperties) => {
        testData.staffUser = userProperties;
        UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.staffUser.userId);
      });

      cy.then(() => {
        // Step 1: the patron has several lost items. All of them are declared lost through the API
        // (aged to lost cannot be waited for), before the condition and the limit are set,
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
        // Steps 2-3: the condition blocks borrowing, renewals and requests and has a clear message;
        // the limit of the patron group is one less than the number of the patron's items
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
        // Open fees/fines of the lost items must be removed before the patron
        ['open', 'closed'].forEach((status) => {
          NewFeeFine.getUserFeesFines(testData.patron.userId, status).then(({ accounts }) => {
            accounts.forEach(({ id }) => NewFeeFine.deleteFeeFineAccountViaApi(id));
          });
        });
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
      'C350648 Verify automated patron block "Maximum number of lost items" removed after lost item returned (vega)',
      { tags: ['criticalPath', 'vega', 'C350648', 'nonParallel'] },
      () => {
        // Steps 1-3: the patron, the condition and the limit are prepared in "before".
        // The patron is blocked from borrowing, renewals and requests (User Details page)
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.verifyPatronHasBlocksBanner();
        UsersCard.verifyPatronBlockType(1, blockType);
        UsersCard.verifyPatronBlockDescription(1, blockMessage);
        UsersCard.verifyPatronBlockedActions(1, 'Borrowing, Renewals, Requests');

        // Step 4: Return one of the lost items
        const itemBarcode = testData.folioInstances[0].barcodes[0];
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.CHECK_IN);
        CheckInActions.waitLoading();
        CheckInActions.checkInItemGui(itemBarcode);
        CheckInActions.confirmCheckInLostItem();
        CheckInActions.verifyLastCheckInItem(itemBarcode);

        // The block is removed after the events are processed. The UI user is replaced by the admin
        // only for the API poll and restored afterwards
        cy.getAdminToken(false);
        Users.waitForAutomatedPatronBlocksForUser(
          testData.patron.userId,
          4 * 60,
          ({ automatedPatronBlocks }) => automatedPatronBlocks.length === 0,
        );
        cy.getToken(testData.staffUser.username, testData.staffUser.password);

        // The patron is no longer blocked (User Details page)
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.USERS);
        UsersSearchPane.waitLoading();
        UsersSearchPane.resetAllFilters();
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.verifyPatronHasNoBlocksBanner();
      },
    );
  });
});
