import {
  APPLICATION_NAMES,
  ORDER_STATUSES,
  RECEIVING_TITLE_FILTER_LABELS,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { ReceivingDetails, Receivings } from '../../support/fragments/receiving';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

const TITLES_COUNT = 55;
const FIRST_PAGE_TEXT = '1 - 50';
const LAST_PAGE_TEXT = '51 - 55';
const FIRST_PAGE_ROWS_COUNT = 50;
const LAST_PAGE_ROWS_COUNT = 5;

describe('Receiving', () => {
  let testData;

  before('Create test data and login', () => {
    const postfix = getRandomPostfix();

    testData = {
      organization: {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C2400_Organization_${postfix}`,
      },
      orderIds: [],
      getTitle: (index) => `AT_C2400_POLTitle_${String(index).padStart(2, '0')}_${postfix}`,
    };

    cy.clearLocalStorage();
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    cy.getAcquisitionMethodsApi({ query: 'value="Other"' }).then(({ body }) => {
      [testData.acquisitionMethod] = body.acquisitionMethods;
    });

    // One open order per PO line
    // each PO line creates one receiving title
    cy.then(() => {
      Array.from({ length: TITLES_COUNT }, (_, index) => index + 1).forEach((index) => {
        Orders.createOrderViaApi(
          NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        ).then((order) => {
          testData.orderIds.push(order.id);

          OrderLines.createOrderLineViaApi(
            BasicOrderLine.getDefaultOrderLine({
              title: testData.getTitle(index),
              purchaseOrderId: order.id,
              acquisitionMethod: testData.acquisitionMethod.id,
            }),
          );
          Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
        });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiReceivingView],
      );

      cy.login(testData.user.username, testData.user.password);
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      Receivings.waitLoading();
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    testData.orderIds.forEach((orderId) => Orders.deleteOrderViaApi(orderId));
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C2400 Receiving: View and search style and position of pagination (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C2400'] },
    () => {
      // Step 1: Find a title, open its details and check that it can not be edited
      Receivings.searchByParameter({ value: testData.getTitle(1) });
      Receivings.checkTitleInReceivingList(testData.getTitle(1));
      Receivings.selectFromResultsList(testData.getTitle(1));
      ReceivingDetails.verifyEditButtonAbsent();

      // Step 2: Check filter options in the "Search & filter" pane
      Receivings.assertFilterAccordions(Object.values(RECEIVING_TITLE_FILTER_LABELS));

      // Step 3: Retrieve the titles from preconditions by the test vendor, the first page has 50 titles
      // Reset the title search from step 1 first, otherwise it would narrow the results to one title
      Receivings.clearAllFilters();
      Receivings.filterByVendor(testData.organization.name);
      Receivings.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });

      // Step 4: Retrieve the remaining titles with "Next" button
      Receivings.clickNextPage();
      Receivings.assertResultsPage({
        rowsCount: LAST_PAGE_ROWS_COUNT,
        pagingText: LAST_PAGE_TEXT,
        isPreviousDisabled: false,
        isNextDisabled: true,
      });

      // Step 5: Return to the previous page with "Previous" button
      Receivings.clickPreviousPage();
      Receivings.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });

      // Step 6: Click "Reset all" button on "Search & filter" pane
      Receivings.clearAllFilters();
      Receivings.assertNoFiltersApplied();
    },
  );
});
