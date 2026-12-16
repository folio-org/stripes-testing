import uuid from 'uuid';
import {
  APPLICATION_NAMES,
  CONDITION_AND_LIMIT_TYPES,
  FULFILMENT_PREFERENCES,
  REQUEST_LEVELS,
  REQUEST_TYPES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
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
    const limit = 1;
    const blockMessage = `AT_C11128_Recall_overdue_days_${getRandomPostfix()}`;
    const blockType = 'Automated (cannot be edited)';
    const patronGroup = { name: `AT_C11128_Group_${getRandomPostfix()}` };
    const loanPolicyBody = {
      id: uuid(),
      name: `AT_C11128_LoanPolicy_${getRandomPostfix()}`,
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
      name: `AT_C11128_RequestPolicy_${getRandomPostfix()}`,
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
      cy.createLoanType({ name: `AT_C11128_LoanType_${getRandomPostfix()}` }).then((loanType) => {
        testData.loanTypeId = loanType.id;
      });

      cy.then(() => {
        // Borrowing is blocked when a recalled loan is overdue by more days than the limit. A due date
        // one day back gives 2 overdue days (rounded up), so one recalled loan exceeds limit 1
        testData.folioInstances = InventoryInstances.generateFolioInstances({
          count: 1,
          instanceTitlePrefix: `AT_C11128_Instance_${getRandomPostfix()}`,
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

      // The user who places the recall requests
      cy.createTempUser([]).then((userProperties) => {
        testData.recallUser = userProperties;
      });

      cy.createTempUser([
        Permissions.checkoutAll.gui,
        Permissions.uiUsersView.gui,
        Permissions.uiUsersPatronBlocks.gui,
      ]).then((userProperties) => {
        testData.staffUser = userProperties;
        UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.staffUser.userId);
      });

      cy.then(() => {
        // Loans and recalls are created and made overdue before the condition and the limit,
        // otherwise the API can refuse the checkouts and requests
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
        // The recall changes the due date, so it is moved back only after the recalls exist
        UserLoans.changeDueDateForAllOpenPatronLoans(testData.patron.userId, -1);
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
      'C11128 Verify claimed returned items excluded from automated patron block "Recall overdue by maximum number of days" (vega)',
      { tags: ['extendedPath', 'vega', 'C11128', 'nonParallel'] },
      () => {
        // Step 1: Open the User Information page of the patron whose loans reach the block
        // (the loans are created in "before"); the automated block is shown
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.verifyPatronHasBlocksBanner();
        UsersCard.verifyPatronBlockType(1, blockType);
        UsersCard.verifyPatronBlockDescription(1, blockMessage);

        // Step 2: Claim one of the patron's loans returned
        // The UI user is replaced by the admin only for the API calls and restored afterwards
        cy.getAdminToken(false);
        UserLoans.getUserLoansIdViaApi(testData.patron.userId).then(({ loans }) => {
          UserLoans.claimItemReturnedViaApi({}, loans[0].id);
        });
        // The claimed returned loan is not counted, so the patron falls below the block
        Users.waitForAutomatedPatronBlocksForUser(
          testData.patron.userId,
          4 * 60,
          ({ automatedPatronBlocks }) => automatedPatronBlocks.length === 0,
        );
        cy.getToken(testData.staffUser.username, testData.staffUser.password);

        // Step 3: Open the User Information page again - the patron has no automated block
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
