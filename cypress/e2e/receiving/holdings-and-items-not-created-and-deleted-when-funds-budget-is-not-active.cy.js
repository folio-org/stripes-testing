import {
  APPLICATION_NAMES,
  BUDGET_STATUSES,
  FUND_DISTRIBUTION_TYPES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  POLINE_DETAILS_FIELDS,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { Budgets, FiscalYears, Funds, Ledgers } from '../../support/fragments/finance';
import InventoryInstance from '../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import {
  BasicOrderLine,
  NewOrder,
  OrderLineDetails,
  OrderLines,
  Orders,
} from '../../support/fragments/orders';
import SelectLocationModal from '../../support/fragments/orders/modals/selectLocationModal';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { ReceivingDetails, Receivings } from '../../support/fragments/receiving';
import DeletePieceModal from '../../support/fragments/receiving/modals/deletePieceModal';
import EditPieceModal from '../../support/fragments/receiving/modals/editPieceModal';
import ReceivingStates from '../../support/fragments/receiving/receivingStates';
import MaterialTypes from '../../support/fragments/settings/inventory/materialTypes';
import Locations from '../../support/fragments/settings/tenant/location-setup/locations';
import TopMenu from '../../support/fragments/topMenu';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import InteractorsTools from '../../support/utils/interactorsTools';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Receiving', () => {
  const FUND_BUDGET_AMOUNT = 100;
  const POL_TOTAL_COST = 50;
  const POL_QUANTITY = 2;
  const expectedAmount = '$50.00';
  let testData;

  before('Create test data', () => {
    const postfix = getRandomPostfix();

    testData = {
      organization: {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C1250460_Organization_${postfix}`,
        code: `AT_C1250460_${postfix}`,
      },
      ledger: {
        ...Ledgers.getDefaultLedger(),
        name: `AT_C1250460_Ledger_${postfix}`,
        code: `AT_C1250460_${postfix}`,
      },
      fund: {
        ...Funds.getDefaultFund(),
        name: `AT_C1250460_Fund_${postfix}`,
        code: `AT_C1250460_${postfix}`,
      },
      instanceTitle: `AT_C1250460_FolioInstance_${postfix}`,
    };

    cy.getAdminToken();

    // Precondition 1: Active Fiscal Year includes the current date
    FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
      testData.fiscalYear = fiscalYear;

      // Precondition 2: Active Ledger related to the Fiscal year
      Ledgers.createViaApi({ ...testData.ledger, fiscalYearOneId: fiscalYear.id });

      // Precondition 3: Active Fund A with a $100 current budget
      Funds.createViaApi({ ...testData.fund, ledgerId: testData.ledger.id });
      testData.budget = {
        ...Budgets.getDefaultBudget(),
        fiscalYearId: fiscalYear.id,
        fundId: testData.fund.id,
        allocated: FUND_BUDGET_AMOUNT,
      };
      Budgets.createViaApi(testData.budget);
    });

    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    MaterialTypes.getMaterialTypesViaApi().then(({ mtypes }) => {
      testData.materialType = mtypes[0];
    });
    cy.getAcquisitionMethodsApi().then(({ body }) => {
      testData.acquisitionMethod = body.acquisitionMethods[0];
    });
    Locations.getViaApiAnyDefault(3).then((locations) => {
      [testData.firstLocation, testData.secondLocation, testData.newHoldingLocation] = locations;
    });

    // Precondition 4: Open order with one PO line (Synchronized, two locations with quantity 1, $50, Fund A, Instance, Holdings, Item)
    cy.then(() => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
      ).then((order) => {
        testData.order = order;

        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.getDefaultOrderLine({
            title: testData.instanceTitle,
            purchaseOrderId: order.id,
            acquisitionMethod: testData.acquisitionMethod.id,
            specialLocationId: testData.firstLocation.id,
            specialMaterialTypeId: testData.materialType.id,
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
            listUnitPrice: POL_TOTAL_COST / POL_QUANTITY,
            quantity: POL_QUANTITY,
            fundDistribution: [
              {
                code: testData.fund.code,
                fundId: testData.fund.id,
                distributionType: FUND_DISTRIBUTION_TYPES.PERCENTAGE,
                value: 100,
              },
            ],
          }),
          locations: [testData.firstLocation, testData.secondLocation].map(({ id }) => ({
            locationId: id,
            quantity: 1,
            quantityPhysical: 1,
          })),
        });
        Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
      });
    });

    // Precondition 5: Fund A's budget is set to "Inactive"
    cy.then(() => {
      Budgets.getBudgetByIdViaApi(testData.budget.id).then((budget) => {
        Budgets.updateBudgetViaApi({ ...budget, budgetStatus: BUDGET_STATUSES.INACTIVE });
      });
    });

    // Precondition 6: User with the required capability sets is logged in
    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [
          CapabilitySets.uiOrdersOrdersView,
          CapabilitySets.uiReceivingEdit,
          CapabilitySets.uiInventoryInstanceView,
        ],
      );
    });

    // Precondition 7: User is in "Receiving" app
    cy.then(() => {
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.receivingPath,
        waiter: Receivings.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken(false);
    // The order cannot be deleted while the budget of its fund is not active
    Budgets.getBudgetByIdViaApi(testData.budget.id).then((budget) => {
      Budgets.updateBudgetViaApi({ ...budget, budgetStatus: BUDGET_STATUSES.ACTIVE });
    });
    Orders.deleteOrderViaApi(testData.order.id, false);
    InventoryInstances.deleteFullInstancesByTitleViaApi(testData.instanceTitle);
    Budgets.deleteViaApi(testData.budget.id, false);
    Funds.deleteFundViaApi(testData.fund.id, false);
    Ledgers.deleteLedgerViaApi(testData.ledger.id, false);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    "C1250460 Holdings and items are not created and deleted when Fund's budget is not Active (thunderjet)",
    { tags: ['criticalPath', 'thunderjet', 'C1250460'] },
    () => {
      // Step 1: Search for the Title related to the POL from Preconditions and click on it
      Receivings.searchByParameter({ value: testData.instanceTitle });
      Receivings.selectFromResultsList(testData.instanceTitle);
      ReceivingDetails.verifyExpectedRecordsCount(2);

      // Step 2: Click "Actions" button in the "Expected" accordion and select "Add piece" option
      Receivings.addPieceInActions();
      EditPieceModal.waitLoading();

      // Step 3: Check "Create item" checkbox and select "Quick receive" option from the dropdown next to "Save & close"
      EditPieceModal.checkCreateItemCheckbox();
      EditPieceModal.selectHolding(testData.firstLocation.name);
      EditPieceModal.openActionsMenu();
      EditPieceModal.clickQuickReceiveButton({ peiceReceived: false, keepHoldings: false });
      InteractorsTools.checkCalloutErrorMessage(ReceivingStates.pieceNotSaved);
      InteractorsTools.closeCalloutMessage();
      EditPieceModal.waitLoading();

      // Step 4: Close "Add piece" form
      EditPieceModal.clickCancelButton();
      ReceivingDetails.verifyExpectedRecordsCount(2);

      // Step 5: Click on the "Title name" link above the "Title information" accordion
      ReceivingDetails.openInstanceDetails();
      InventoryInstance.checkInstanceTitle(testData.instanceTitle);
      InventoryInstance.verifyHoldingsAccordionsCount(2);
      InventoryInstance.checkHoldingTitle({ title: testData.firstLocation.name, count: 1 });
      InventoryInstance.checkHoldingTitle({ title: testData.secondLocation.name, count: 1 });

      // Step 6: Navigate back to Title from Preconditions in "Receiving" app and open "Add piece" form
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      Receivings.searchByParameter({ value: testData.instanceTitle });
      Receivings.selectFromResultsList(testData.instanceTitle);
      Receivings.addPieceInActions();
      EditPieceModal.waitLoading();

      // Step 7: Create a new holding and select "Unreceivable" option from the dropdown next to "Save & close"
      EditPieceModal.clickCreateNewholdingsForLocation();
      SelectLocationModal.selectLocation(testData.newHoldingLocation.name);
      EditPieceModal.openActionsMenu();
      EditPieceModal.clickUnreceivableButton(false);
      InteractorsTools.checkCalloutErrorMessage(ReceivingStates.pieceNotSaved);
      InteractorsTools.closeCalloutMessage();
      EditPieceModal.waitLoading();

      // Step 8: Close "Add piece" form
      EditPieceModal.clickCancelButton();
      ReceivingDetails.verifyExpectedRecordsCount(2);

      // Step 9: Click on the "Title name" link above the "Title information" accordion
      ReceivingDetails.openInstanceDetails();
      InventoryInstance.checkInstanceTitle(testData.instanceTitle);
      InventoryInstance.verifyHoldingsAccordionsCount(2);
      InventoryInstance.checkHoldingTitle({ title: testData.firstLocation.name, count: 1 });
      InventoryInstance.checkHoldingTitle({ title: testData.secondLocation.name, count: 1 });

      // Step 10: Navigate back to Title, open any piece, select "Delete" option and click "Delete Holdings and Item"
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      Receivings.searchByParameter({ value: testData.instanceTitle });
      Receivings.selectFromResultsList(testData.instanceTitle);
      ReceivingDetails.openEditPieceModal();
      EditPieceModal.openActionsMenu();
      EditPieceModal.clickDeleteButton();
      DeletePieceModal.clickDeleteHoldingsButton({ pieceDeleted: false });
      InteractorsTools.checkCalloutErrorMessage(ReceivingStates.pieceNotDeleted);
      InteractorsTools.closeCalloutMessage();
      ReceivingDetails.verifyExpectedRecordsCount(2);

      // Step 11: Click on any piece record, select "Delete" option and click "Delete Item"
      ReceivingDetails.openEditPieceModal();
      EditPieceModal.openActionsMenu();
      EditPieceModal.clickDeleteButton();
      DeletePieceModal.clickDeleteItemButton({ pieceDeleted: false });
      InteractorsTools.checkCalloutErrorMessage(ReceivingStates.pieceNotDeleted);
      InteractorsTools.closeCalloutMessage();
      ReceivingDetails.verifyExpectedRecordsCount(2);

      // Step 12: Click on the "Title name" link above the "Title information" accordion
      ReceivingDetails.openInstanceDetails();
      InventoryInstance.checkInstanceTitle(testData.instanceTitle);
      InventoryInstance.verifyHoldingsAccordionsCount(2);
      InventoryInstance.checkHoldingTitle({ title: testData.firstLocation.name, count: 1 });
      InventoryInstance.checkHoldingTitle({ title: testData.secondLocation.name, count: 1 });

      // Step 13: Click on the PO line link in the "Acquisitions" accordion
      InventoryInstance.openPolFromAcquisitionsAccordion();
      OrderLineDetails.checkOrderLineDetails({
        costDetails: [
          { key: POLINE_DETAILS_FIELDS.QUANTITY_PHYSICAL, value: String(POL_QUANTITY) },
          { key: POLINE_DETAILS_FIELDS.ESTIMATED_PRICE, value: expectedAmount },
        ],
      });
      OrderLineDetails.checkFundDistibutionTableContent([
        {
          name: testData.fund.name,
          amount: expectedAmount,
          initialEncumbrance: expectedAmount,
          currentEncumbrance: expectedAmount,
        },
      ]);
    },
  );
});
