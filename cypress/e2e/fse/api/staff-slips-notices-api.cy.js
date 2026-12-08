import NoticeTemplates from '../../../support/fragments/settings/circulation/patron-notices/noticeTemplates';

const DEFAULT_STAFF_SLIP_NAMES = ['Hold', 'Transit', 'Pick slip', 'Request delivery'];

describe('fse-staff-slips-notices - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify default staff slip templates exist for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'circulation', 'staff-slips'] },
    () => {
      cy.getStaffSlipsViaApi({ limit: 50 }).then((staffSlips) => {
        const staffSlipNames = staffSlips.map((staffSlip) => staffSlip.name);

        DEFAULT_STAFF_SLIP_NAMES.forEach((name) => {
          cy.expect(staffSlipNames, `default staff slip "${name}" should exist`).to.include(name);
        });
      });
    },
  );

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify patron notice templates are readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'circulation', 'staff-slips'] },
    () => {
      NoticeTemplates.getTemplatesViaApi({ limit: 50 }).then((templates) => {
        cy.expect(templates).to.be.an('array');
      });
    },
  );
});
