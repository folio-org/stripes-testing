import { ORDER_STATUSES, ORDER_TYPES, POLINE_DETAILS_FIELDS } from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderEditForm,
  OrderLines,
  Orders,
} from '../../support/fragments/orders';
import OrderStates from '../../support/fragments/orders/orderStates';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { ReceivingDetails, Receivings } from '../../support/fragments/receiving';
import ReceivingEditForm from '../../support/fragments/receiving/receivingEditForm';
import OrderLinesLimit from '../../support/fragments/settings/orders/orderLinesLimit';
import SettingsOrders from '../../support/fragments/settings/orders/settingsOrders';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix, {
  getCurrentTimestamp,
  randomNDigitNumber,
} from '../../support/utils/stringTools';

describe('Orders', { retries: { runMode: 1 } }, () => {
  const POL_COUNT = 101;
  const PO_NUMBER_MAX_LENGTH = 22;

  let testData;

  beforeEach('Create test data', () => {
    const postfix = getRandomPostfix();

    testData = {
      organization: NewOrganization.getDefaultOrganization(),
      // PO number prefix and suffix must be alphanumeric, so the "AT_" prefix cannot be used.
      // Digits only keep the whole PO number numeric (matches the success toast patterns)
      prefix: String(randomNDigitNumber(4)),
      suffix: String(randomNDigitNumber(4)),
      // Precondition 4: PO number is 22 characters in length
      firstPoNumber: `${randomNDigitNumber(9)}${getCurrentTimestamp()}`,
      // Shorter numbers, so adding a prefix or suffix does not exceed the 22-character limit
      createFormExistingPoNumber: getCurrentTimestamp(),
      editFormExistingPoNumber: `${randomNDigitNumber(15)}`,
      lastPoLineTitle: `AT_C1030045_PoLine_${POL_COUNT}_${postfix}`,
    };

    cy.clearLocalStorage();
    cy.getAdminToken();

    // Precondition 1: "Purchase order lines limit" is set to more than 100
    OrderLinesLimit.setPOLLimitViaApi(POL_COUNT);

    // Precondition 2: "User can edit" option is active in "PO number" settings
    SettingsOrders.setUserCanEditPONumberViaApi(true);

    // Precondition 3: At least one prefix and suffix have been created
    SettingsOrders.createPrefixViaApi(testData.prefix).then((prefixId) => {
      testData.prefixId = prefixId;
    });
    SettingsOrders.createSuffixViaApi(testData.suffix).then((suffixId) => {
      testData.suffixId = suffixId;
    });

    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    cy.getAcquisitionMethodsApi().then(({ body }) => {
      testData.acquisitionMethod = body.acquisitionMethods[0];
    });

    // Precondition 4: Pending order with 101 PO lines (Synchronized workflow)
    cy.then(() => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({
          vendorId: testData.organization.id,
          poNumber: testData.firstPoNumber,
        }),
      ).then((order) => {
        testData.order = order;

        Cypress._.times(POL_COUNT, (index) => {
          OrderLines.createOrderLineViaApi(
            BasicOrderLine.getDefaultOrderLine({
              title: `AT_C1030045_PoLine_${index + 1}_${postfix}`,
              purchaseOrderId: order.id,
              acquisitionMethod: testData.acquisitionMethod.id,
            }),
          );
        });
      });

      // Two more existing orders without prefix and suffix and with PO numbers shorter than 22 characters
      [testData.createFormExistingPoNumber, testData.editFormExistingPoNumber].forEach(
        (poNumber) => {
          Orders.createOrderViaApi(
            NewOrder.getDefaultOrder({ vendorId: testData.organization.id, poNumber }),
          );
        },
      );
    });

    // Precondition 5: User with the required capability sets is logged in
    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [
          CapabilitySets.uiOrdersOrdersEdit,
          CapabilitySets.uiOrdersOrdersCreate,
          CapabilitySets.uiReceivingEdit,
        ],
      );
    });

    // Precondition 6: User is in "Orders" app
    cy.then(() => {
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });
    });
  });

  afterEach('Delete test data', () => {
    cy.getAdminToken(false);
    OrderLinesLimit.setPOLLimitViaApi(1);
    SettingsOrders.setUserCanEditPONumberViaApi(false);
    Orders.getOrdersApi({ limit: 10, query: `vendor=="${testData.organization.id}"` }).then(
      (orders) => {
        orders.forEach(({ id }) => Orders.deleteOrderViaApi(id, false));
      },
    );
    SettingsOrders.deletePrefixViaApi(testData.prefixId);
    SettingsOrders.deleteSuffixViaApi(testData.suffixId);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    if (testData.user) Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C1030045 Validation check when editing a PO number and receiving a title with a long PO line number (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C1030045', 'nonParallel'] },
    () => {
      // Number whose total length including the suffix is 23 characters
      const tooLongPoNumber = testData.firstPoNumber.slice(
        0,
        PO_NUMBER_MAX_LENGTH + 1 - testData.suffix.length,
      );
      const newOrderPoNumber = tooLongPoNumber.slice(0, -2);
      // Number whose total length including the suffix is 22 characters
      const editedPoNumber = testData.firstPoNumber.slice(
        0,
        PO_NUMBER_MAX_LENGTH - testData.suffix.length,
      );
      const editedPublisher = `AT_C1030045_Publisher_${getRandomPostfix()}`;

      // Step 1: Click "New" button on the "Order" pane
      Orders.clickCreateNewOrder();
      OrderEditForm.checkOrderFormContent();

      // Step 2: Type the existing PO number in the "PO number" field
      OrderEditForm.fillPONumber(testData.createFormExistingPoNumber);
      OrderEditForm.verifyPONumberError(OrderStates.poNumberAlreadyExists);

      // Step 3: Select any Prefix in the "Prefix" dropdown
      OrderEditForm.selectPONumberPrefix(testData.prefix);
      OrderEditForm.verifyPONumberNoError();

      // Step 4: Remove Prefix in the "Prefix" dropdown
      OrderEditForm.clearPONumberPrefix();
      OrderEditForm.verifyPONumberError(OrderStates.poNumberAlreadyExists);

      // Step 5: Select any Suffix in the "Suffix" dropdown
      OrderEditForm.selectPONumberSuffix(testData.suffix);
      OrderEditForm.verifyPONumberNoError();

      // Step 6: Edit the PO number so that its total length including the suffix and prefix is 23 characters
      OrderEditForm.fillPONumber(tooLongPoNumber);
      OrderEditForm.verifyPONumberError(OrderStates.poNumberTooLong);

      // Step 7: Remove one digit from the "PO number" field
      OrderEditForm.fillPONumber(tooLongPoNumber.slice(0, -1));
      OrderEditForm.verifyPONumberNoError();

      // Step 8: Remove one digit from the "PO number" field and type a special character
      OrderEditForm.fillPONumber(`${tooLongPoNumber.slice(0, -2)}!`);
      OrderEditForm.verifyPONumberError(OrderStates.poNumberTooLong);

      // Step 9: Remove special character from the "PO number" field
      OrderEditForm.fillPONumber(newOrderPoNumber);
      OrderEditForm.verifyPONumberNoError();

      // Step 10: Fill in all mandatory fields and click "Save & close" button
      OrderEditForm.fillOrderFields({
        orderInfo: {
          organizationName: testData.organization.name,
          orderType: ORDER_TYPES.ONE_TIME,
        },
      });
      OrderEditForm.clickSaveButton();
      OrderDetails.verifyOrderTitle(`Purchase order - ${newOrderPoNumber}${testData.suffix}`);

      // Step 11: Search for the Order from Preconditions, click "Actions" -> "Edit"
      Orders.selectOrderByPONumber(testData.firstPoNumber);
      OrderDetails.openOrderEditForm();
      OrderEditForm.verifyPONumber(testData.firstPoNumber);

      // Step 12: Type one more digit in the "PO number" field so that the total length is 23
      OrderEditForm.fillPONumber(`${testData.firstPoNumber}1`);
      OrderEditForm.verifyPONumberError(OrderStates.poNumberTooLong);

      // Step 13: Remove one digit from the "PO number" field
      OrderEditForm.fillPONumber(testData.firstPoNumber);
      OrderEditForm.verifyPONumberNoError();

      // Step 14: Remove one digit from the "PO number" field and type a special character
      OrderEditForm.fillPONumber(`${testData.firstPoNumber.slice(0, -1)}!`);
      OrderEditForm.verifyPONumberError(OrderStates.poNumberTooLong);

      // Step 15: Clear the "PO number" field and type the existing PO number
      OrderEditForm.fillPONumber(testData.editFormExistingPoNumber);
      OrderEditForm.verifyPONumberError(OrderStates.poNumberAlreadyExists);

      // Step 16: Select any Prefix in the "Prefix" dropdown
      OrderEditForm.selectPONumberPrefix(testData.prefix);
      OrderEditForm.verifyPONumberNoError();

      // Step 17: Remove Prefix in the "Prefix" dropdown
      OrderEditForm.clearPONumberPrefix();
      OrderEditForm.verifyPONumberError(OrderStates.poNumberAlreadyExists);

      // Step 18: Select any Suffix in the "Suffix" dropdown
      OrderEditForm.selectPONumberSuffix(testData.suffix);
      OrderEditForm.verifyPONumberNoError();

      // Step 19: Edit the PO number so that its total length including the suffix and prefix is 22 characters, click "Save & close"
      OrderEditForm.fillPONumber(editedPoNumber);
      OrderEditForm.clickSaveButton();
      OrderDetails.verifyOrderTitle(`Purchase order - ${editedPoNumber}${testData.suffix}`);

      // Step 20: Click "Actions" -> "Open" and click "Submit" in the appeared modal
      OrderDetails.openOrder();
      OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);

      // Step 21: Click on the POL 101, click "Actions" -> "Receive" and click on the Title name
      OrderDetails.openPolDetails(testData.lastPoLineTitle);
      OrderLines.receiveOrderLinesViaActions();
      Receivings.selectFromResultsList(testData.lastPoLineTitle);

      // Step 22: Click "Actions" -> "Edit"
      ReceivingDetails.openReceivingEditForm();

      // Step 23: Edit any field in the "Item details" accordion and click "Save & Close"
      ReceivingEditForm.fillItemDetailsFields({ publisher: editedPublisher });
      ReceivingEditForm.clickSaveButton();
      ReceivingDetails.checkTitlePaneIsDisplayed(testData.lastPoLineTitle);
      ReceivingDetails.checkReceivingDetails({
        information: [{ key: POLINE_DETAILS_FIELDS.PUBLISHER, value: editedPublisher }],
      });
    },
  );
});
