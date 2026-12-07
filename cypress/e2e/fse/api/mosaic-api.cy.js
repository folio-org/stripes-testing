describe('fse-mosaic - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `TC196412 - Verify MOSAIC configuration endpoint for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'mosaic', 'sanity', 'TC196412'] },
    () => {
      cy.getMosaicConfiguration().then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('id');
        cy.expect(response.body).to.have.property('defaultTemplateId');
      });
    },
  );

  it(
    // TODO: no official TC/FDOPS id exists for this test yet, assign one when available
    `Verify MOSAIC credentials validate for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'mosaic', 'sanity'] },
    () => {
      cy.getMosaicConfiguration().then((configResponse) => {
        if (configResponse.status !== 200 || !configResponse.body?.id) {
          cy.log('Mosaic is not configured for this tenant, skipping credentials validation.');
          return;
        }

        cy.getMosaicValidate().then((response) => {
          cy.expect(response.status).to.eq(200);
        });
      });
    },
  );
});
