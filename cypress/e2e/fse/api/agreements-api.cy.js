import {
  fetchAllPages,
  collectDocFileIds,
  verifyFilesAccessible,
} from '../../../support/fse/fileAccessibility';

describe('fse-agreements - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the allure report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `TC195097 - Get agreement with active status for ${Cypress.env('OKAPI_HOST')}`,
    { tags: ['sanity', 'fse', 'api', 'agreements', 'loc', 'fast-check', 'TC195097'] },
    () => {
      cy.getAgreementsByStatus('active').then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('results').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );

  it(
    `TC196411 - Verify agreement file docs are accessible for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'agreements-docs', 'TC196411'] },
    // eslint-disable-next-line func-names
    function () {
      fetchAllPages((page, perPage) => cy.getAgreements(page, perPage)).then((agreements) => {
        verifyFilesAccessible(
          collectDocFileIds(agreements, ['externalLicenseDocs']),
          (id) => cy.getAgreementFileRaw(id),
          this,
        );
      });
    },
  );

  it(
    `FDOPS-6502 - Verify entitlement file docs are accessible for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'agreements-docs', 'FDOPS-6502'] },
    // eslint-disable-next-line func-names
    function () {
      fetchAllPages((page, perPage) => cy.getEntitlements(page, perPage)).then((entitlements) => {
        verifyFilesAccessible(
          collectDocFileIds(entitlements),
          (id) => cy.getAgreementFileRaw(id),
          this,
        );
      });
    },
  );
});
