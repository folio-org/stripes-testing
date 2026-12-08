import { Accordion, including, MultiColumnListRow } from '../../../../interactors';
import TopMenu from '../../../support/fragments/topMenu';
import Orders from '../../../support/fragments/orders/orders';
import OrderDetails from '../../../support/fragments/orders/orderDetails';

describe('fse-orders - UI (no data manipulation)', () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.loginAsAdmin({
      path: TopMenu.ordersPath,
      waiter: Orders.waitLoading,
    });
    cy.allure().logCommandSteps();
  });

  it(
    `TC195334 - verify that orders page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'orders', 'TC195334'] },
    () => {
      Orders.selectOpenStatusFilter();
      cy.wait(3000);
      cy.get('body').then(($body) => {
        if ($body.find('#orders-list [data-row-index]').length) {
          cy.do(MultiColumnListRow({ index: 0 }).click());
          OrderDetails.waitLoading();
          cy.expect(Accordion({ label: including('PO lines') }).exists());
        } else {
          cy.log('No open orders on this tenant, skipping');
        }
      });
    },
  );
});
