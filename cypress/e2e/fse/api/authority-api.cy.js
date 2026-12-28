describe('fse-authority - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `FDOPS-7724 - Verify authority source files are non-empty for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'inventory', 'marc-authorities', 'FDOPS-7724'] },
    () => {
      cy.getAuthoritySourceFilesViaAPI({ limit: 1000 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.authoritySourceFiles).to.have.length.greaterThan(0);
      });
    },
  );
});
