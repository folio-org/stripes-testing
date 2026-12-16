import uuid from 'uuid';
import { APPLICATION_NAMES, CONDITION_AND_LIMIT_TYPES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import Checkout from '../../../support/fragments/checkout/checkout';
import CirculationRules from '../../../support/fragments/circulation/circulation-rules';
import LoanPolicy from '../../../support/fragments/circulation/loan-policy';
import LostItemFeePolicy, {
  defaultLostItemFeePolicy,
} from '../../../support/fragments/circulation/lost-item-fee-policy';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import Renewals from '../../../support/fragments/loans/renewals';
import Location from '../../../support/fragments/settings/tenant/locations/newLocation';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import Conditions from '../../../support/fragments/settings/users/conditions';
import Limits from '../../../support/fragments/settings/users/limits';
import PatronGroups from '../../../support/fragments/settings/users/patronGroups';
import UsersOwners from '../../../support/fragments/settings/users/usersOwners';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import OverrideAndRenewModal from '../../../support/fragments/users/loans/overrideAndRenewModal';
import RenewConfirmationModal from '../../../support/fragments/users/loans/renewConfirmationModal';
import UserLoans from '../../../support/fragments/users/loans/userLoans';
import NewFeeFine from '../../../support/fragments/users/newFeeFine';
import LoanDetails from '../../../support/fragments/users/userDefaultObjects/loanDetails';
import UserEdit from '../../../support/fragments/users/userEdit';
import Users from '../../../support/fragments/users/users';
import UsersCard from '../../../support/fragments/users/usersCard';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const conditionName = CONDITION_AND_LIMIT_TYPES.MAX_OUTSTANDING_FEE_FINE_BALANCE;
    const lostItemsCount = 5;
    const lostItemFee = 100;
    const lostItemProcessingFee = 25;
    // Every lost item is billed 125.00, so the balance is 625.00. The balance blocks only when it
    // exceeds the limit: 625.00 > 624.99. Renewing one item cancels its lost item fee (100.00)
    const limit = lostItemsCount * (lostItemFee + lostItemProcessingFee) - 0.01;
    const lostItemFeeType = 'Lost item fee';
    const blockMessage = `AT_C350655_Max_fee_fine_balance_${getRandomPostfix()}`;
    const blockType = 'Automated (cannot be edited)';
    const overrideComment = `AT_C350655_Override_${getRandomPostfix()}`;
    const patronGroup = { name: `AT_C350655_Group_${getRandomPostfix()}` };
    const loanPolicyBody = {
      id: uuid(),
      name: `AT_C350655_LoanPolicy_${getRandomPostfix()}`,
      loanable: true,
      loansPolicy: {
        closedLibraryDueDateManagementId: 'CURRENT_DUE_DATE_TIME',
        period: {
          duration: 2,
          intervalId: 'Weeks',
        },
        profileId: 'Rolling',
      },
      renewable: true,
      renewalsPolicy: {
        unlimited: true,
        renewFromId: 'SYSTEM_DATE',
      },
    };
    const lostItemFeePolicyBody = {
      ...defaultLostItemFeePolicy,
      id: uuid(),
      name: `AT_C350655_LostItemFeePolicy_${getRandomPostfix()}`,
      chargeAmountItem: {
        chargeType: 'anotherCost',
        amount: lostItemFee.toFixed(2),
      },
      lostItemProcessingFee: lostItemProcessingFee.toFixed(2),
      // The lost item fee and the processing fee are charged when the patron declares the item lost
      chargeAmountItemPatron: true,
      chargeAmountItemSystem: true,
      lostItemChargeFeeFine: {
        duration: 6,
        intervalId: 'Weeks',
      },
      feesFinesShallRefunded: {
        duration: 6,
        intervalId: 'Months',
      },
    };
    const testData = {
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
      // Declaring an item lost needs a fee/fine owner for the item's location
      UsersOwners.createViaApi({
        owner: `AT_C350655_Owner_${getRandomPostfix()}`,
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
        testData.location = location;
      });
      // The loan type is tied to a circulation rule with a renewable loan policy and the lost item
      // fee policy
      cy.createLoanType({ name: `AT_C350655_LoanType_${getRandomPostfix()}` }).then((loanType) => {
        testData.loanTypeId = loanType.id;
      });

      cy.then(() => {
        testData.folioInstances = InventoryInstances.generateFolioInstances({
          count: lostItemsCount,
          instanceTitlePrefix: `AT_C350655_Instance_${getRandomPostfix()}`,
          itemsProperties: { permanentLoanType: { id: testData.loanTypeId } },
        });
        InventoryInstances.createFolioInstancesViaApi({
          folioInstances: testData.folioInstances,
          location: testData.location,
        });
        LoanPolicy.createViaApi(loanPolicyBody);
        LostItemFeePolicy.createViaApi(lostItemFeePolicyBody);
        CirculationRules.addRuleViaApi(
          { t: testData.loanTypeId },
          { l: loanPolicyBody.id, i: lostItemFeePolicyBody.id },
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

      cy.createTempUser([
        Permissions.loansAll.gui,
        Permissions.loansRenewOverride.gui,
        Permissions.overridePatronBlock.gui,
        Permissions.uiUsersView.gui,
        Permissions.uiUsersPatronBlocks.gui,
        // Without check out permission the patron page shows no automated blocks
        Permissions.checkoutAll.gui,
      ]).then((userProperties) => {
        testData.staffUser = userProperties;
        UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.staffUser.userId);
      });

      cy.then(() => {
        // Step 1: the patron has several lost items billed a lost item fee. All of them are declared
        // lost through the API (aged to lost cannot be waited for), before the condition and the
        // limit are set, otherwise the API can refuse the checkouts for a blocked patron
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
        // the limit of the patron group is one cent less than the balance of the patron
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
      if (testData.addedRule) {
        CirculationRules.deleteRuleViaApi(testData.addedRule);
      }
      if (testData.patron) {
        // Open fees/fines must be removed before the patron and the owner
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
      cy.deleteLoanPolicy(loanPolicyBody.id);
      LostItemFeePolicy.deleteViaApi(lostItemFeePolicyBody.id);
      if (testData.loanTypeId) {
        cy.deleteLoanType(testData.loanTypeId);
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
      'C350655 Verify automated patron block "Maximum outstanding fee/fine balance" removed after lost item renewed (vega)',
      { tags: ['criticalPath', 'vega', 'C350655', 'nonParallel'] },
      () => {
        // Steps 1-3: the patron, the condition and the limit are prepared in "before".
        // The patron is blocked from borrowing, renewals and requests (User Details page)
        UsersSearchPane.searchByKeywords(testData.patron.barcode);
        UsersCard.waitLoading();
        UsersCard.verifyPatronHasBlocksBanner();
        UsersCard.verifyPatronBlockType(1, blockType);
        UsersCard.verifyPatronBlockDescription(1, blockMessage);
        UsersCard.verifyPatronBlockedActions(1, 'Borrowing, Renewals, Requests');

        // Step 4: Renew one of the lost items billed a lost item fee
        // (the renewal of a blocked patron is overridden)
        const itemBarcode = testData.folioInstances[0].barcodes[0];
        UsersCard.viewCurrentLoans();
        UserLoans.openLoanDetails(itemBarcode);
        UserLoans.renewItem(itemBarcode, true);
        Renewals.renewBlockedPatron(overrideComment);
        RenewConfirmationModal.waitLoading();
        RenewConfirmationModal.confirmRenewOverrideItem();
        OverrideAndRenewModal.confirmOverrideItem();
        // The renewal went through, otherwise the block would not be removed
        OverrideAndRenewModal.verifyModalIsClosed();
        LoanDetails.checkAction(0, 'Renewed through override');

        // The block is removed after the events are processed. The UI user is replaced by the admin
        // only for the API poll and restored afterwards
        cy.getAdminToken(false);
        Users.waitForAutomatedPatronBlocksForUser(
          testData.patron.userId,
          4 * 60,
          ({ automatedPatronBlocks }) => automatedPatronBlocks.length === 0,
        );
        // The lost item fee of the renewed item is cancelled, so it is no longer an open fee/fine
        NewFeeFine.getUserFeesFines(testData.patron.userId).then(({ accounts }) => {
          const openLostItemFees = accounts.filter(
            (account) => account.feeFineType === lostItemFeeType && account.barcode === itemBarcode,
          );
          expect(openLostItemFees).to.have.length(0);
        });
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
