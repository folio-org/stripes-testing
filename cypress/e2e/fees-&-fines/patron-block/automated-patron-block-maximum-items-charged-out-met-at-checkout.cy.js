import { CONDITION_AND_LIMIT_TYPES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import CheckOutActions from '../../../support/fragments/check-out-actions/check-out-actions';
import Checkout from '../../../support/fragments/checkout/checkout';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import Location from '../../../support/fragments/settings/tenant/locations/newLocation';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import Conditions from '../../../support/fragments/settings/users/conditions';
import Limits from '../../../support/fragments/settings/users/limits';
import PatronGroups from '../../../support/fragments/settings/users/patronGroups';
import TopMenu from '../../../support/fragments/topMenu';
import UserEdit from '../../../support/fragments/users/userEdit';
import Users from '../../../support/fragments/users/users';
import UsersCard from '../../../support/fragments/users/usersCard';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Fees&Fines', () => {
  describe('Automated Patron Blocks', () => {
    const conditionName = CONDITION_AND_LIMIT_TYPES.MAX_ITEMS_CHARGED_OUT;
    const limit = 3;
    const blockMessage = `AT_C10998_Max_items_charged_out_${getRandomPostfix()}`;
    const blockModalTitle = 'Patron blocked from borrowing';
    const patronGroup = { name: `AT_C10998_Group_${getRandomPostfix()}` };
    const testData = {
      folioInstances: InventoryInstances.generateFolioInstances({
        count: limit,
        instanceTitlePrefix: `AT_C10998_Instance_${getRandomPostfix()}`,
      }),
      servicePoint: ServicePoints.getDefaultServicePointWithPickUpLocation(),
    };

    before('Create test data', () => {
      cy.getAdminToken();
      ServicePoints.createViaApi(testData.servicePoint);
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
        // Patron has charged out as many items as the limit allows (limit is reached).
        // Loans are created before the condition and the limit, so the API does not refuse them
        testData.folioInstances.forEach((instance) => {
          Checkout.checkoutItemViaApi({
            itemBarcode: instance.barcodes[0],
            servicePointId: testData.servicePoint.id,
            userBarcode: testData.patron.barcode,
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
          path: TopMenu.checkOutPath,
          waiter: Checkout.waitLoading,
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
      ServicePoints.deleteViaApi(testData.servicePoint.id);
      Location.deleteInstitutionCampusLibraryLocationViaApi(
        testData.defaultLocation.institutionId,
        testData.defaultLocation.campusId,
        testData.defaultLocation.libraryId,
        testData.defaultLocation.id,
      );
    });

    it(
      'C10998 Verify behavior when automated patron block "Maximum number of items charged out" met for patron at checkout (vega)',
      { tags: ['extendedPath', 'vega', 'C10998', 'nonParallel'] },
      () => {
        // Step 1: Open Check out and scan the barcode of the patron who reached the limit
        CheckOutActions.checkOutUser(testData.patron.barcode);
        Checkout.verifyModal(blockModalTitle, blockMessage);

        // Step 2: Click "View block details" - the automated block is listed on the patron's page
        Checkout.viewBlockDetails();
        UsersCard.verifyPatronBlockDescription(1, blockMessage);
      },
    );
  });
});
