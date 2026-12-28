describe('fse-oa - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `TC196025 - Get publication request by for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['oa', 'fse', 'api', 'mod-oa', 'TC196025'] },
    () => {
      cy.getPublicationRequestByTerm({
        query: '&match=identifiers.publicationIdentifier&term=*',
      }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.be.an('object');
        cy.expect(Object.keys(response.body).length).to.be.greaterThan(0);
      });
    },
  );
});
