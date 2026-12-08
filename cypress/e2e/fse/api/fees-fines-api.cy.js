describe('fse-fees-fines - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify fees/fines owners, types and accounts are readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'circulation', 'fees-fines'] },
    () => {
      cy.getFeeFineOwnersViaApi({ limit: 1 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.totalRecords).to.be.a('number');
      });

      cy.getFeeFineTypesViaApi({ limit: 1 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.totalRecords).to.be.a('number');
      });

      cy.getAccountsViaApi({ limit: 1 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );
});
