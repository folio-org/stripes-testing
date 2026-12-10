import {
  APPLICATION_NAMES,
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
  const expectedAmount = '$100.00';
  let testData;

  before('Create test data', () => {
    const postfix = getRandomPostfix();

    testData = {
      organization: {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C1250459_Organization_${postfix}`,
        code: `AT_C1250459_${postfix}`,
      },
      ledger: {
        ...Ledgers.getDefaultLedger(),
        name: `AT_C1250459_Ledger_${postfix}`,
        code: `AT_C1250459_${postfix}`,
        // "Enforce all budget encumbrance limits" option is active
        restrictEncumbrance: true,
      },
      fund: {
        ...Funds.getDefaultFund(),
        name: `AT_C1250459_Fund_${postfix}`,
        code: `AT_C1250459_${postfix}`,
      },
      instanceTitle: `AT_C1250459_FolioInstance_${postfix}`,
    };

    cy.getAdminToken();

    // Precondition 1: Active Fiscal Year includes the current date
    FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
      testData.fiscalYear = fiscalYear;

      // Precondition 2: Active Ledger related to the Fiscal year with "Enforce all budget encumbrance limits" active
      Ledgers.createViaApi({ ...testData.ledger, fiscalYearOneId: fiscalYear.id });

      // Precondition 3: Active Fund A with a $100 budget and 100% allowable limits
      Funds.createViaApi({ ...testData.fund, ledgerId: testData.ledger.id });
      testData.budget = {
        ...Budgets.getDefaultBudget(),
        fiscalYearId: fiscalYear.id,
        fundId: testData.fund.id,
        allocated: FUND_BUDGET_AMOUNT,
        allowableEncumbrance: 100,
        allowableExpenditure: 100,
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
    Locations.getViaApiAnyDefault(2).then((locations) => {
      testData.location = locations[0];
      testData.anotherLocation = locations[1];
    });

    // Precondition 4: Open order with one PO line (Synchronized, quantity 1, $100, Fund A, Instance, Holdings, Item)
    cy.then(() => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
      ).then((order) => {
        testData.order = order;

        OrderLines.createOrderLineViaApi(
          BasicOrderLine.getDefaultOrderLine({
            title: testData.instanceTitle,
            purchaseOrderId: order.id,
            acquisitionMethod: testData.acquisitionMethod.id,
            specialLocationId: testData.location.id,
            specialMaterialTypeId: testData.materialType.id,
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
            listUnitPrice: FUND_BUDGET_AMOUNT,
            quantity: 1,
            fundDistribution: [
              {
                code: testData.fund.code,
                fundId: testData.fund.id,
                distributionType: FUND_DISTRIBUTION_TYPES.PERCENTAGE,
                value: 100,
              },
            ],
          }),
        );
        Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
      });
    });

    // Precondition 5: User with the required capability sets is logged in
    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [
          CapabilitySets.uiInventoryInstanceView,
          CapabilitySets.uiOrdersOrdersView,
          CapabilitySets.uiReceivingEdit,
        ],
      );
    });

    // Precondition 6: User is in "Receiving" app
    cy.then(() => {
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.receivingPath,
        waiter: Receivings.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken(false);
    Orders.deleteOrderViaApi(testData.order.id, false);
    InventoryInstances.deleteFullInstancesByTitleViaApi(testData.instanceTitle);
    Budgets.deleteViaApi(testData.budget.id, false);
    Funds.deleteFundViaApi(testData.fund.id, false);
    Ledgers.deleteLedgerViaApi(testData.ledger.id, false);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C1250459 Holdings and items are not created when adding a piece if the encumbrance limits do not allow the operation (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C1250459'] },
    () => {
      // Step 1: Search for the Title related to the POL from Preconditions and click on it
      Receivings.searchByParameter({ value: testData.instanceTitle });
      Receivings.selectFromResultsList(testData.instanceTitle);
      ReceivingDetails.verifyExpectedRecordsCount(1);

      // Step 2: Click "Actions" button in the "Expected" accordion and select "Add piece" option
      Receivings.addPieceInActions();
      EditPieceModal.waitLoading();

      // Step 3: Check "Create item" checkbox and click "Save & close" button
      EditPieceModal.checkCreateItemCheckbox();
      EditPieceModal.clickSaveAndCloseButton({ pieceSaved: false });
      InteractorsTools.checkCalloutErrorMessage(ReceivingStates.pieceNotSaved);
      InteractorsTools.closeCalloutMessage();
      EditPieceModal.waitLoading();

      // Step 4: Close "Add piece" form
      EditPieceModal.clickCancelButton();
      ReceivingDetails.verifyExpectedRecordsCount(1);

      // Step 5: Click on the "Title name" link above the "Title information" accordion
      ReceivingDetails.openInstanceDetails();
      InventoryInstance.checkInstanceTitle(testData.instanceTitle);
      InventoryInstance.verifyHoldingsAccordionsCount(1);
      InventoryInstance.checkHoldingTitle({ title: testData.location.name, count: 1 });

      // Step 6: Navigate back to Title from Preconditions in "Receiving" app and open "Add piece" form
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      Receivings.searchByParameter({ value: testData.instanceTitle });
      Receivings.selectFromResultsList(testData.instanceTitle);
      Receivings.addPieceInActions();
      EditPieceModal.waitLoading();

      // Step 7: Check "Create item", create new holdings for a location different from the PO line one and save
      EditPieceModal.checkCreateItemCheckbox();
      EditPieceModal.clickCreateNewholdingsForLocation();
      SelectLocationModal.selectLocation(testData.anotherLocation.name);
      EditPieceModal.clickSaveAndCloseButton({ pieceSaved: false });
      InteractorsTools.checkCalloutErrorMessage(ReceivingStates.pieceNotSaved);
      InteractorsTools.closeCalloutMessage();
      EditPieceModal.waitLoading();

      // Step 8: Close "Add piece" form
      EditPieceModal.clickCancelButton();
      ReceivingDetails.verifyExpectedRecordsCount(1);

      // Step 9: Click on the "Title name" link above the "Title information" accordion
      ReceivingDetails.openInstanceDetails();
      InventoryInstance.checkInstanceTitle(testData.instanceTitle);
      InventoryInstance.verifyHoldingsAccordionsCount(1);
      InventoryInstance.checkHoldingTitle({ title: testData.location.name, count: 1 });

      // Step 10: Click on the PO line link in the "Acquisitions" accordion
      InventoryInstance.openPolFromAcquisitionsAccordion();
      OrderLineDetails.checkOrderLineDetails({
        costDetails: [
          { key: POLINE_DETAILS_FIELDS.QUANTITY_PHYSICAL, value: '1' },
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
