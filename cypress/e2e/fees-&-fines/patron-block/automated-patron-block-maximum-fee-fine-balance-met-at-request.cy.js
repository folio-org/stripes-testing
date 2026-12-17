import moment from 'moment/moment';
import uuid from 'uuid';
import { CONDITION_AND_LIMIT_TYPES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import NewRequest from '../../../support/fragments/requests/newRequest';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import Conditions from '../../../support/fragments/settings/users/conditions';
import Limits from '../../../support/fragments/settings/users/limits';
import ManualCharges from '../../../support/fragments/settings/users/manualCharges';
import PatronGroups from '../../../support/fragments/settings/users/patronGroups';
import UsersOwners from '../../../support/fragments/settings/users/usersOwners';
import TopMenu from '../../../support/fragments/topMenu';
import NewFeeFine from '../../../support/fragments/users/newFeeFine';
import UserEdit from '../../../support/fragments/users/userEdit';
import Users from '../../../support/fragments/users/users';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const conditionName = CONDITION_AND_LIMIT_TYPES.MAX_OUTSTANDING_FEE_FINE_BALANCE;
    // The balance blocks only when the total of open fees/fines exceeds the limit
    const feeFineAmount = 100;
    const limit = feeFineAmount - 0.01;
    const blockMessage = `AT_C11014_Max_fee_fine_balance_${getRandomPostfix()}`;
    const blockModalTitle = 'Patron blocked from requesting';
    const patronGroup = { name: `AT_C11014_Group_${getRandomPostfix()}` };
    const testData = {
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
      UsersOwners.createViaApi({
        owner: `AT_C11014_Owner_${getRandomPostfix()}`,
        servicePointOwner: [
          {
            value: testData.servicePoint.id,
            label: testData.servicePoint.name,
          },
        ],
      }).then((ownerResponse) => {
        testData.owner = ownerResponse;
        ManualCharges.createViaApi({
          ...ManualCharges.defaultFeeFineType,
          feeFineType: `AT_C11014_FeeFineType_${getRandomPostfix()}`,
          ownerId: ownerResponse.id,
          defaultAmount: feeFineAmount,
        }).then((manualCharge) => {
          testData.manualCharge = manualCharge;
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
        Permissions.uiUsersView.gui,
        Permissions.usersViewRequests.gui,
        Permissions.uiRequestsAll.gui,
        Permissions.uiUsersPatronBlocks.gui,
      ]).then((userProperties) => {
        testData.staffUser = userProperties;
        UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.staffUser.userId);
      });

      cy.then(() => {
        // The fee/fine is created before the condition and the limit are set,
        // otherwise the UI/API can refuse to charge a blocked patron
        cy.getAdminSourceRecord().then((adminSourceRecord) => {
          NewFeeFine.createViaApi({
            id: uuid(),
            ownerId: testData.owner.id,
            feeFineId: testData.manualCharge.id,
            amount: feeFineAmount,
            userId: testData.patron.userId,
            feeFineType: testData.manualCharge.feeFineType,
            feeFineOwner: testData.owner.owner,
            createdAt: testData.servicePoint.id,
            dateAction: moment.utc().format(),
            source: adminSourceRecord,
          }).then((accountId) => {
            testData.feeFineId = accountId;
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
      Conditions.resetConditionViaApi(conditionName);
      if (testData.feeFineId) {
        NewFeeFine.deleteFeeFineAccountViaApi(testData.feeFineId);
      }
      if (testData.manualCharge) {
        ManualCharges.deleteViaApi(testData.manualCharge.id);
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
      if (testData.staffUser) {
        Users.deleteViaApi(testData.staffUser.userId);
      }
      if (testData.limitId) {
        Limits.deleteViaApi(testData.limitId, true);
      }
      if (patronGroup.id) {
        PatronGroups.deleteViaApi(patronGroup.id);
      }
      if (testData.owner) {
        UsersOwners.deleteViaApi(testData.owner.id);
      }
      ServicePoints.deleteViaApi(testData.servicePoint.id);
    });

    it(
      'C11014 Verify behavior when automated patron block "Maximum outstanding fee/fine balance" met for patron at request (vega)',
      { tags: ['extendedPath', 'vega', 'C11014', 'nonParallel'] },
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
