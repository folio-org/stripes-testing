import { v4 as uuid } from 'uuid';

import {
  APPLICATION_NAMES,
  ORDER_FORMAT_VALUES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
} from '../../support/constants';
import Capabilities from '../../support/dictionary/capabilities';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { InventoryInstance } from '../../support/fragments/inventory';
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { ReceivingDetails, Receivings } from '../../support/fragments/receiving';
import Locations from '../../support/fragments/settings/tenant/location-setup/locations';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Receiving', () => {
  let testData;

  before('Create test data and login', () => {
    const postfix = getRandomPostfix();

    testData = {
      organization: {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C163338_Organization_${postfix}`,
      },
      packageName: `AT_C163338_Package_${postfix}`,
      firstTitle: `AT_C163338_FolioInstance_First_${postfix}`,
      secondTitle: `AT_C163338_FolioInstance_Second_${postfix}`,
    };

    cy.clearLocalStorage();
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    Locations.getViaApiAnyDefault().then(([location]) => {
      testData.location = location;
    });
    cy.getBookMaterialType().then((materialType) => {
      testData.materialType = materialType;
    });
    cy.getAcquisitionMethodsApi({ limit: 1 }).then(({ body }) => {
      [testData.acquisitionMethod] = body.acquisitionMethods;
    });
    // First title is already linked to the package POL, second one is created via UI in the test
    InventoryInstance.createInstanceViaApi({ instanceTitle: testData.firstTitle }).then(
      ({ instanceData }) => {
        testData.firstInstanceId = instanceData.instanceId;
      },
    );
    InventoryInstance.createInstanceViaApi({ instanceTitle: testData.secondTitle }).then(
      ({ instanceData }) => {
        testData.secondInstanceId = instanceData.instanceId;
      },
    );

    // Order with the package POL (the "Package" toggle is checked)
    cy.then(() => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
      ).then((order) => {
        testData.order = order;

        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.defaultOrderLine,
          id: uuid(),
          purchaseOrderId: order.id,
          isPackage: true,
          titleOrPackage: testData.packageName,
          checkinItems: true,
          acquisitionMethod: testData.acquisitionMethod.id,
          orderFormat: ORDER_FORMAT_VALUES.PHYSICAL_RESOURCE,
          locations: [{ locationId: testData.location.id, quantity: 1, quantityPhysical: 1 }],
          cost: {
            ...BasicOrderLine.defaultOrderLine.cost,
            quantityPhysical: 1,
          },
          physical: {
            createInventory: POL_CREATE_INVENTORY_SETTINGS.NONE,
            materialType: testData.materialType.id,
            materialSupplier: testData.organization.id,
            volumes: [],
          },
        }).then((orderLine) => {
          testData.orderLine = orderLine;

          OrderLines.addPackageTitleViaApi({
            title: testData.firstTitle,
            poLineId: orderLine.id,
            instanceId: testData.firstInstanceId,
          });
          Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
        });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [Capabilities.uiReceivingExecute],
        [CapabilitySets.uiReceivingCreate],
      );

      cy.login(testData.user.username, testData.user.password);
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      Receivings.waitLoading();
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Orders.deleteOrderViaApi(testData.order.id);
    [testData.firstInstanceId, testData.secondInstanceId].forEach((instanceId) => {
      InventoryInstance.deleteInstanceViaApi(instanceId);
    });
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C163338 Receiving : View, edit, create (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C163338'] },
    () => {
      // Step 5: Navigate to the Receiving app, find a title, open its details and check "Edit" button
      Receivings.searchByParameter({ value: testData.firstTitle });
      Receivings.assertReceivingResults([testData.firstTitle]);
      Receivings.selectFromResultsList(testData.firstTitle);
      ReceivingDetails.checkTitlePaneIsDisplayed(testData.firstTitle);
      ReceivingDetails.verifyEditButtonState({ disabled: false });

      // Step 5 (5): Check "Actions" menu in the search results pane has "New" and "Export results (CSV)"
      Receivings.expandActionsDropdown();
      Receivings.checkButtonsConditions([
        { label: 'New', conditions: { disabled: false } },
        { label: 'Export results (CSV)', conditions: { disabled: false } },
      ]);

      // Step 6: Click "Actions -> New", link the title to the package POL and save it
      Receivings.expandActionsDropdown();
      Receivings.clickNewTitleOption();
      Receivings.verifyNewTitlePageOpened();
      Receivings.fillPOLNumberLookup(testData.orderLine.poLineNumber);
      Receivings.fillTitleLookup(testData.secondTitle);
      Receivings.clickSaveAndCloseInNewTitle(testData.secondTitle, testData.orderLine.poLineNumber);
      ReceivingDetails.checkTitlePaneIsDisplayed(testData.secondTitle);
    },
  );
});
