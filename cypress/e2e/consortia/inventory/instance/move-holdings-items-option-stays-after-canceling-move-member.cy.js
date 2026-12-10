import { ITEM_STATUS_NAMES } from '../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import InstanceRecordView, {
  actionsMenuOptions,
} from '../../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventoryInstancesMovement from '../../../../support/fragments/inventory/holdingsMove/inventoryInstancesMovement';
import SelectInstanceModal from '../../../../support/fragments/inventory/modals/inventoryInstanceSelectInstanceModal';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import Locations from '../../../../support/fragments/settings/tenant/location-setup/locations';
import ServicePoints from '../../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix, { getRandomLetters } from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Instance', () => {
    describe('Consortia', () => {
      const randomPostfix = getRandomPostfix();
      const randomLetters = getRandomLetters(7);
      const instancePrefix = `AT_C700832_FolioInstance_${randomPostfix}`;
      const sourceInstanceTitle = `${instancePrefix}_Source`;
      const destinationInstanceTitle = `${instancePrefix}_Destination`;
      const itemBarcode = `AT_C700832_${randomPostfix}`;
      const testData = {};

      before('Create test data and user', () => {
        cy.resetTenant();
        cy.getAdminToken();
        cy.setTenant(Affiliations.College);
        InventoryInstances.deleteFullInstancesByTitleViaApi('C700832_');

        // Own location of the Member tenant: the holdings accordion is found by its name
        ServicePoints.getViaApi({ limit: 1, query: 'name<>"*auto*"' }).then((servicePoints) => {
          const { location } = Locations.getDefaultLocation({
            servicePointId: servicePoints[0].id,
            locationName: `ATC700832_${randomLetters}`,
          });

          Locations.createViaApi(location).then((createdLocation) => {
            testData.location = createdLocation;
          });
        });
        cy.getInstanceTypes({ limit: 1, query: 'source<>local' }).then((instanceTypes) => {
          testData.instanceTypeId = instanceTypes[0].id;
        });
        cy.getHoldingTypes({ limit: 1, query: 'source=folio' }).then((holdingTypes) => {
          testData.holdingTypeId = holdingTypes[0].id;
        });
        cy.getLoanTypes({ limit: 1, query: 'name<>"AT_*"' }).then((loanTypes) => {
          testData.loanTypeId = loanTypes[0].id;
        });
        cy.getMaterialTypes({ limit: 1, query: 'source<>local' }).then((materialType) => {
          testData.materialTypeId = materialType.id;
        });

        cy.then(() => {
          const holdings = [
            {
              holdingsTypeId: testData.holdingTypeId,
              permanentLocationId: testData.location.id,
            },
          ];

          // A simple instance with Holdings and an Item (the TestRail precondition)
          InventoryInstances.createFolioInstanceViaApi({
            instance: { instanceTypeId: testData.instanceTypeId, title: sourceInstanceTitle },
            holdings,
            items: [
              {
                barcode: itemBarcode,
                status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                permanentLoanType: { id: testData.loanTypeId },
                materialType: { id: testData.materialTypeId },
              },
            ],
          }).then((createdInstance) => {
            testData.sourceInstanceId = createdInstance.instanceId;
          });

          // The destination of the move: the "Move to" dropdown lists its Holdings
          InventoryInstances.createFolioInstanceViaApi({
            instance: { instanceTypeId: testData.instanceTypeId, title: destinationInstanceTitle },
            holdings,
          });
        })
          .then(() => {
            // The user is created in Member 1 (the test starts there)
            cy.createTempUser([]).then((userProperties) => {
              testData.user = userProperties;

              cy.assignCapabilitiesToExistingUser(
                testData.user.userId,
                [],
                [CapabilitySets.uiInventory, CapabilitySets.uiInventoryItemMove],
              );
            });
          })
          .then(() => {
            cy.login(testData.user.username, testData.user.password, {
              path: TopMenu.inventoryPath,
              waiter: InventoryInstances.waitContentLoading,
            });
            ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college);
          });
      });

      after('Delete user and test data', () => {
        cy.resetTenant();
        cy.getAdminToken(false);
        cy.setTenant(Affiliations.College);
        InventoryInstances.deleteFullInstancesByTitleViaApi(instancePrefix);
        Locations.deleteViaApi(testData.location);
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C700832 The option to move possessions/items disappears after canceling the move (consortia) (promin)',
        { tags: ['extendedPathECS', 'promin', 'C700832'] },
        () => {
          // Precondition: the instance details are opened
          InventoryInstances.searchByTitle(testData.sourceInstanceId);
          InventoryInstances.selectInstanceById(testData.sourceInstanceId);
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened();

          // Step 1: Actions > "Move holdings/items to another instance" > select the instance to
          // move to > expand the Holdings > the checkbox of the item > "Move to" > "X" at the
          // top left corner (the "X" of the right pane, so the source instance stays)
          InstanceRecordView.moveHoldingsItemsToAnotherInstance();
          SelectInstanceModal.searchByTitle(destinationInstanceTitle);
          SelectInstanceModal.selectInstance();
          InventoryInstancesMovement.selectItemAndOpenMoveToInLeftForm(testData.location.name);
          InventoryInstancesMovement.closeInRightForm();

          // The Holding and the Item have not been moved
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened();
          InventoryInstance.openHoldings(testData.location.name);
          InventoryInstance.verifyItemBarcode(itemBarcode);

          // Step 2: back on the instance from the precondition - the option is available in the
          // Actions list
          InstanceRecordView.validateOptionInActionsMenu(
            actionsMenuOptions.moveHoldingsItemsToAnotherInstance,
            true,
          );
        },
      );
    });
  });
});
