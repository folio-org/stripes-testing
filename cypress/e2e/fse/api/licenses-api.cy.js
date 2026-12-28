import {
  fetchAllPages,
  collectDocFileIds,
  collectAmendmentDocFileIds,
  verifyFilesAccessible,
} from '../../../support/fse/fileAccessibility';

describe('fse-licenses - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `TC195325 - Get licenses by status for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'licenses', 'loc', 'TC195325'] },
    () => {
      cy.getLicensesByStatus('active').then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('results').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );

  it(
    `TC196410 - Verify license file docs are accessible for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'licenses-docs', 'TC196410'] },
    // eslint-disable-next-line func-names
    function () {
      fetchAllPages((page, perPage) => cy.getLicenses(page, perPage)).then((licenses) => {
        verifyFilesAccessible(collectDocFileIds(licenses), (id) => cy.getLicenseFileRaw(id), this);
      });
    },
  );

  it(
    `FDOPS-6514 - Verify license amendment file docs are accessible for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'licenses-docs', 'FDOPS-6514'] },
    // eslint-disable-next-line func-names
    function () {
      fetchAllPages((page, perPage) => cy.getLicenses(page, perPage)).then((licenses) => {
        verifyFilesAccessible(
          collectAmendmentDocFileIds(licenses),
          (id) => cy.getLicenseFileRaw(id),
          this,
        );
      });
    },
  );
});
