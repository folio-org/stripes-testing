import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  APPLICATION_NAMES,
  ORDER_LINE_PAYMENT_STATUS,
  ORDER_LINE_PAYMENT_STATUSES_API,
  ORDER_STATUSES,
  POLINE_DETAILS_FIELDS,
  RECEIPT_STATUS_VIEW,
  RECEIVING_PIECE_FORM_FIELD_LABELS,
  RECEIVING_PIECE_FORMATS,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { Budgets, FiscalYears, Funds, Ledgers } from '../../../support/fragments/finance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import {
  BasicOrderLine,
  NewOrder,
  OrderDetails,
  OrderLineDetails,
  OrderLines,
  Orders,
} from '../../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import EditPieceModal from '../../../support/fragments/receiving/modals/editPieceModal';
import { ReceivingDetails, Receivings } from '../../../support/fragments/receiving';
import ReceivingStates from '../../../support/fragments/receiving/receivingStates';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import { Locations } from '../../../support/fragments/settings/tenant';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const centralCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiReceivingCreate,
      CapabilitySets.uiConsortiaSettingsSettingsNetworkOrderingView,
    ];
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryInstanceView,
      CapabilitySets.uiOrdersOrdersEdit,
      CapabilitySets.uiReceivingCreate,
    ];
    const testData = {};

    before('Create test data', () => {
      const postfix = getRandomPostfix();

      testData.orderLineTitle = `AT_C423420_OrderLine_${postfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C423420_Organization_${postfix}`,
      };
      testData.ledger = { ...Ledgers.getDefaultLedger(), name: `AT_C423420_Ledger_${postfix}` };
      testData.fund = {
        ...Funds.getDefaultFund(),
        name: `AT_C423420_Fund_${postfix}`,
        ledgerId: testData.ledger.id,
      };
      testData.budget = { ...Budgets.getDefaultBudget(), fundId: testData.fund.id, allocated: 100 };

      cy.clearLocalStorage();
      cy.resetTenant();
      cy.getAdminToken();

      // Precondition: Ongoing order with one PO line is created in the member tenant (college)
      cy.setTenant(Affiliations.College);
      Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
        testData.organization.id = organizationId;
      });
      FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
        Ledgers.createViaApi({ ...testData.ledger, fiscalYearOneId: fiscalYear.id });
        Funds.createViaApi(testData.fund);
        Budgets.createViaApi({ ...testData.budget, fiscalYearId: fiscalYear.id });
      });
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College).then((location) => {
        testData.location = location;
      });
      cy.getMaterialTypes({ limit: 1 }).then((materialType) => {
        testData.materialType = materialType;
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
      }).then(({ body }) => {
        testData.acquisitionMethod = body.acquisitionMethods[0];
      });

      cy.then(() => {
        const order = {
          ...NewOrder.getDefaultOngoingOrder({ vendorId: testData.organization.id }),
          approved: true,
          reEncumber: true,
        };
        const orderLine = BasicOrderLine.getDefaultOrderLine({
          title: testData.orderLineTitle,
          checkinItems: true,
          specialLocationId: testData.location.id,
          specialMaterialTypeId: testData.materialType.id,
          acquisitionMethod: testData.acquisitionMethod.id,
          listUnitPrice: 10,
          poLineEstimatedPrice: 10,
          paymentStatus: ORDER_LINE_PAYMENT_STATUSES_API.PAYMENT_NOT_REQUIRED,
          fundDistribution: [
            {
              code: testData.fund.code,
              fundId: testData.fund.id,
              distributionType: 'percentage',
              value: 100,
            },
          ],
        });

        Orders.createOrderViaApi(order).then((createdOrder) => {
          testData.order = createdOrder;
          orderLine.purchaseOrderId = createdOrder.id;
          OrderLines.createOrderLineViaApi(orderLine);
          // Precondition: the order is moved to "Open" status
          Orders.updateOrderViaApi({ ...createdOrder, workflowStatus: ORDER_STATUSES.OPEN });
        });
      });
      cy.resetTenant();

      // Precondition: user is created in central tenant and affiliated with the member tenant
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      // Precondition: user is logged in the member tenant, in "Orders" app with search results
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password);
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();
        Orders.searchByParameter('PO number', testData.order.poNumber);
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);

      cy.setTenant(Affiliations.College);
      Orders.deleteOrderViaApi(testData.order.id, false);
      InventoryInstances.deleteFullInstancesByTitleViaApi(testData.orderLineTitle);
      Budgets.deleteViaApi(testData.budget.id, false);
      Funds.deleteFundViaApi(testData.fund.id, false);
      Ledgers.deleteLedgerViaApi(testData.ledger.id, false);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
    });

    it(
      'C423420 ECS | Receipt ongoing PO line status remains “Ongoing” after receiving in member tenant (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C423420'] },
      () => {
        const poLineInformation = [
          { key: POLINE_DETAILS_FIELDS.RECEIPT_STATUS, value: RECEIPT_STATUS_VIEW.ONGOING },
          {
            key: POLINE_DETAILS_FIELDS.PAYMENT_STATUS,
            value: ORDER_LINE_PAYMENT_STATUS.PAYMENT_NOT_REQUIRED,
          },
        ];

        // Step 1: Click on order record to open PO details pane
        Orders.selectFromResultsList(testData.order.poNumber);
        OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);

        // Step 2: Click PO line record in "PO lines" accordion
        OrderDetails.openPolDetails(testData.orderLineTitle);
        OrderLineDetails.checkOrderLineDetails({ poLineInformation });

        // Step 3: Click "Actions" button on "PO Line details" pane and select "Receive" option
        OrderLines.receiveOrderLinesViaActions();
        Receivings.checkTitleInReceivingList(testData.orderLineTitle);

        // Step 4: Click title from PO line record in the table on "Receiving" pane
        Receivings.selectFromResultsList(testData.orderLineTitle);
        ReceivingDetails.checkTitlePaneIsDisplayed(testData.orderLineTitle);
        ReceivingDetails.verifyExpectedRecordsCount(0);
        ReceivingDetails.verifyReceivedRecordsCount(0);
        ReceivingDetails.verifyUnreceivableRecordsCount(0);

        // Step 5: Click "Actions" button in "Expected" accordion and select "Add piece" option
        Receivings.addPieceInActions();
        EditPieceModal.waitLoading();
        EditPieceModal.checkFieldsConditions([
          {
            label: RECEIVING_PIECE_FORM_FIELD_LABELS.PIECE_FORMAT,
            conditions: { checkedOptionText: RECEIVING_PIECE_FORMATS.PHYSICAL },
          },
        ]);
        EditPieceModal.verifySelectedHolding(testData.location.name);

        // Step 6: Select same holding as in related POL
        EditPieceModal.selectHolding(testData.location.name);
        EditPieceModal.verifySelectedHolding(testData.location.name);

        // Step 7: Select "Quick receive" option from actions menu next to "Save & close" button
        EditPieceModal.openActionsMenu();
        EditPieceModal.clickQuickReceiveButton({ keepHoldings: false });
        InteractorsTools.checkCalloutMessage(ReceivingStates.pieceSavedSuccessfully);
        ReceivingDetails.verifyExpectedRecordsCount(0);
        ReceivingDetails.verifyReceivedRecordsCount(1);

        // Step 8: Click "<PO line number>" link in "POL details" accordion on "<Title name>" pane
        ReceivingDetails.openOrderLineDetails();
        OrderLineDetails.checkOrderLineDetails({ poLineInformation });
      },
    );
  });
});
