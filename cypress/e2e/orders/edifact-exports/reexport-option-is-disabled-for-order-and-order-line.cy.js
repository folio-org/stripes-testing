import moment from 'moment';

import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  ORDER_SYSTEM_CLOSING_REASONS,
  ORDER_VIEW_FIELD_LABELS,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { ExportManagerSearchPane } from '../../../support/fragments/exportManager';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderLineDetails,
  Orders,
} from '../../../support/fragments/orders';
import {
  Integrations,
  NewOrganization,
  Organizations,
} from '../../../support/fragments/organizations';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Export in EDIFACT format', () => {
    const organization = NewOrganization.getDefaultOrganization({ accounts: 1 });
    organization.name = `AT_C365612_Organization_${getRandomPostfix()}`;
    organization.accounts[0].paymentMethod = 'EFT';
    const testData = {
      organization,
      integration: {},
      orders: {},
    };

    const createOrderWithLine = ({ key, order, titleSuffix, automaticExport, status }) => {
      Orders.createOrderWithOrderLineViaApi(
        order,
        BasicOrderLine.getDefaultOrderLine({
          title: `AT_C365612_POLTitle_${titleSuffix}_${getRandomPostfix()}`,
          acquisitionMethod: testData.acquisitionMethod.id,
          automaticExport,
          vendorAccount: testData.organization.accounts[0].accountNo,
        }),
      ).then((createdOrder) => {
        testData.orders[key] = createdOrder;

        if (status !== ORDER_STATUSES.PENDING) {
          Orders.updateOrderViaApi({ ...createdOrder, workflowStatus: ORDER_STATUSES.OPEN });
        }
        if (status === ORDER_STATUSES.CLOSED) {
          Orders.updateOrderViaApi({
            ...createdOrder,
            workflowStatus: ORDER_STATUSES.CLOSED,
            closeReason: { reason: ORDER_SYSTEM_CLOSING_REASONS.COMPLETE },
          });
        }
      });
    };

    before('Create test data', () => {
      const scheduleTime = moment().add(1, 'minute').utc().format('HH:mm:ss');

      cy.getAdminToken();
      Organizations.createOrganizationViaApi(testData.organization);
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE}"`,
      }).then(({ body: { acquisitionMethods } }) => {
        testData.acquisitionMethod = acquisitionMethods.find(
          ({ value }) => value === ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE,
        );
      });

      cy.then(() => {
        // Precondition #1: integration with scheduled export
        testData.integration = Integrations.getDefaultIntegration({
          integrationName: `AT_C365612_Integration_${getRandomPostfix()}`,
          vendorId: testData.organization.id,
          acqMethodId: testData.acquisitionMethod.id,
          accountNoList: [testData.organization.accounts[0].accountNo],
          ediFtp: { ftpConnMode: 'Passive', ftpPort: '21' },
          scheduleTime,
        });
        Integrations.createIntegrationViaApi(testData.integration);

        // Precondition #2: closed one-time order with disabled "Manual" option
        createOrderWithLine({
          key: 'closed',
          order: NewOrder.getDefaultOrder({ vendorId: testData.organization.id, manualPo: false }),
          titleSuffix: 'Closed',
          automaticExport: true,
          status: ORDER_STATUSES.CLOSED,
        });
        // Precondition #3: open ongoing order with enabled "Manual" option
        createOrderWithLine({
          key: 'manual',
          order: {
            ...NewOrder.getDefaultOngoingOrder({ vendorId: testData.organization.id }),
            manualPo: true,
          },
          titleSuffix: 'Manual',
          automaticExport: false,
          status: ORDER_STATUSES.OPEN,
        });
        // Precondition #4: pending one-time order with disabled "Manual" option
        createOrderWithLine({
          key: 'pending',
          order: NewOrder.getDefaultOrder({ vendorId: testData.organization.id, manualPo: false }),
          titleSuffix: 'Pending',
          automaticExport: true,
          status: ORDER_STATUSES.PENDING,
        });
      });

      // Wait for the scheduled export job to be created
      cy.wait(70_000);

      // Precondition #5: rerun the export job in "Export manager" app
      cy.loginAsAdmin({
        path: TopMenu.exportManagerOrganizationsPath,
        waiter: ExportManagerSearchPane.waitLoading,
      });
      ExportManagerSearchPane.selectOrganizationsSearch();
      cy.then(() => {
        ExportManagerSearchPane.selectExportMethod(testData.integration.integrationName);
        ExportManagerSearchPane.selectJobByIntegrationInList(testData.integration.integrationName);
      });
      ExportManagerSearchPane.rerunJob();

      // Precondition #6: never exported open ongoing order created after the job was run
      cy.getAdminToken();
      cy.then(() => {
        createOrderWithLine({
          key: 'neverExported',
          order: {
            ...NewOrder.getDefaultOngoingOrder({ vendorId: testData.organization.id }),
            manualPo: false,
          },
          titleSuffix: 'NeverExported',
          automaticExport: true,
          status: ORDER_STATUSES.OPEN,
        });
      });

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;

        cy.assignCapabilitiesToExistingUser(
          testData.user.userId,
          [],
          [CapabilitySets.uiOrdersOrdersEdit],
        );

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.ordersPath,
          waiter: Orders.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Object.values(testData.orders).forEach(({ id }) => Orders.deleteOrderViaApi(id));
      Integrations.deleteIntegrationViaApi(testData.integration.id);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      if (testData.user) {
        Users.deleteViaApi(testData.user.userId);
      }
    });

    it(
      'C365612 "Reexport" option is disabled in action menu for Order and Order line (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C365612'] },
      () => {
        // Step 1: Click "Orders" toggle on "Search & filter" pane
        Orders.waitLoading();

        // Step 2: Search for closed order from Preconditions item #2 and click on it
        Orders.selectOrderByPONumber(testData.orders.closed.poNumber);

        // Step 3: Click "Actions" button on "Purchase order" pane, "Reexport" option is disabled
        OrderDetails.checkReexportOptionDisabled();

        // Step 4: Click on PO line in "PO lines" accordion
        OrderDetails.selectPOLInOrder();
        OrderLineDetails.waitLoading();

        // Step 5: Click "Actions" button on "PO Line details" pane, "Reexport" option is disabled
        OrderLineDetails.checkReexportOptionDisabled();

        // Step 6: Search for order from Preconditions item #3 and click on it
        Orders.selectOrderByPONumber(testData.orders.manual.poNumber);
        OrderDetails.checkOrderDetails({
          orderInformation: [
            {
              key: ORDER_VIEW_FIELD_LABELS.MANUAL,
              value: { checked: true, disabled: true },
              checkbox: true,
            },
          ],
        });

        // Step 7: Click "Actions" button on "Purchase order" pane, "Reexport" option is disabled
        OrderDetails.checkReexportOptionDisabled();

        // Step 8: Click on PO line in "PO lines" accordion
        OrderDetails.selectPOLInOrder();
        OrderLineDetails.waitLoading();

        // Step 9: Click "Actions" button on "PO Line details" pane, "Reexport" option is disabled
        OrderLineDetails.checkReexportOptionDisabled();

        // Step 10: Search for pending order from Preconditions item #4 and click on it
        Orders.selectOrderByPONumber(testData.orders.pending.poNumber);

        // Step 11: Click "Actions" button on "Purchase order" pane, "Reexport" option is disabled
        OrderDetails.checkReexportOptionDisabled();

        // Step 12: Click on PO line in "PO lines" accordion
        OrderDetails.selectPOLInOrder();
        OrderLineDetails.waitLoading();

        // Step 13: Click "Actions" button on "PO Line details" pane, "Reexport" option is disabled
        OrderLineDetails.checkReexportOptionDisabled();

        // Step 14: Search for order from Preconditions item #6 and click on it
        Orders.selectOrderByPONumber(testData.orders.neverExported.poNumber);

        // Step 15: Click "Actions" button on "Purchase order" pane, "Reexport" option is disabled
        OrderDetails.checkReexportOptionDisabled();

        // Step 16: Click on PO line in "PO lines" accordion
        OrderDetails.selectPOLInOrder();
        OrderLineDetails.waitLoading();

        // Step 17: Click "Actions" button on "PO Line details" pane, "Reexport" option is disabled
        OrderLineDetails.checkReexportOptionDisabled();
      },
    );
  });
});
