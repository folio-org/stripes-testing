import { CONDITION_AND_LIMIT_TYPES } from '../../constants';
import getRandomPostfix from '../../utils/stringTools';
import Checkout from '../checkout/checkout';
import InventoryInstances from '../inventory/inventoryInstances';
import Location from '../settings/tenant/locations/newLocation';
import ServicePoints from '../settings/tenant/servicePoints/servicePoints';
import Conditions from '../settings/users/conditions';
import Limits from '../settings/users/limits';
import PatronGroups from '../settings/users/patronGroups';
import UsersOwners from '../settings/users/usersOwners';
import UserLoans from './loans/userLoans';
import UserEdit from './userEdit';
import Users from './users';

const lostItemsCondition = CONDITION_AND_LIMIT_TYPES.MAX_LOST_ITEMS;
const chargedOutCondition = CONDITION_AND_LIMIT_TYPES.MAX_ITEMS_CHARGED_OUT;
// Lost items block only when their number exceeds the limit
const lostItemsLimit = 2;
const lostItemsCount = lostItemsLimit + 1;
// Open loans block renewals and requests only when their number exceeds the limit
const chargedOutLimit = 1;
const openLoansCount = chargedOutLimit + 1;

// By default the block applies to borrowing, renewals and requests
const addManualPatronBlockViaApi = (
  description,
  user,
  { borrowing = true, renewals = true, requests = true } = {},
) =>
  cy.createBlockApi({
    desc: description,
    borrowing,
    renewals,
    requests,
    type: 'Manual',
    userId: user.userId,
  });

export default {
  addManualPatronBlockViaApi,

  // The patron of the prepared data has two automated blocks (lost items and items charged out)
  // and three manual blocks. testId is the C-id of the test, it is used in the names of the data
  getTestData(testId) {
    return {
      testId,
      automatedMessages: {
        lostItems: `AT_${testId}_Max_lost_items_${getRandomPostfix()}`,
        chargedOut: `AT_${testId}_Max_items_charged_out_${getRandomPostfix()}`,
      },
      // Created in this order, so the last one is the newest
      manualMessages: [
        `AT_${testId}_Manual_block_first_${getRandomPostfix()}`,
        `AT_${testId}_Manual_block_second_${getRandomPostfix()}`,
        `AT_${testId}_Manual_block_third_${getRandomPostfix()}`,
      ],
      patronGroup: { name: `AT_${testId}_Group_${getRandomPostfix()}` },
      folioInstances: InventoryInstances.generateFolioInstances({
        count: lostItemsCount + openLoansCount,
        instanceTitlePrefix: `AT_${testId}_Instance_${getRandomPostfix()}`,
      }),
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
      manualBlockIds: [],
    };
  },

  // Fills testData.patron (the blocked patron) and testData.staffUser (has staffPermissions).
  // Call cy.getAdminToken() before it. The staff user must be logged in afterwards, inside cy.then
  createViaApi(testData, { staffPermissions }) {
    ServicePoints.createViaApi(testData.servicePoint);
    // Declaring an item lost needs a fee/fine owner for the item's location
    UsersOwners.createViaApi({
      owner: `AT_${testData.testId}_Owner_${getRandomPostfix()}`,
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

    PatronGroups.createViaApi(testData.patronGroup.name).then((patronGroupId) => {
      testData.patronGroup.id = patronGroupId;

      cy.createTempUser([], testData.patronGroup.name).then((patronProperties) => {
        testData.patron = patronProperties;
        UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.patron.userId);
      });
    });

    cy.createTempUser(staffPermissions).then((userProperties) => {
      testData.staffUser = userProperties;
      UserEdit.addServicePointViaApi(testData.servicePoint.id, testData.staffUser.userId);
    });

    cy.then(() => {
      // All loans and lost items are made before the conditions, the limits and the manual blocks
      // are set, otherwise the API can refuse the checkouts for a blocked patron
      testData.folioInstances.forEach((instance, index) => {
        Checkout.checkoutItemViaApi({
          itemBarcode: instance.barcodes[0],
          servicePointId: testData.servicePoint.id,
          userBarcode: testData.patron.barcode,
        }).then((loan) => {
          if (index < lostItemsCount) {
            UserLoans.declareLoanLostViaApi({ servicePointId: testData.servicePoint.id }, loan.id);
          }
        });
      });
      Conditions.getConditionsViaApi().then((conditions) => {
        [
          {
            name: lostItemsCondition,
            message: testData.automatedMessages.lostItems,
            limit: lostItemsLimit,
          },
          {
            name: chargedOutCondition,
            message: testData.automatedMessages.chargedOut,
            limit: chargedOutLimit,
          },
        ].forEach(({ name, message, limit }) => {
          const condition = conditions.find((item) => item.name === name);
          Conditions.updateViaApi({
            ...condition,
            blockBorrowing: true,
            blockRenewals: true,
            blockRequests: true,
            message,
          });
          Limits.createViaApi(testData.patronGroup.id, condition.id, limit).then((limitId) => {
            testData.limitIds = [...(testData.limitIds || []), limitId];
          });
        });
      });
      Users.waitForAutomatedPatronBlocksForUser(
        testData.patron.userId,
        4 * 60,
        ({ automatedPatronBlocks }) =>
          Object.values(testData.automatedMessages).every((message) =>
            automatedPatronBlocks.some((block) => block.message === message),
          ),
      );
      testData.manualMessages.forEach((message, index) => {
        if (index > 0) {
          // The blocks are sorted by creation time, so the next one must be created later
          cy.wait(2000);
        }
        addManualPatronBlockViaApi(message, testData.patron).then((block) => {
          testData.manualBlockIds.push(block.id);
        });
      });
    });
  },

  // Call cy.getAdminToken() before it. Safe to use when createViaApi stopped halfway
  deleteViaApi(testData) {
    testData.manualBlockIds.forEach((blockId) => cy.deleteBlockApi(blockId));
    (testData.folioInstances || []).forEach((instance) => {
      InventoryInstances.deleteInstanceViaApi({
        instance,
        servicePoint: testData.servicePoint,
        shouldCheckIn: true,
      });
    });
    Conditions.resetConditionViaApi(lostItemsCondition);
    Conditions.resetConditionViaApi(chargedOutCondition);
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
    (testData.limitIds || []).forEach((limitId) => Limits.deleteViaApi(limitId, true));
    if (testData.patronGroup.id) {
      PatronGroups.deleteViaApi(testData.patronGroup.id);
    }
    if (testData.ownerId) {
      UsersOwners.deleteViaApi(testData.ownerId);
    }
    ServicePoints.deleteViaApi(testData.servicePoint.id);
    if (testData.defaultLocation) {
      Location.deleteInstitutionCampusLibraryLocationViaApi(
        testData.defaultLocation.institutionId,
        testData.defaultLocation.campusId,
        testData.defaultLocation.libraryId,
        testData.defaultLocation.id,
      );
    }
  },
};
