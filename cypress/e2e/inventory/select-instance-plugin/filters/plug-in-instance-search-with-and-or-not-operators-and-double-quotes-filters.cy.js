import { Modal } from '../../../../../interactors';
import Permissions from '../../../../support/dictionary/permissions';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import SearchOperators from '../../../../support/fragments/inventory/searchOperatorsInQuery';
import { NewOrder, Orders } from '../../../../support/fragments/orders';
import SelectInstanceModal from '../../../../support/fragments/orders/modals/selectInstanceModal';
import OrderDetails from '../../../../support/fragments/orders/orderDetails';
import OrderLineEditForm from '../../../../support/fragments/orders/orderLineEditForm';
import { NewOrganization, Organizations } from '../../../../support/fragments/organizations';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Search in "Select instance" plugin', () => {
    describe('Filters', () => {
      const randomPostfix = getRandomPostfix();
      const titlePrefix = `AT_C825253_Instance_${randomPostfix}`;
      const terms = SearchOperators.getTerms();
      const queries = SearchOperators.getQueries(terms);
      // The search options which are checked in the UI ("Instance" segment); all the other search
      // options (and the "Holdings" and "Item" segments) of the case are checked via the API
      const uiSearchOptionNames = [
        'Keyword (title, contributor, identifier, HRID, UUID)',
        'Instance administrative notes',
        'All',
      ];
      const uiSearchOptions = SearchOperators.searchOptions.filter(
        ({ segment, name }) => segment === 'Instance' && uiSearchOptionNames.includes(name),
      );
      const apiSearchOptions = SearchOperators.searchOptions.filter(
        (option) => !uiSearchOptions.includes(option),
      );
      const organization = NewOrganization.getDefaultOrganization();
      organization.name = `AT_C825253_Org_${randomPostfix}`;
      const testData = {};

      before('Create test data and user', () => {
        cy.getAdminToken();
        InventoryInstances.deleteFullInstancesByTitleViaApi('C825253_');

        // The Instance (with Holdings and Item) and its twin which are found by all the queries:
        // the facets have the options
        SearchOperators.createTestRecords({ titlePrefix, queries }).then((records) => {
          testData.records = records;
          SearchOperators.waitForInstancesIndexed([records.instanceId, records.twinInstanceId]);
        });

        // The Order, the PO line of which is opened to get to the plugin
        Organizations.createOrganizationViaApi(organization).then(() => {
          const orderData = NewOrder.getDefaultOngoingOrder({ vendorId: organization.id });
          Orders.createOrderViaApi(orderData).then((createdOrder) => {
            testData.order = createdOrder;
          });
        });

        cy.createTempUser([
          Permissions.uiInventoryViewInstances.gui,
          Permissions.uiOrdersCreate.gui,
          Permissions.uiOrdersEdit.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;

          cy.waitForAuthRefresh(() => {
            cy.login(testData.user.username, testData.user.password, {
              path: TopMenu.ordersPath,
              waiter: Orders.waitLoading,
            });
          }, 20_000);
        });
      });

      after('Delete test data and user', () => {
        cy.getAdminToken(false);
        SearchOperators.deleteTestRecords(testData.records);
        Orders.deleteOrderViaApi(testData.order.id);
        Organizations.deleteOrganizationViaApi(organization.id);
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C825253 "Select Instance" plugin | Verify filtering is working when search query contains "and", "or", "not" operators and double quotes (promin)',
        { tags: ['extendedPath', 'promin', 'C825253'] },
        () => {
          // Precondition: the "Select instance" plugin is opened ("Title look-up" on the PO line
          // adding page in "Orders" app)
          Orders.selectOrderByPONumber(testData.order.poNumber);
          OrderDetails.selectAddPOLine();
          OrderLineEditForm.clickTitleLookUpButton();

          // Steps 1-3, 4-6, 7-9, 10-12, 13-15, 16-18: for every query (the operator in the middle
          // and in the beginning of the query, the query is in double quotes) and the search
          // options checked in the UI: run the search, wait until it is completed (the response);
          // the facets are expanded and checked (the responses, the options) for every second
          // search (a checkerboard of the queries and the options: every option and every query
          // gets the facets check). The steps are sequential: the next search starts when the
          // previous one is completed
          let checkedFacetsCount = 0;
          SearchOperators.collectSearchAndFacetsResponses();
          queries.forEach((query, queryIndex) => {
            uiSearchOptions.forEach((searchOption, optionIndex) => {
              SearchOperators.resetCollectedResponses();
              SelectInstanceModal.searchByOption(searchOption.name, query.text);
              SearchOperators.verifySearchCompleted(2);

              if ((queryIndex + optionIndex) % 2 === 1) {
                SearchOperators.expandFacetsAndVerifyOptions({
                  scope: Modal('Select instance'),
                  facetIndex: checkedFacetsCount,
                });
                checkedFacetsCount++;
              }
            });
          });

          // The same queries for the rest of the search options (all the segments): the search
          // and the facets requests via the API
          // (as the admin: the session cookies of the case's user are not used after the UI part)
          cy.getAdminToken(false);
          queries.forEach((query) => {
            apiSearchOptions.forEach((searchOption) => {
              SearchOperators.checkSearchAndFacetsViaApi(searchOption, query.text);
            });
          });
        },
      );
    });
  });
});
