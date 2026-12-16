import uuid from 'uuid';
import {
  APPLICATION_NAMES,
  CONDITION_AND_LIMIT_TYPES,
  FULFILMENT_PREFERENCES,
  REQUEST_LEVELS,
  REQUEST_TYPES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import CheckInActions from '../../../support/fragments/check-in-actions/checkInActions';
import AwaitingPickupForARequest from '../../../support/fragments/checkin/modals/awaitingPickupForARequest';
import Checkout from '../../../support/fragments/checkout/checkout';
import CirculationRules from '../../../support/fragments/circulation/circulation-rules';
import LoanPolicy from '../../../support/fragments/circulation/loan-policy';
import RequestPolicy from '../../../support/fragments/circulation/request-policy';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import Requests from '../../../support/fragments/requests/requests';
import Location from '../../../support/fragments/settings/tenant/locations/newLocation';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import Conditions from '../../../support/fragments/settings/users/conditions';
import Limits from '../../../support/fragments/settings/users/limits';
import PatronGroups from '../../../support/fragments/settings/users/patronGroups';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import UserLoans from '../../../support/fragments/users/loans/userLoans';
import UserEdit from '../../../support/fragments/users/userEdit';
import Users from '../../../support/fragments/users/users';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const conditionName = CONDITION_AND_LIMIT_TYPES.MAX_NUMBER_OF_DAYS;
    // The recalled loan is overdue by 2 days (one day back, rounded up), so limit 1 is exceeded.
    // The block fires on any single loan over the limit, so the patron has exactly ONE such loan:
    // returning it is what removes the block
    const limit = 1;
    const blockMessage = `AT_C350652_Recall_overdue_days_${getRandomPostfix()}`;
    const blockType = 'Automated (cannot be edited)';
    const patronGroup = { name: `AT_C350652_Group_${getRandomPostfix()}` };
    const loanPolicyBody = {
      id: uuid(),
      name: `AT_C350652_LoanPolicy_${getRandomPostfix()}`,
      loanable: true,
      loansPolicy: {
        closedLibraryDueDateManagementId: 'CURRENT_DUE_DATE_TIME',
        period: {
          duration: 1,
          intervalId: 'Minutes',
        },
        profileId: 'Rolling',
      },
      renewable: true,
      renewalsPolicy: {
        unlimited: true,
        renewFromId: 'CURRENT_DUE_DATE',
      },
    };
    const requestPolicyBody = {
      id: uuid(),
      name: `AT_C350652_RequestPolicy_${getRandomPostfix()}`,
      requestTypes: [REQUEST_TYPES.RECALL],
    };
    const testData = {
      requestIds: [],
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
      testData.defaultLocation = Location.getDefaultLocation(testData.servicePoint.id);
      Location.createViaApi(testData.defaultLocation).then((location) => {
        testData.location = location;
      });
      // The loan type is tied to a circulation rule that allows recalls
      cy.createLoanType({ name: `AT_C350652_LoanType_${getRandomPostfix()}` }).then((loanType) => {
        testData.loanTypeId = loanType.id;
      });
      // The material type of the items is shown in the "Awaiting pickup for a request" modal
      cy.getDefaultMaterialType().then((materialType) => {
        testData.materialType = materialType.name[0].toUpperCase() + materialType.name.slice(1);
      });

      cy.then(() => {
        testData.folioInstances = InventoryInstances.generateFolioInstances({
          count: 1,
          instanceTitlePrefix: `AT_C350652_Instance_${getRandomPostfix()}`,
          itemsProperties: { permanentLoanType: { id: testData.loanTypeId } },
        });
        InventoryInstances.createFolioInstancesViaApi({
          folioInstances: testData.folioInstances,
          location: testData.location,
        });
        LoanPolicy.createViaApi(loanPolicyBody);
        RequestPolicy.createViaApi(requestPolicyBody);
        CirculationRules.addRuleViaApi(
          { t: testData.loanTypeId },
          { l: loanPolicyBody.id, r: requestPolicyBody.id },
        ).then((newRule) => {
          testData.addedRule = newRule;
        });
      });

      PatronGroups.createViaApi(patronGroup.name).then((patronGroupId) => {
        patronGroup.id = patronGroupId;

        cy.createTempUser([], patronGroup.name).then((patronProperties) => {
          testData.patron = patronProperties;
          UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.patron.userId);
        });
      });

      // The user who places the recall request
      cy.createTempUser([]).then((userProperties) => {
        testData.recallUser = userProperties;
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
        // Step 1: the patron has a recalled item that is overdue.
        // The loan and the recall are created and made overdue before the condition and the limit,
        // otherwise the API can refuse the checkout and the request
        testData.folioInstances.forEach((instance) => {
          Checkout.checkoutItemViaApi({
            itemBarcode: instance.barcodes[0],
            servicePointId: testData.servicePoint.id,
            userBarcode: testData.patron.barcode,
          });
          Requests.createNewRequestViaApi({
            fulfillmentPreference: FULFILMENT_PREFERENCES.HOLD_SHELF,
            holdingsRecordId: instance.holdings[0].id,
            instanceId: instance.instanceId,
            item: { barcode: instance.barcodes[0] },
            itemId: instance.items[0].id,
            pickupServicePointId: testData.servicePoint.id,
            requestDate: new Date(),
            requestExpirationDate: new Date(new Date().getTime() + 86400000),
            requestLevel: REQUEST_LEVELS.ITEM,
            requestType: REQUEST_TYPES.RECALL,
            requesterId: testData.recallUser.userId,
          }).then((request) => {
            testData.requestIds.push(request.body.id);
          });
        });
        // The recall changes the due date, so it is moved back only after the recall exists
        UserLoans.changeDueDateForAllOpenPatronLoans(testData.patron.userId, -1);
        // Steps 2-3: the condition blocks borrowing, renewals and requests and has a clear message;
        // the limit of the patron group is one day less than the days the item is overdue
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
      (testData.requestIds || []).forEach((requestId) => {
        Requests.deleteRequestViaApi(requestId);
      });
      (testData.folioInstances || []).forEach((instance) => {
        InventoryInstances.deleteInstanceViaApi({
          instance,
          servicePoint: testData.servicePoint,
          shouldCheckIn: true,
        });
      });
      Conditions.resetConditionViaApi(conditionName);
      if (testData.addedRule) {
        CirculationRules.deleteRuleViaApi(testData.addedRule);
      }
      cy.deleteLoanPolicy(loanPolicyBody.id);
      RequestPolicy.deleteViaApi(requestPolicyBody.id);
      if (testData.loanTypeId) {
        cy.deleteLoanType(testData.loanTypeId);
      }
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
      if (testData.recallUser) {
        Users.deleteViaApi(testData.recallUser.userId);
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
      ServicePoints.deleteViaApi(testData.servicePoint.id);
      Location.deleteInstitutionCampusLibraryLocationViaApi(
        testData.defaultLocation.institutionId,
        testData.defaultLocation.campusId,
        testData.defaultLocation.libraryId,
        testData.defaultLocation.id,
      );
    });

    it(
      'C350652 Verify automated patron block "Recall overdue by maximum number of days" removed after overdue recalled item returned (vega)',
      { tags: ['criticalPath', 'vega', 'C350652', 'nonParallel'] },
      () => {
        // Steps 1-3: the patron, the condition and the limit are prepared in "before".
        // The patron is blocked from borrowing, renewals and requests (User Details page)
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.verifyPatronHasBlocksBanner();
        UsersCard.verifyPatronBlockType(1, blockType);
        UsersCard.verifyPatronBlockDescription(1, blockMessage);
        UsersCard.verifyPatronBlockedActions(1, 'Borrowing, Renewals, Requests');

        // Step 4: Return the overdue recalled item
        const itemBarcode = testData.folioInstances[0].barcodes[0];
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.CHECK_IN);
        CheckInActions.waitLoading();
        CheckInActions.checkInItemGui(itemBarcode);
        // The recalled item goes to the hold shelf of the requester's pickup service point
        AwaitingPickupForARequest.verifyModalTitle();
        AwaitingPickupForARequest.unselectCheckboxPrintSlip();
        AwaitingPickupForARequest.checkModalMessage({
          title: testData.folioInstances[0].instanceTitle,
          materialType: testData.materialType,
          barcode: itemBarcode,
          servicePoint: testData.servicePoint.name,
        });
        AwaitingPickupForARequest.closeModal();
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
