describe('fse-mosaic - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `TC196412 - Verify MOSAIC configuration endpoint for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'mosaic-settings', 'sanity', 'TC196412'] },
    () => {
      cy.getMosaicConfiguration().then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('id');
        cy.expect(response.body).to.have.property('defaultTemplateId');
      });
    },
  );
});
