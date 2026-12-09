describe('fse-applications - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `FDOPS-7722 - Verify entitled applications list is non-empty for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'settings', 'FDOPS-7722'] },
    () => {
      cy.getApplicationsForTenantApi(Cypress.env('OKAPI_TENANT'), false).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.applicationDescriptors).to.have.length.greaterThan(0);
        response.body.applicationDescriptors.forEach((app) => {
          cy.log(`Entitled application: ${app.id}`);
        });
      });
    },
  );

  it(
    `FDOPS-7723 - Verify entitlements endpoint is readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'settings', 'sanity', 'FDOPS-7723'] },
    () => {
      cy.getEntitlementsApi({ limit: 100 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('entitlements').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );
});
