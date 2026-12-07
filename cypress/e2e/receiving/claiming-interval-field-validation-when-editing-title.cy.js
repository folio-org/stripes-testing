import { ACQUISITION_METHOD_NAMES_IN_PROFILE, ORDER_STATUSES } from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { InventoryInstances } from '../../support/fragments/inventory';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderLines,
  Orders,
} from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { ReceivingDetails, ReceivingEditForm, Receivings } from '../../support/fragments/receiving';
import ReceivingStates from '../../support/fragments/receiving/receivingStates';
import Locations from '../../support/fragments/settings/tenant/location-setup/locations';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Receiving', () => {
  const randomPostfix = getRandomPostfix();
  const negativeClaimingInterval = '-35';
  const zeroClaimingInterval = '0';
  const positiveClaimingInterval = '35';
  const testData = {
    organization: {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C423977_Organization_${randomPostfix}`,
    },
    orderLineTitle: `AT_C423977_Title_${randomPostfix}`,
    location: {},
    materialType: {},
    acquisitionMethod: {},
    order: {},
    orderLine: {},
    user: {},
  };

  before('Create test data', () => {
    cy.clearLocalStorage();
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    Locations.getViaApiAnyDefault().then((locations) => {
      [testData.location] = locations;
    });
    cy.getBookMaterialType().then((materialType) => {
      testData.materialType = materialType;
    });
    cy.getAcquisitionMethodsApi({
      query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
    }).then(({ body }) => {
      testData.acquisitionMethod = body.acquisitionMethods[0];
    });

    cy.then(() => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
      ).then((order) => {
        testData.order = order;

        OrderLines.createOrderLineViaApi(
          BasicOrderLine.getDefaultOrderLine({
            title: testData.orderLineTitle,
            quantity: 1,
            purchaseOrderId: order.id,
            acquisitionMethod: testData.acquisitionMethod.id,
            specialLocationId: testData.location.id,
            specialMaterialTypeId: testData.materialType.id,
          }),
        ).then((orderLine) => {
          Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
          OrderLines.getOrderLineByIdViaApi(orderLine.id).then((openedOrderLine) => {
            testData.orderLine = openedOrderLine;
          });
        });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [
          CapabilitySets.uiInventory,
          CapabilitySets.uiOrdersOrdersEdit,
          CapabilitySets.uiReceivingCreate,
        ],
      );

      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken(false);
    Orders.updateOrderViaApi(
      { ...testData.order, workflowStatus: ORDER_STATUSES.PENDING },
      true,
      false,
    );
    Orders.deleteOrderViaApi(testData.order.id, false);
    InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.orderLine.instanceId);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C423977 "Claiming interval" field validation when edit title in "Receiving" app (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C423977'] },
    () => {
      // Step 1: Go to order from "Preconditions #3" details pane
      Orders.selectOrderByPONumber(testData.order.poNumber);
      OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);

      // Step 2: Click "Actions" button on order details pane and select "Receive" option
      OrderDetails.openReceivingsPage();
      Receivings.assertReceivingResults([testData.orderLineTitle]);

      // Step 3: Click on the link with title name from PO line on "Receiving" pane
      Receivings.selectFromResultsList(testData.orderLineTitle);
      ReceivingDetails.checkTitlePaneIsDisplayed(testData.orderLineTitle);
      ReceivingDetails.verifyEditButtonState({ disabled: false });
      ReceivingDetails.verifyTitleInformationAccordionExpanded(false);

      // Step 4: Expand "Title information" accordion
      ReceivingDetails.expandTitleInformationAccordion();
      ReceivingDetails.verifyTitleInformationAccordionExpanded(true);
      ReceivingDetails.verifyTitleInformationClaimingDetails({
        claimingActive: false,
        claimingInterval: '-',
      });

      // Step 5: Select "Edit" option in "Actions" menu
      ReceivingDetails.openReceivingEditForm();
      ReceivingEditForm.checkItemDetailsFields({ claimingActive: false });
      ReceivingEditForm.verifyClaimingIntervalEnabled(false);
      ReceivingEditForm.verifySaveButtonEnabled(false);

      // Step 6: Check "Claiming active" checkbox in "Item details" accordion
      ReceivingEditForm.fillItemDetailsFields({ claimingActive: true });
      ReceivingEditForm.checkItemDetailsFields({
        claimingActive: true,
        claimingIntervalRequired: true,
      });
      ReceivingEditForm.verifyClaimingIntervalEnabled(true);

      // Step 7: Click on any place outside "Claiming interval" field
      ReceivingEditForm.blurClaimingIntervalField();
      ReceivingEditForm.checkItemDetailsFields({
        claimingIntervalError: ReceivingStates.requiredFieldError,
      });

      // Step 8: Enter any negative number into "Claiming interval" field
      ReceivingEditForm.fillItemDetailsFields({ claimingInterval: negativeClaimingInterval });
      ReceivingEditForm.blurClaimingIntervalField();
      ReceivingEditForm.checkItemDetailsFields({
        claimingIntervalError: ReceivingStates.shouldBePositiveError,
      });

      // Step 9: Uncheck "Claiming active" checkbox
      ReceivingEditForm.fillItemDetailsFields({ claimingActive: false });
      ReceivingEditForm.checkItemDetailsFields({
        claimingActive: false,
        claimingInterval: '',
        claimingIntervalRequired: false,
      });
      ReceivingEditForm.verifyClaimingIntervalEnabled(false);
      ReceivingEditForm.verifySaveButtonEnabled(false);

      // Step 10: Click "Cancel" button
      ReceivingEditForm.clickCancelButton();
      ReceivingDetails.checkTitlePaneIsDisplayed(testData.orderLineTitle);
      ReceivingDetails.expandTitleInformationAccordion();
      ReceivingDetails.verifyTitleInformationClaimingDetails({
        claimingActive: false,
        claimingInterval: '-',
      });

      // Step 11: Select "Edit" option in "Actions" menu
      ReceivingDetails.openReceivingEditForm();
      ReceivingEditForm.checkItemDetailsFields({ claimingActive: false });
      ReceivingEditForm.verifyClaimingIntervalEnabled(false);
      ReceivingEditForm.verifySaveButtonEnabled(false);

      // Step 12: Check "Claiming active" checkbox
      ReceivingEditForm.fillItemDetailsFields({ claimingActive: true });
      ReceivingEditForm.checkItemDetailsFields({
        claimingActive: true,
        claimingIntervalRequired: true,
      });
      ReceivingEditForm.verifyClaimingIntervalEnabled(true);

      // Step 13: Enter "0" value in "Claiming interval" field and click outside of it
      ReceivingEditForm.fillItemDetailsFields({ claimingInterval: zeroClaimingInterval });
      ReceivingEditForm.blurClaimingIntervalField();
      ReceivingEditForm.checkItemDetailsFields({
        claimingIntervalError: ReceivingStates.shouldBePositiveError,
      });

      // Step 14: Enter any positive number in "Claiming interval" field and click "Save & close"
      ReceivingEditForm.fillItemDetailsFields({ claimingInterval: positiveClaimingInterval });
      ReceivingEditForm.clickSaveButton();
      ReceivingDetails.checkTitlePaneIsDisplayed(testData.orderLineTitle);
      ReceivingDetails.verifyTitleInformationAccordionExpanded(false);

      // Step 15: Expand "Title information" accordion
      ReceivingDetails.expandTitleInformationAccordion();
      ReceivingDetails.verifyTitleInformationAccordionExpanded(true);
      ReceivingDetails.verifyTitleInformationClaimingDetails({
        claimingActive: true,
        claimingInterval: positiveClaimingInterval,
      });
    },
  );
});
