describe('fse-circulation-reference-data - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `FDOPS-7726 - Verify circulation policies are non-empty for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'circulation', 'tenant-settings', 'FDOPS-7726'] },
    () => {
      cy.getLoanPoliciesViaApi({ limit: 1 }).then((loanPolicies) => {
        cy.expect(loanPolicies).to.have.length.greaterThan(0);
      });
      cy.getRequestPolicy({ limit: 1 }).then((requestPolicies) => {
        cy.expect(requestPolicies).to.have.length.greaterThan(0);
      });
      cy.getNoticePolicy({ limit: 1 }).then((noticePolicies) => {
        cy.expect(noticePolicies).to.have.length.greaterThan(0);
      });
      cy.getOverdueFinePolicy({ limit: 1 }).then((overdueFinePolicies) => {
        cy.expect(overdueFinePolicies).to.have.length.greaterThan(0);
      });
      cy.getLostItemFeesPolicy({ limit: 1 }).then((lostItemFeesPolicies) => {
        cy.expect(lostItemFeesPolicies).to.have.length.greaterThan(0);
      });
    },
  );

  it(
    `FDOPS-7727 - Verify patron groups and cancellation reasons are non-empty for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'circulation', 'settings', 'FDOPS-7727'] },
    () => {
      cy.getPatronGroupsApi({ limit: 1 }).then((patronGroups) => {
        cy.expect(patronGroups).to.have.length.greaterThan(0);
      });
      cy.getCancellationReasonsApi({ limit: 1 }).then((cancellationReasons) => {
        cy.expect(cancellationReasons).to.have.length.greaterThan(0);
      });
    },
  );

  it(
    `FDOPS-7728 - Verify title-level-requests setting is readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'circulation', 'settings', 'FDOPS-7728'] },
    () => {
      cy.getSettingsByName('circulation', 'generalTlr').then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('items').that.is.an('array');
      });
    },
  );
});
