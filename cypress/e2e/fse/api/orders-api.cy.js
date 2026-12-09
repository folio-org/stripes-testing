import OrderTemplates from '../../../support/fragments/settings/orders/orderTemplates';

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
    `FDOPS-6489 - Purchase order line schema is the single consolidated one for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'sanity', 'orders', 'trillium', 'FDOPS-6489'] },
    () => {
      cy.okapiRequest({
        path: 'orders/order-lines',
        searchParams: {
          limit: 100,
          query: 'cql.allRecords=1',
        },
        isDefaultSearchParamsRequired: false,
      }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.poLines).to.be.an('array').with.length.greaterThan(0);
        response.body.poLines.forEach((poLine) => {
          cy.expect(poLine).to.not.have.property('reportingCodes');
          cy.expect(poLine).to.not.have.property('alerts');
          if (poLine.eresource && poLine.eresource.userLimit !== undefined) {
            cy.expect(poLine.eresource.userLimit).to.be.a('string');
          }
        });
      });
    },
  );

  it(
    `FDOPS-7731 - Verify acquisition units, acquisition methods, order templates are readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'orders', 'sanity', 'FDOPS-7731'] },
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
    },
  );
});
