import { Accordion, Checkbox, including, Link, MultiColumnListRow } from '../../../../interactors';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { APPLICATION_NAMES } from '../../../support/constants';
import Orders from '../../../support/fragments/orders/orders';
import OrderDetails from '../../../support/fragments/orders/orderDetails';
import OrderLines from '../../../support/fragments/orders/orderLines';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-orders - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `TC195334 - verify that orders page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'orders', 'TC195334'] },
    () => {
      TopMenuNavigation.openApp(APPLICATION_NAMES.ORDERS);
      // the Orders app can restore the last-visited "PO lines" view from a previous
      // session, so switch back to the main "Orders" view when that happens
      cy.get('body').then(($body) => {
        if ($body.find('#order-lines-filters-pane').length) {
          OrderLines.selectOrders();
        }
      });
      Orders.waitLoading();
      // the "Status" accordion's expanded/collapsed state can be left over from a previous
      // session, so only expand it if the "Open" checkbox isn't already visible
      cy.get('body').then(($body) => {
        if (!$body.find('#clickable-filter-workflowStatus-open:visible').length) {
          cy.do(Accordion({ id: 'workflowStatus' }).clickHeader());
        }
      });
      cy.do(Checkbox({ id: 'clickable-filter-workflowStatus-open' }).click());
      cy.wait(3000);
      cy.get('body').then(($body) => {
        if ($body.find('#orders-list [data-row-index]').length) {
          cy.do(MultiColumnListRow({ index: 0 }).find(Link()).click());
          OrderDetails.waitLoading();
          cy.expect(Accordion({ label: including('PO lines') }).exists());
        } else {
          cy.log('No open orders on this tenant, skipping');
        }
      });
    },
  );
});
