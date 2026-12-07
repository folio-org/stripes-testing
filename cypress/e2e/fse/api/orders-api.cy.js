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
});
