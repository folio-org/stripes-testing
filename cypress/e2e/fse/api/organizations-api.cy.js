describe('fse-organizations - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `TC195377 - Get organization by status for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'organizations', 'loc', 'TC195377'] },
    () => {
      cy.getOrganizationsByStatus('Active').then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('organizations').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );
});
