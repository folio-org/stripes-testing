import OrderTemplates from '../../../support/fragments/settings/orders/orderTemplates';
import SettingsOrders from '../../../support/fragments/settings/orders/settingsOrders';

describe('fse-orders - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `TC195335 - Get order by workflow status for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'orders', 'loc', 'TC195335'] },
    () => {
      cy.getOrderByWorkflowStatus('Closed').then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('purchaseOrders').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify acquisition units, acquisition methods, order templates and PO number settings are readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'orders', 'sanity'] },
    () => {
      cy.getAcqUnitsApi({ limit: 1 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('acquisitionsUnits').that.is.an('array');
      });

      cy.getAcquisitionMethodsApi({ limit: 1 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('acquisitionMethods').that.is.an('array');
        cy.expect(response.body.acquisitionMethods).to.have.length.greaterThan(0);
      });

      OrderTemplates.getOrderTemplatesViaApi({ limit: 1 }).then((orderTemplates) => {
        cy.expect(orderTemplates).to.be.an('array');
      });

      SettingsOrders.getUserCanEditPONumberViaApi().then((settings) => {
        cy.expect(settings).to.be.an('array');
      });
    },
  );
});
