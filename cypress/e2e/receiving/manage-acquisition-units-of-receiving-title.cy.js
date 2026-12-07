import { v4 as uuid } from 'uuid';

import {
  APPLICATION_NAMES,
  ORDER_FORMAT_VALUES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { InventoryInstance } from '../../support/fragments/inventory';
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { ReceivingDetails, ReceivingEditForm, Receivings } from '../../support/fragments/receiving';
import AcquisitionUnits from '../../support/fragments/settings/acquisitionUnits/acquisitionUnits';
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
        name: `AT_C1045986_Organization_${postfix}`,
      },
      acquisitionUnit: AcquisitionUnits.getDefaultAcquisitionUnit({
        name: `AT_C1045986_AcqUnit_${postfix}`,
        protectRead: false,
        protectUpdate: true,
        protectCreate: true,
        protectDelete: true,
      }),
      packageName: `AT_C1045986_Package_${postfix}`,
      instanceTitle: `AT_C1045986_FolioInstance_${postfix}`,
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
    InventoryInstance.createInstanceViaApi({ instanceTitle: testData.instanceTitle }).then(
      ({ instanceData }) => {
        testData.instanceId = instanceData.instanceId;
      },
    );
    AcquisitionUnits.createAcquisitionUnitViaApi(testData.acquisitionUnit);

    // Precondition 2: Open order with a package POL ("Package" toggle is active)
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

          Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
        });
      });
    });

    // Precondition 3: User, who is a member of the acquisition unit
    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [
          CapabilitySets.uiReceivingCreate,
          CapabilitySets.uiReceivingTitlesAcquisitionsUnitsManageExecute,
        ],
      );
      AcquisitionUnits.assignUserViaApi(testData.user.userId, testData.acquisitionUnit.id).then(
        (membershipId) => {
          testData.membershipId = membershipId;
        },
      );

      // Precondition 4: User is in the "Receiving" app
      cy.login(testData.user.username, testData.user.password);
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      Receivings.waitLoading();
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Orders.deleteOrderViaApi(testData.order.id);
    AcquisitionUnits.unAssignUserViaApi(testData.membershipId);
    AcquisitionUnits.deleteAcquisitionUnitViaApi(testData.acquisitionUnit.id);
    InventoryInstance.deleteInstanceViaApi(testData.instanceId);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C1045986 Receiving: Manage acquisition units (thunderjet)',
    { tags: ['criticalPath', 'thunderjet', 'C1045986'] },
    () => {
      const { acquisitionUnit, instanceTitle, orderLine } = testData;

      // Step 1: Click "Actions" button on the "Receiving" pane, select "New" option
      Receivings.clickNewTitleOption();
      Receivings.verifyNewTitlePageOpened();
      ReceivingEditForm.verifyAcquisitionUnitsDropdownDisabled();

      // Step 2: Select the PO line, fill in the title and save
      Receivings.fillPOLNumberLookup(orderLine.poLineNumber);
      Receivings.fillTitleLookup(instanceTitle);
      Receivings.clickSaveAndCloseInNewTitle(instanceTitle, orderLine.poLineNumber);
      ReceivingDetails.checkTitlePaneIsDisplayed(instanceTitle);

      // Step 3: Click "Actions" button, select "Edit" option
      ReceivingDetails.openReceivingEditForm();

      // Step 4: Select the acquisition unit in the (enabled) dropdown and save
      ReceivingEditForm.selectAcquisitionUnit(acquisitionUnit.name);
      ReceivingEditForm.verifyAcquisitionUnitDisplayed(acquisitionUnit.name);
      ReceivingEditForm.clickSaveButton();
      ReceivingDetails.checkTitlePaneIsDisplayed(instanceTitle);
      ReceivingDetails.verifyAcquisitionUnitInTitleInformation(acquisitionUnit.name);
    },
  );
});
