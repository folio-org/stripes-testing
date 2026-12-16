import { CONDITION_AND_LIMIT_TYPES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import Checkout from '../../../support/fragments/checkout/checkout';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import NewRequest from '../../../support/fragments/requests/newRequest';
import Modals from '../../../support/fragments/modals';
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

function addManualPatronBlock(description, user) {
  return cy.createBlockApi({
    desc: description,
    borrowing: true,
    renewals: true,
    requests: true,
    type: 'Manual',
    userId: user.userId,
  });
}

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const lostItemsCondition = CONDITION_AND_LIMIT_TYPES.MAX_LOST_ITEMS;
    const chargedOutCondition = CONDITION_AND_LIMIT_TYPES.MAX_ITEMS_CHARGED_OUT;
    // Lost items block only when their number exceeds the limit
    const lostItemsLimit = 2;
    const lostItemsCount = lostItemsLimit + 1;
    // Open loans block renewals and requests only when their number exceeds the limit
    const chargedOutLimit = 1;
    const openLoansCount = chargedOutLimit + 1;
    const automatedMessages = {
      lostItems: `AT_C11024_Max_lost_items_${getRandomPostfix()}`,
      chargedOut: `AT_C11024_Max_items_charged_out_${getRandomPostfix()}`,
    };
    // Created in this order, so the last one is the newest
    const manualMessages = [
      `AT_C11024_Manual_block_first_${getRandomPostfix()}`,
      `AT_C11024_Manual_block_second_${getRandomPostfix()}`,
      `AT_C11024_Manual_block_third_${getRandomPostfix()}`,
    ];
    const blockModalTitle = 'Patron blocked from requesting';
    const patronGroup = { name: `AT_C11024_Group_${getRandomPostfix()}` };
    const testData = {
      folioInstances: InventoryInstances.generateFolioInstances({
        count: lostItemsCount + openLoansCount,
        instanceTitlePrefix: `AT_C11024_Instance_${getRandomPostfix()}`,
      }),
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
      manualBlockIds: [],
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
      // Declaring an item lost needs a fee/fine owner for the item's location
      UsersOwners.createViaApi({
        owner: `AT_C11024_Owner_${getRandomPostfix()}`,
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
        // All loans and lost items are made before the conditions, the limits and the manual blocks
        // are set, otherwise the API can refuse the checkouts for a blocked patron
        testData.folioInstances.forEach((instance, index) => {
          Checkout.checkoutItemViaApi({
            itemBarcode: instance.barcodes[0],
            servicePointId: testData.servicePoint.id,
            userBarcode: testData.patron.barcode,
          }).then((loan) => {
            if (index < lostItemsCount) {
              UserLoans.declareLoanLostViaApi(
                { servicePointId: testData.servicePoint.id },
                loan.id,
              );
            }
          });
        });
        Conditions.getConditionsViaApi().then((conditions) => {
          [
            {
              name: lostItemsCondition,
              message: automatedMessages.lostItems,
              limit: lostItemsLimit,
            },
            {
              name: chargedOutCondition,
              message: automatedMessages.chargedOut,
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
            Limits.createViaApi(patronGroup.id, condition.id, limit).then((limitId) => {
              testData.limitIds = [...(testData.limitIds || []), limitId];
            });
          });
        });
        Users.waitForAutomatedPatronBlocksForUser(
          testData.patron.userId,
          4 * 60,
          ({ automatedPatronBlocks }) => automatedPatronBlocks.length >= 2,
        );
        manualMessages.forEach((message, index) => {
          if (index > 0) {
            // The blocks are sorted by creation time, so the next one must be created later
            cy.wait(2000);
          }
          addManualPatronBlock(message, testData.patron).then((block) => {
            testData.manualBlockIds.push(block.id);
          });
        });
        cy.login(testData.staffUser.username, testData.staffUser.password, {
          path: TopMenu.usersPath,
          waiter: UsersSearchPane.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      testData.manualBlockIds.forEach((blockId) => cy.deleteBlockApi(blockId));
      testData.folioInstances.forEach((instance) => {
        InventoryInstances.deleteInstanceViaApi({
          instance,
          servicePoint: testData.servicePoint,
          shouldCheckIn: true,
        });
      });
      Conditions.resetConditionViaApi(lostItemsCondition);
      Conditions.resetConditionViaApi(chargedOutCondition);
      UserEdit.changeServicePointPreferenceViaApi(testData.patron.userId, [
        testData.servicePoint.id,
      ]);
      UserEdit.changeServicePointPreferenceViaApi(testData.staffUser.userId, [
        testData.servicePoint.id,
      ]);
      Users.deleteViaApi(testData.patron.userId);
      Users.deleteViaApi(testData.staffUser.userId);
      testData.limitIds.forEach((limitId) => Limits.deleteViaApi(limitId, true));
      PatronGroups.deleteViaApi(patronGroup.id);
      UsersOwners.deleteViaApi(testData.ownerId);
      ServicePoints.deleteViaApi(testData.servicePoint.id);
      Location.deleteInstitutionCampusLibraryLocationViaApi(
        testData.defaultLocation.institutionId,
        testData.defaultLocation.campusId,
        testData.defaultLocation.libraryId,
        testData.defaultLocation.id,
      );
    });

    it(
      'C11024 Verify automated patron blocks display above manual patron blocks on request modal (vega)',
      { tags: ['extendedPath', 'vega', 'C11024', 'nonParallel'] },
      () => {
        const [firstManual, secondManual, thirdManual] = manualMessages;
        const { lostItems, chargedOut } = automatedMessages;

        // Step 1: Open the patron's page and start creating a new request for the patron who has two automated and three manual blocks
        UsersSearchPane.searchByKeywords(testData.patron.username);
        UsersCard.expandRequestSection();
        UsersCard.createNewRequest();
        // Both automated blocks come first (their order does not matter), then only the newest manual block
        Modals.verifyModalMessageOrder(
          blockModalTitle,
          [[lostItems, chargedOut], [thirdManual]],
          [secondManual, firstManual],
        );

        // Step 2: Click "View block details" - all the blocks are listed on the patron's page
        NewRequest.viewBlockDetails();
        UsersCard.verifyPatronBlockType(1, 'Automated (cannot be edited)');
        UsersCard.verifyPatronBlockType(2, 'Automated (cannot be edited)');
        UsersCard.verifyPatronBlockDescriptionOneOf(1, [lostItems, chargedOut]);
        UsersCard.verifyPatronBlockDescriptionOneOf(2, [lostItems, chargedOut]);
        UsersCard.verifyPatronBlockDescription(3, thirdManual);
        UsersCard.verifyPatronBlockDescription(4, secondManual);
        UsersCard.verifyPatronBlockDescription(5, firstManual);
      },
    );
  });
});
