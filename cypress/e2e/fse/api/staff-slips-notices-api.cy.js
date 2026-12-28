const DEFAULT_STAFF_SLIP_NAMES = ['Hold', 'Transit', 'Pick slip', 'Request delivery'];

describe('fse-staff-slips-notices - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `FDOPS-7734 - Verify default staff slip templates exist for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'circulation', 'staff-slips', 'FDOPS-7734'] },
    () => {
      cy.getStaffSlipsViaApi({ limit: 50 }).then((staffSlips) => {
        const staffSlipNames = staffSlips.map((staffSlip) => staffSlip.name);

        DEFAULT_STAFF_SLIP_NAMES.forEach((name) => {
          cy.expect(staffSlipNames, `default staff slip "${name}" should exist`).to.include(name);
        });
      });
    },
  );
});
