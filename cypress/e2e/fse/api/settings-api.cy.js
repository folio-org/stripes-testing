describe('fse-settings - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `TC195383 - Verify permission inspector for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'settings', 'loc', 'TC195383'] },
    () => {
      cy.getPermissions().then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('permissions').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );

  it(
    // TODO: no official TC/FDOPS id exists for this test yet, assign one when available
    `Verify GOBI custom mapping settings for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'settings', 'gobi'] },
    () => {
      cy.getGobiSettings().then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.be.an('object');
        cy.expect(Object.keys(response.body).length).to.be.greaterThan(0);
      });
    },
  );

  it(
    // TODO: no official TC/FDOPS id exists for this test yet, assign one when available
    `Verify tenant service points settings for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'settings', 'service-points'] },
    () => {
      cy.getTenantSettings().then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('servicepoints').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );
});
