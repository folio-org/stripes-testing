import moment from 'moment/moment';
import uuid from 'uuid';
import { CONDITION_AND_LIMIT_TYPES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import Checkout from '../../../support/fragments/checkout/checkout';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import RenewalActions from '../../../support/fragments/loans/renewals';
import Location from '../../../support/fragments/settings/tenant/locations/newLocation';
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
    const blockMessage = `AT_C11008_Max_fee_fine_balance_${getRandomPostfix()}`;
    const blockModalTitle = 'Patron blocked from renewing';
    const patronGroup = { name: `AT_C11008_Group_${getRandomPostfix()}` };
    const testData = {
      // The patron needs one open loan that can be renewed
      folioInstances: InventoryInstances.generateFolioInstances({
        count: 1,
        instanceTitlePrefix: `AT_C11008_Instance_${getRandomPostfix()}`,
      }),
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
      UsersOwners.createViaApi({
        owner: `AT_C11008_Owner_${getRandomPostfix()}`,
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
          feeFineType: `AT_C11008_FeeFineType_${getRandomPostfix()}`,
          ownerId: ownerResponse.id,
          defaultAmount: feeFineAmount,
        }).then((manualCharge) => {
          testData.manualCharge = manualCharge;
        });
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
        Permissions.uiUsersViewLoans.gui,
        Permissions.loansRenew.gui,
        Permissions.uiUsersPatronBlocks.gui,
      ]).then((userProperties) => {
        testData.staffUser = userProperties;
        UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.staffUser.userId);
      });

      cy.then(() => {
        // The loan and the fee/fine are created before the condition and the limit are set,
        // otherwise the UI/API can refuse to serve a blocked patron
        Checkout.checkoutItemViaApi({
          itemBarcode: testData.folioInstances[0].barcodes[0],
          servicePointId: testData.servicePoint.id,
          userBarcode: testData.patron.barcode,
        });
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
      (testData.folioInstances || []).forEach((instance) => {
        InventoryInstances.deleteInstanceViaApi({
          instance,
          servicePoint: testData.servicePoint,
          shouldCheckIn: true,
        });
      });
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
      Location.deleteInstitutionCampusLibraryLocationViaApi(
        testData.defaultLocation.institutionId,
        testData.defaultLocation.campusId,
        testData.defaultLocation.libraryId,
        testData.defaultLocation.id,
      );
    });

    it(
      'C11008 Verify behavior when automated patron block "Maximum outstanding fee/fine balance" met for patron at renewal (vega)',
      { tags: ['extendedPath', 'vega', 'C11008', 'nonParallel'] },
      () => {
        // Step 1: Open the patron's current loans and try to renew them
        UsersSearchPane.searchByKeywords(testData.patron.username);
        UsersCard.viewCurrentLoans();
        RenewalActions.renewAllLoans();
        RenewalActions.verifyModal(blockModalTitle, blockMessage);

        // Step 2: Click "View block details" - the automated block is listed on the patron's page
        RenewalActions.viewBlockDetails();
        UsersCard.verifyPatronBlockDescription(1, blockMessage);
      },
    );
  });
});
