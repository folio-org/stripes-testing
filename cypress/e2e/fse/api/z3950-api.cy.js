describe('fse-z3950 - API (read-only)', () => {
  it(
    `TC195634 - check z3950 service for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'z3950', 'TC195634'] },
    () => {
      cy.allure().logCommandSteps(false);
      cy.checkZ3950ServiceSearchAndRetrieve().then((response) => {
        cy.expect(response.status).to.eq(200);
      });
    },
  );
});
