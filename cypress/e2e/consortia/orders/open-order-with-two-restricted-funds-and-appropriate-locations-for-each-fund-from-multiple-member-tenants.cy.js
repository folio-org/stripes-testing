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
    const memberCapabilitySets = [CapabilitySets.uiOrdersOrdersEdit];
    const memberTenants = [Affiliations.College, Affiliations.University];
    const testData = { funds: [], budgets: [], memberLocations: [] };

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C477548_Organization_${randomPostfix}`,
      };
      testData.order = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });
      testData.polTitle = `AT_C477548_POL_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: location exists in each of two Member tenants
      memberTenants.forEach((memberTenant) => {
        cy.setTenant(memberTenant);
        Locations.getOrCreateTenantLocationViaApi(memberTenant).then((location) => {
          testData.memberLocations.push(location);
        });
      });
      cy.resetTenant();

      // Preconditions 3-4: "Fund A" and "Fund B" restricted by location, each to a location from its own Member tenant, with current budgets
      FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
        testData.fiscalYear = fiscalYear;
        Ledgers.createViaApi({
          ...Ledgers.getDefaultLedger(),
          name: `AT_C477548_Ledger_${randomPostfix}`,
          fiscalYearOneId: fiscalYear.id,
        }).then((ledger) => {
          testData.ledger = ledger;
        });
      });
      ['A', 'B'].forEach((fundLetter, fundIndex) => {
        cy.then(() => {
          Funds.createViaApi({
            ...Funds.getDefaultFund(),
            name: `AT_C477548_Fund_${fundLetter}_${randomPostfix}`,
            ledgerId: testData.ledger.id,
            restrictByLocations: true,
            locations: [
              {
                locationId: testData.memberLocations[fundIndex].id,
                tenantId: memberTenants[fundIndex],
              },
            ],
          }).then(({ fund }) => {
            testData.funds.push(fund);
            Budgets.createViaApi({
              ...Budgets.getDefaultBudget(),
              name: `AT_C477548_Budget_${fundLetter}_${randomPostfix}`,
              allocated: 1000,
              fundId: fund.id,
              fiscalYearId: testData.fiscalYear.id,
            }).then((budget) => {
              testData.budgets.push(budget);
            });
          });
        });
      });

      // Precondition 5: Pending order with one PO line (2 funds 50%/50%, locations from 2 Member tenants) in Central tenant
      Organizations.createOrganizationViaApi(testData.organization);
      Orders.createOrderViaApi(testData.order).then((order) => {
        testData.order = order;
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
            quantityPhysical: 2,
            poLineEstimatedPrice: 40,
          },
          fundDistribution: testData.funds.map((fund) => ({
            fundId: fund.id,
            code: fund.code,
            value: 50,
          })),
          locations: testData.memberLocations.map((location, locationIndex) => ({
            locationId: location.id,
            tenantId: memberTenants[locationIndex],
            quantity: 1,
            quantityPhysical: 1,
          })),
          physical: {
            createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING,
            volumes: [],
          },
        }).then((orderLine) => {
          testData.orderLineId = orderLine.id;
        });
      });

      // Preconditions 6-7: user with affiliations and required capabilities in Central and both Member tenants
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        memberTenants.forEach((memberTenant) => {
          cy.assignAffiliationToUser(memberTenant, testData.user.userId);
          cy.setTenant(memberTenant);
          cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
          cy.resetTenant();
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
        memberTenants.forEach((memberTenant) => {
          cy.setTenant(memberTenant);
          InventoryHoldings.deleteHoldingRecordByInstanceIdViaApi(orderLine.instanceId);
        });
        cy.resetTenant();
        OrderLines.deleteOrderLineViaApi(testData.orderLineId, false);
        Orders.deleteOrderViaApi(testData.order.id, false);
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(orderLine.instanceId);
      });
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      testData.budgets.forEach((budget) => Budgets.deleteViaApi(budget.id, false));
      testData.funds.forEach((fund) => Funds.deleteFundViaApi(fund.id, false));
      Ledgers.deleteLedgerViaApi(testData.ledger.id, false);
    });

    it(
      'C477548 ECS | Order with 2 restricted funds and appropriate locations for each fund from multiple Member tenants can be opened (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C477548', 'LOC'] },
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
