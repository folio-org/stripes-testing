import { ITEM_STATUS_NAMES } from '../../../support/constants';
import Permissions from '../../../support/dictionary/permissions';
import HoldingsRecordEdit from '../../../support/fragments/inventory/holdingsRecordEdit';
import HoldingsRecordView from '../../../support/fragments/inventory/holdingsRecordView';
import InstanceRecordEdit from '../../../support/fragments/inventory/instanceRecordEdit';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import ItemRecordEdit from '../../../support/fragments/inventory/item/itemRecordEdit';
import ItemRecordView from '../../../support/fragments/inventory/item/itemRecordView';
import StatisticalCodes from '../../../support/fragments/settings/inventory/instance-holdings-item/statisticalCodes';
import StatisticalCodeTypes from '../../../support/fragments/settings/inventory/instance-holdings-item/statisticalCodeTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Instance', () => {
    const randomPostfix = getRandomPostfix();
    const instanceTitle = `AT_C503151_FolioInstance_${randomPostfix}`;
    const itemBarcode = `AT_C503151_${randomPostfix}`;
    // The own type and the own codes (one for each record): other tests add and remove the
    // statistical codes at any time, so no existing one is used
    const codeType = {
      source: 'local',
      name: `AT_C503151_Type_${randomPostfix}`,
    };
    const codes = ['instance', 'holdings', 'item'].map((recordName) => ({
      recordName,
      code: `at_c503151_${recordName}_${randomPostfix}`,
      name: `AT_C503151_${recordName}_${randomPostfix}`,
    }));
    const [instanceCode, holdingsCode, itemCode] = codes;
    const testData = {};

    // The option of the dropdown: "<type name>:    <code> - <code name>"
    const getOptionName = ({ code, name }) => `${codeType.name}:    ${code} - ${name}`;

    before('Create user and test data', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C503151_');

      StatisticalCodeTypes.createViaApi(codeType).then((createdType) => {
        codeType.id = createdType.id;

        codes.forEach((statisticalCode) => {
          StatisticalCodes.createViaApi({
            source: 'local',
            code: statisticalCode.code,
            name: statisticalCode.name,
            statisticalCodeTypeId: codeType.id,
          }).then((createdCode) => {
            statisticalCode.id = createdCode.id;
          });
        });
      });

      // The instance with 1 holdings and 1 item (the precondition)
      cy.getInstanceTypes({ limit: 1, query: 'source<>local' }).then((instanceTypes) => {
        cy.getLocations({ limit: 1, query: 'isActive=true' }).then((location) => {
          testData.locationName = location.name;
          cy.getHoldingTypes({ limit: 1, query: 'source=folio' }).then((holdingTypes) => {
            cy.getLoanTypes({ limit: 1, query: 'name<>"AT_*"' }).then((loanTypes) => {
              cy.getMaterialTypes({ limit: 1, query: 'source<>local' }).then((materialType) => {
                InventoryInstances.createFolioInstanceViaApi({
                  instance: { instanceTypeId: instanceTypes[0].id, title: instanceTitle },
                  holdings: [
                    { holdingsTypeId: holdingTypes[0].id, permanentLocationId: location.id },
                  ],
                  items: [
                    {
                      barcode: itemBarcode,
                      status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                      permanentLoanType: { id: loanTypes[0].id },
                      materialType: { id: materialType.id },
                    },
                  ],
                }).then((createdInstance) => {
                  testData.instanceId = createdInstance.instanceId;
                });
              });
            });
          });
        });
      });

      cy.createTempUser([Permissions.inventoryAll.gui]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
      });
    });

    after('Delete user and test data', () => {
      cy.getAdminToken(false);
      // The codes can't be deleted while they are in use: the records go first
      InventoryInstances.deleteFullInstancesByTitleViaApi(instanceTitle);
      codes.forEach((statisticalCode) => StatisticalCodes.deleteViaApi(statisticalCode.id));
      StatisticalCodeTypes.deleteViaApi(codeType.id);
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      'C503151 Correct statistical code column heading is displayed in Inventory (promin)',
      { tags: ['extendedPath', 'promin', 'C503151'] },
      () => {
        // Precondition: the instance details are opened
        InventoryInstances.searchByTitle(instanceTitle);
        InventoryInstances.selectInstanceById(testData.instanceId);
        InventoryInstance.waitLoading();

        // Step 1: Actions > "Edit instance"
        InstanceRecordView.edit();

        // Step 2: add the statistical code of the instance, save
        InstanceRecordEdit.addStatisticalCode(getOptionName(instanceCode));
        InstanceRecordEdit.clickSaveAndCloseButton();
        InstanceRecordView.waitLoading();

        // Step 3: the type and the name are in their own columns. The statistical codes table of a
        // details view is not always refreshed right after the save (it shows "No value set"),
        // so the page is reloaded before the check (the same in Steps 6 and 9)
        cy.reload();
        InstanceRecordView.waitLoading();
        InstanceRecordView.verifyStatisticalCodeTypeAndName(codeType.name, instanceCode.name);

        // Step 4: "View holdings" > Actions > Edit
        InventoryInstance.openHoldingsAccordion(testData.locationName);
        InventoryInstance.openHoldingView();
        HoldingsRecordView.edit();

        // Step 5: add the statistical code of the holdings, save
        HoldingsRecordEdit.addStatisticalCode(getOptionName(holdingsCode));
        HoldingsRecordEdit.saveAndClose({ holdingSaved: true });

        // Step 6: the type and the name are in their own columns
        cy.reload();
        HoldingsRecordView.waitLoading();
        HoldingsRecordView.checkStatisticalCodeTypeAndName(codeType.name, holdingsCode.name);

        // Step 7: back to the instance > "Holdings" accordion > the item barcode > Actions > Edit
        HoldingsRecordView.close();
        InventoryInstance.openHoldingsAccordion(testData.locationName);
        InventoryInstance.openItemByBarcode(itemBarcode);
        ItemRecordView.openItemEditForm(instanceTitle);

        // Step 8: add the statistical code of the item, save
        ItemRecordEdit.addStatisticalCode(getOptionName(itemCode));
        ItemRecordEdit.saveAndClose({ itemSaved: true });

        // Step 9: the type and the name are in their own columns
        cy.reload();
        ItemRecordView.waitLoading();
        ItemRecordView.verifyStatisticalCodeTypeAndName(codeType.name, itemCode.name);
      },
    );
  });
});
