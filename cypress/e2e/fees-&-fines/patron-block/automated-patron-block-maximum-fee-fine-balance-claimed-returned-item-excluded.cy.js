import moment from 'moment/moment';
import uuid from 'uuid';
import { APPLICATION_NAMES, CONDITION_AND_LIMIT_TYPES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import Checkout from '../../../support/fragments/checkout/checkout';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import Location from '../../../support/fragments/settings/tenant/locations/newLocation';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import Conditions from '../../../support/fragments/settings/users/conditions';
import Limits from '../../../support/fragments/settings/users/limits';
import ManualCharges from '../../../support/fragments/settings/users/manualCharges';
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
    const conditionName = CONDITION_AND_LIMIT_TYPES.MAX_OUTSTANDING_FEE_FINE_BALANCE;
    // Two fees/fines of the same amount: together they exceed the limit, one of them alone does not
    const feeFineAmount = 60;
    const limit = 100;
    const blockMessage = `AT_C11126_Max_fee_fine_balance_${getRandomPostfix()}`;
    const blockType = 'Automated (cannot be edited)';
    const patronGroup = { name: `AT_C11126_Group_${getRandomPostfix()}` };
    const testData = {
      folioInstances: InventoryInstances.generateFolioInstances({
        count: 2,
        instanceTitlePrefix: `AT_C11126_Instance_${getRandomPostfix()}`,
      }),
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
      loans: [],
      feeFineIds: [],
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
      UsersOwners.createViaApi({
        owner: `AT_C11126_Owner_${getRandomPostfix()}`,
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
          feeFineType: `AT_C11126_FeeFineType_${getRandomPostfix()}`,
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
        Permissions.uiUsersPatronBlocks.gui,
      ]).then((userProperties) => {
        testData.staffUser = userProperties;
        UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.staffUser.userId);
      });

      cy.then(() => {
        // Loans and fees/fines are created before the condition and the limit are set,
        // otherwise the API can refuse to charge a blocked patron.
        // Each fee/fine is tied to its own loan, so one of them can be excluded by claiming the loan
        cy.getAdminSourceRecord().then((adminSourceRecord) => {
          testData.folioInstances.forEach((instance) => {
            Checkout.checkoutItemViaApi({
              itemBarcode: instance.barcodes[0],
              servicePointId: testData.servicePoint.id,
              userBarcode: testData.patron.barcode,
            }).then((loan) => {
              testData.loans.push(loan);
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
                itemId: instance.items[0].id,
                barcode: instance.barcodes[0],
                title: instance.instanceTitle,
                loanId: loan.id,
              }).then((accountId) => {
                testData.feeFineIds.push(accountId);
              });
            });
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
      (testData.feeFineIds || []).forEach((feeFineId) => {
        NewFeeFine.deleteFeeFineAccountViaApi(feeFineId);
      });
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
      'C11126 Verify claimed returned items excluded from automated patron block "Maximum outstanding fee/fine balance" (vega)',
      { tags: ['extendedPath', 'vega', 'C11126', 'nonParallel'] },
      () => {
        // Step 1: Open the User Information page of the patron whose open fees/fines exceed the limit
        // (the loans and fees/fines are created in "before"); the automated block is shown
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.verifyPatronHasBlocksBanner();
        UsersCard.verifyPatronBlockType(1, blockType);
        UsersCard.verifyPatronBlockDescription(1, blockMessage);

        // Step 2: Claim returned the loan that one of the fees/fines belongs to
        // The UI user is replaced by the admin only for the API calls and restored afterwards
        cy.getAdminToken(false);
        UserLoans.claimItemReturnedViaApi({}, testData.loans[1].id);
        // The fee/fine of a claimed returned loan is not counted, so the balance falls below the limit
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
