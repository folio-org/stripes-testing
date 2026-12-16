import moment from 'moment';

import {
  ORDER_LINE_EXPORT_CSV_FIELDS,
  ORDER_SEARCH_OPTIONS,
  ORDER_STATUSES,
  ORDER_EXPORT_CSV_FIELDS,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../../support/fragments/orders';
import ExportSettingsModal from '../../../support/fragments/orders/modals/exportSettingsModal';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Export', () => {
    const exchangeRate = 4;
    const exportedFileName = `order-export-${moment().format('YYYY-MM-DD')}-*`;
    let testData;

    before('Create test data', () => {
      testData = {
        organization: {
          ...NewOrganization.getDefaultOrganization(),
          name: `AT_C440125_Organization_${getRandomPostfix()}`,
        },
      };

      cy.getAdminToken();
      cy.getAcquisitionMethodsApi({ limit: 1 }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });
      Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
        testData.organization.id = organizationId;

        Orders.createOrderViaApi(NewOrder.getDefaultOrder({ vendorId: organizationId })).then(
          (order) => {
            testData.order = order;

            const orderLine = BasicOrderLine.getDefaultOrderLine({
              title: `AT_C440125_POLTitle_${getRandomPostfix()}`,
              currency: 'UAH',
              acquisitionMethod: testData.acquisitionMethod.id,
              purchaseOrderId: order.id,
            });

            OrderLines.createOrderLineViaApi({
              ...orderLine,
              cost: { ...orderLine.cost, exchangeRate },
            }).then((createdOrderLine) => {
              testData.orderLine = createdOrderLine;
              Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
            });
          },
        );
      });

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;

        cy.assignCapabilitiesToExistingUser(
          testData.user.userId,
          [],
          [CapabilitySets.uiOrdersOrdersView, CapabilitySets.uiOrdersOrderExportCsvExecute],
        );

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.ordersPath,
          waiter: Orders.waitLoading,
        });
        Orders.searchByParameter(ORDER_SEARCH_OPTIONS.PO_NUMBER, testData.order.poNumber);
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      FileManager.deleteFilesFromDownloadsByMask(`${exportedFileName}.csv`);
      Orders.deleteOrderViaApi(testData.order.id);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      'C440125 "Exchange rate" field is added to .csv export file (thunderjet)',
      { tags: ['criticalPath', 'thunderjet', 'C440125'] },
      () => {
        // Step 1: Click "Actions" button on "Orders" pane and select "Export results (CSV)" option
        Orders.clickExportResultsToCsvButton();

        // Step 2: Click radio button to activate "POL fields to export" dropdown field
        ExportSettingsModal.checkExportSelectedPolFieldsRadioButton();
        ExportSettingsModal.verifyPolFieldsDropdownDisabled(false);

        // Step 3: Specify "POL fields to export" dropdown field with "Exchange rate" value
        ExportSettingsModal.selectOrderLineFieldsToExport(
          ORDER_LINE_EXPORT_CSV_FIELDS.EXCHANGE_RATE,
        );
        ExportSettingsModal.verifySelectedPolFields([ORDER_LINE_EXPORT_CSV_FIELDS.EXCHANGE_RATE]);

        // Step 4: Click "Export" button
        ExportSettingsModal.clickExportButton();
        Orders.waitLoading();

        // Step 5: Open downloaded .csv file and verify "Exchange rate" results are present
        Orders.verifyHeaderAndValuesInCsvFileByIdentifier(
          exportedFileName,
          ORDER_EXPORT_CSV_FIELDS.PO_NUMBER,
          Number(testData.order.poNumber),
          [{ header: ORDER_LINE_EXPORT_CSV_FIELDS.EXCHANGE_RATE, value: exchangeRate }],
        );

        // Remove earlier downloaded file
        FileManager.deleteFilesFromDownloadsByMask(`${exportedFileName}.csv`);

        // Step 6: Go back to "Orders" pane, click "Actions" and select "Export results (CSV)"
        Orders.clickExportResultsToCsvButton();

        // Step 7: Leave radio buttons with "All" value and click "Export" button
        ExportSettingsModal.clickExportButton();
        Orders.waitLoading();

        // Step 8: Open downloaded .csv file and verify "Exchange rate" results are present
        Orders.verifyHeaderAndValuesInCsvFileByIdentifier(
          exportedFileName,
          ORDER_EXPORT_CSV_FIELDS.PO_NUMBER,
          Number(testData.order.poNumber),
          [{ header: ORDER_LINE_EXPORT_CSV_FIELDS.EXCHANGE_RATE, value: exchangeRate }],
        );
      },
    );
  });
});
