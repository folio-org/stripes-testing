import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  CURRENCY_CODES,
  ORDER_LINE_DISCOUNT_TYPES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { Budgets, FiscalYears, Funds, Ledgers } from '../../../support/fragments/finance';
import InventoryHoldings from '../../../support/fragments/inventory/holdings/inventoryHoldings';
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
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import AcquisitionUnits from '../../../support/fragments/settings/acquisitionUnits/acquisitionUnits';
import { Locations } from '../../../support/fragments/settings/tenant';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const centralCapabilitySets = [
      CapabilitySets.uiOrdersOrdersEdit,
      CapabilitySets.uiConsortiaSettingsSettingsNetworkOrderingView,
    ];
    const testData = {};

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C477551_Organization_${randomPostfix}`,
      };
      testData.polTitle = `AT_C477551_POL_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: location exists in Member tenant
      cy.setTenant(Affiliations.College);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College).then((location) => {
        testData.memberLocation = location;
      });
      cy.resetTenant();

      // Precondition 3: restricted by location "Fund A" with current budget and Member location in Central tenant
      FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
        testData.fiscalYear = fiscalYear;
        Ledgers.createViaApi({
          ...Ledgers.getDefaultLedger(),
          name: `AT_C477551_Ledger_${randomPostfix}`,
          fiscalYearOneId: fiscalYear.id,
        }).then((ledger) => {
          testData.ledger = ledger;
        });
      });
      cy.then(() => {
        Funds.createViaApi({
          ...Funds.getDefaultFund(),
          name: `AT_C477551_Fund_A_${randomPostfix}`,
          ledgerId: testData.ledger.id,
          restrictByLocations: true,
          locations: [{ locationId: testData.memberLocation.id, tenantId: Affiliations.College }],
        }).then(({ fund }) => {
          testData.fund = fund;
        });
      });
      cy.then(() => {
        Budgets.createViaApi({
          ...Budgets.getDefaultBudget(),
          name: `AT_C477551_Budget_A_${randomPostfix}`,
          allocated: 1000,
          fundId: testData.fund.id,
          fiscalYearId: testData.fiscalYear.id,
        }).then((budget) => {
          testData.budget = budget;
        });
      });

      // Preconditions 6-7: user with affiliations in Central and Member tenants and required capabilities in Central tenant
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
      });

      // Precondition 4: acquisition unit with all options checked, admin user and test user are added to it
      cy.getAdminUserId().then((adminUserId) => {
        testData.adminUserId = adminUserId;
      });
      cy.then(() => {
        AcquisitionUnits.createAcquisitionUnitViaApi(
          AcquisitionUnits.getDefaultAcquisitionUnit({
            name: `AT_C477551_AcquisitionUnit_${randomPostfix}`,
            protectRead: true,
          }),
        ).then((acquisitionUnit) => {
          testData.acquisitionUnit = acquisitionUnit;
          AcquisitionUnits.assignUserViaApi(testData.adminUserId, acquisitionUnit.id).then(
            (membershipId) => {
              testData.adminMembershipId = membershipId;
            },
          );
          AcquisitionUnits.assignUserViaApi(testData.user.userId, acquisitionUnit.id).then(
            (membershipId) => {
              testData.userMembershipId = membershipId;
            },
          );
        });
      });

      // Precondition 5: Pending order with the acquisition unit and one PO line (Fund A, Member location) in Central tenant
      Organizations.createOrganizationViaApi(testData.organization);
      cy.then(() => {
        Orders.createOrderViaApi({
          ...NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
          acqUnitIds: [testData.acquisitionUnit.id],
        }).then((order) => {
          testData.order = order;
        });
      });
      cy.getAcquisitionMethodsApi({
        query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE}"`,
      }).then(({ body }) => {
        testData.acquisitionMethodId = body.acquisitionMethods[0].id;
      });
      cy.then(() => {
        OrderLines.createOrderLineViaApi({
          ...BasicOrderLine.defaultOrderLine,
          purchaseOrderId: testData.order.id,
          titleOrPackage: testData.polTitle,
          acquisitionMethod: testData.acquisitionMethodId,
          cost: {
            listUnitPrice: 20,
            currency: CURRENCY_CODES.USD,
            discountType: ORDER_LINE_DISCOUNT_TYPES.PERCENTAGE,
            quantityPhysical: 1,
            poLineEstimatedPrice: 20,
          },
          fundDistribution: [{ fundId: testData.fund.id, code: testData.fund.code, value: 100 }],
          locations: [
            {
              locationId: testData.memberLocation.id,
              tenantId: Affiliations.College,
              quantity: 1,
              quantityPhysical: 1,
            },
          ],
          physical: {
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING,
            volumes: [],
          },
        }).then((orderLine) => {
          testData.orderLineId = orderLine.id;
        });
      });

      // Precondition 8: user is in "Orders" app with details pane opened for the order
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.ordersPath,
          waiter: Orders.waitLoading,
        });
        ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
        Orders.searchByParameter('PO number', testData.order.poNumber);
        Orders.selectFromResultsList(testData.order.poNumber);
        OrderDetails.waitLoading();
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);
      OrderLines.getOrderLineByIdViaApi(testData.orderLineId).then((orderLine) => {
        cy.setTenant(Affiliations.College);
        InventoryHoldings.deleteHoldingRecordByInstanceIdViaApi(orderLine.instanceId);
        cy.resetTenant();
        OrderLines.deleteOrderLineViaApi(testData.orderLineId, false);
        Orders.deleteOrderViaApi(testData.order.id, false);
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(orderLine.instanceId);
      });
      AcquisitionUnits.unAssignUserViaApi(testData.adminMembershipId);
      AcquisitionUnits.unAssignUserViaApi(testData.userMembershipId);
      AcquisitionUnits.deleteAcquisitionUnitViaApi(testData.acquisitionUnit.id, false);
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      Budgets.deleteViaApi(testData.budget.id, false);
      Funds.deleteFundViaApi(testData.fund.id, false);
      Ledgers.deleteLedgerViaApi(testData.ledger.id, false);
    });

    it(
      'C477551 ECS | Order with restricted fund, appropriate location and acquisition unit can be opened (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C477551', 'LOC'] },
      () => {
        // Step 1: Click on PO line record in "PO lines" accordion
        OrderLines.selectPOLInOrder();
        OrderLineDetails.waitLoading();
        OrderLines.verifyPOLDetailsIsOpened();
        InteractorsTools.checkNoErrorCallouts();

        // Step 2: Open order via "Back to PO" -> "Actions" -> "Open" -> "Submit"
        OrderLineDetails.backToOrderDetails();
        OrderDetails.waitLoading();
        OrderDetails.openOrder({ orderNumber: testData.order.poNumber });
        OrderDetails.checkOrderStatus(ORDER_STATUSES.OPEN);
      },
    );
  });
});
