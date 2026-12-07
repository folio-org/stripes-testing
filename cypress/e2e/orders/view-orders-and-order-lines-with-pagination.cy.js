import {
  COMMON_BUTTON_LABELS,
  ORDER_FILTER_LABELS,
  ORDER_LINE_FILTER_LABELS,
  ORDER_LINE_SEARCH_INDEX_LABELS,
  ORDER_SEARCH_OPTIONS,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderLineDetails,
  OrderLines,
  Orders,
} from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix, { randomFourDigitNumber } from '../../support/utils/stringTools';

const ORDERS_COUNT = 55;
const FIRST_PAGE_TEXT = '1 - 50';
const LAST_PAGE_TEXT = '51 - 55';
const FIRST_PAGE_ROWS_COUNT = 50;
const LAST_PAGE_ROWS_COUNT = 5;

describe('Orders', () => {
  const testData = {
    // PO numbers accept only alphanumeric characters, so no "AT_" separator in the prefix
    poNumberPrefix: `AT2392${randomFourDigitNumber()}`,
    organization: {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C2392_Organization_${getRandomPostfix()}`,
    },
    orderIds: [],
  };
  const getPoNumber = (index) => `${testData.poNumberPrefix}${String(index).padStart(2, '0')}`;

  before('Create test data', () => {
    cy.clearLocalStorage();
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization);
    cy.getAcquisitionMethodsApi({ query: 'value="Other"' }).then(({ body }) => {
      [testData.acquisitionMethod] = body.acquisitionMethods;
    });

    cy.then(() => {
      Array.from({ length: ORDERS_COUNT }, (_, index) => index + 1).forEach((index) => {
        Orders.createOrderViaApi({
          ...NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
          poNumber: getPoNumber(index),
          manualPo: true,
        }).then((order) => {
          testData.orderIds.push(order.id);

          OrderLines.createOrderLineViaApi(
            BasicOrderLine.getDefaultOrderLine({
              title: `AT_C2392_POLTitle_${index}_${getRandomPostfix()}`,
              purchaseOrderId: order.id,
              acquisitionMethod: testData.acquisitionMethod.id,
            }),
          );
        });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiOrdersOrdersView],
      );

      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    testData.orderIds.forEach((orderId) => Orders.deleteOrderViaApi(orderId));
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C2392 Orders: Can view orders and order lines and search style and position of pagination (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C2392'] },
    () => {
      // Step 1: Open an order from the Orders tab and check that it can not be edited via Actions
      Orders.selectOrderByPONumber(getPoNumber(1));
      OrderDetails.waitLoading();
      OrderDetails.expandActionsDropdown();
      OrderDetails.checkActionsMenuContent([COMMON_BUTTON_LABELS.EDIT], { shouldExist: false });

      // Step 2: Check filter options in the "Search & filter" pane of Orders
      Orders.assertFilterAccordions(Object.values(ORDER_FILTER_LABELS));

      // Step 3: Search for the orders from preconditions, the first page has 50 orders
      Orders.searchByParameter(ORDER_SEARCH_OPTIONS.PO_NUMBER, `${testData.poNumberPrefix}*`);
      Orders.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });

      // Step 4: Retrieve the remaining orders with "Next" button
      Orders.clickNextPage();
      Orders.assertResultsPage({
        rowsCount: LAST_PAGE_ROWS_COUNT,
        pagingText: LAST_PAGE_TEXT,
        isPreviousDisabled: false,
        isNextDisabled: true,
      });

      // Step 5: Return to the previous page with "Previous" button
      Orders.clickPreviousPage();
      Orders.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });

      // Step 6: Open an order line from the Order lines tab and check that it can not be edited via Actions
      Orders.selectOrderLines();
      OrderLines.waitLoading();
      OrderLines.selectOrderLineByPolNumber(`${getPoNumber(1)}-1`);
      OrderLineDetails.waitLoading();
      OrderLineDetails.expandActionsDropdown();
      OrderLineDetails.checActionsMenuContent([COMMON_BUTTON_LABELS.EDIT], { shouldExist: false });

      // Step 7: Check the Order lines tab is highlighted and filter options of Order lines
      Orders.verifyActiveBtnOrdersFilters('Order lines');
      OrderLines.assertFilterAccordions(Object.values(ORDER_LINE_FILTER_LABELS));

      // Step 8: Search for the order lines from preconditions, the first page has 50 order lines
      OrderLines.searchByParameter(
        ORDER_LINE_SEARCH_INDEX_LABELS.POL_NUMBER,
        `${testData.poNumberPrefix}*`,
      );
      OrderLines.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });

      // Step 9: Retrieve the remaining order lines with "Next" button
      OrderLines.clickNextPage();
      OrderLines.assertResultsPage({
        rowsCount: LAST_PAGE_ROWS_COUNT,
        pagingText: LAST_PAGE_TEXT,
        isPreviousDisabled: false,
        isNextDisabled: true,
      });

      // Step 10: Return to the previous page with "Previous" button
      OrderLines.clickPreviousPage();
      OrderLines.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });
    },
  );
});
