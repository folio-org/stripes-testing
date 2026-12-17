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
    const testData = { funds: [], budgets: [] };

    before('Create test data', () => {
      const randomPostfix = getRandomPostfix();
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C477530_Organization_${randomPostfix}`,
      };
      testData.order = NewOrder.getDefaultOrder({ vendorId: testData.organization.id });
      testData.polTitle = `AT_C477530_POL_${randomPostfix}`;

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 1: "Allow user to select locations from other affiliations for central orders" is checked
      ConsortiumManager.enableCentralOrderingViaApi();

      // Precondition 2: location exists in each of two Member tenants
      cy.setTenant(Affiliations.College);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.College).then((location) => {
        testData.member1Location = location;
      });
      cy.setTenant(Affiliations.University);
      Locations.getOrCreateTenantLocationViaApi(Affiliations.University).then((location) => {
        testData.member2Location = location;
      });
      cy.resetTenant();

      // Precondition 3: "Fund A" and "Fund B" with current budgets, "Restrict use by location" is not active
      FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
        testData.fiscalYear = fiscalYear;
        Ledgers.createViaApi({
          ...Ledgers.getDefaultLedger(),
          name: `AT_C477530_Ledger_${randomPostfix}`,
          fiscalYearOneId: fiscalYear.id,
        }).then((ledger) => {
          testData.ledger = ledger;
        });
      });
      ['A', 'B'].forEach((fundLetter) => {
        cy.then(() => {
          Funds.createViaApi({
            ...Funds.getDefaultFund(),
            name: `AT_C477530_Fund_${fundLetter}_${randomPostfix}`,
            ledgerId: testData.ledger.id,
          }).then(({ fund }) => {
            testData.funds.push(fund);
            Budgets.createViaApi({
              ...Budgets.getDefaultBudget(),
              name: `AT_C477530_Budget_${fundLetter}_${randomPostfix}`,
              allocated: 1000,
              fundId: fund.id,
              fiscalYearId: testData.fiscalYear.id,
            }).then((budget) => {
              testData.budgets.push(budget);
            });
          });
        });
      });

      // Precondition 4: Pending order with one PO line (2 funds 50%/50%, locations from 2 Member tenants) in Central tenant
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
          locations: [
            {
              locationId: testData.member1Location.id,
              tenantId: Affiliations.College,
              quantity: 1,
              quantityPhysical: 1,
            },
            {
              locationId: testData.member2Location.id,
              tenantId: Affiliations.University,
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

      // Preconditions 5-6: user with affiliations in Central and both Member tenants and required capabilities in Central tenant
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.assignAffiliationToUser(Affiliations.University, testData.user.userId);
      });

      // Precondition 7: user is in "Orders" app with details pane opened for the order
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
        [Affiliations.College, Affiliations.University].forEach((memberTenant) => {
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
      'C477530 ECS | Order with 2 not restricted funds and location from multiple Member tenants can be opened (thunderjet)',
      { tags: ['criticalPathECS', 'thunderjet', 'C477530', 'LOC'] },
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
