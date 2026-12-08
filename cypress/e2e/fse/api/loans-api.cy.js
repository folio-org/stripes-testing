describe('fse-loans - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify loans are readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'circulation', 'loans'] },
    () => {
      cy.getLoansViaApi({ limit: 1 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.totalRecords).to.be.a('number');
      });

      cy.getLoanStorageRecordsViaApi({ limit: 1 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );
});
