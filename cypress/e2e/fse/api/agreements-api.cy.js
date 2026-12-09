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

  it(
    `FDOPS-6963 - ERM identifier endpoints are readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'erm-identifiers', 'agreements', 'sanity', 'FDOPS-6963'] },
    () => {
      cy.getErmIdentifiers().then((response) => {
        cy.expect(response.status).to.eq(200);

        const identifiers = response.body.results ?? response.body;

        if (!identifiers.length) {
          cy.log('No ERM identifiers found — skipping item lookup check');
          return;
        }

        cy.getErmIdentifierById(identifiers[0].id).then((itemResponse) => {
          cy.expect(itemResponse.status).to.eq(200);
        });
      });
    },
  );

  it(
    `FDOPS-6964 - Entitlement log entries carry expected fields for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'entitlements', 'agreements', 'sanity', 'FDOPS-6964'] },
    () => {
      cy.getEntitlementLogEntries().then((response) => {
        cy.expect(response.status).to.eq(200);

        const entitlementLogEntries = response.body.results ?? response.body;

        if (!entitlementLogEntries.length) {
          cy.log('No entitlement log entries found — skipping field checks');
          return;
        }

        entitlementLogEntries.forEach((entry) => {
          cy.expect(entry).to.have.property('seqId');
          cy.expect(entry).to.have.property('eventType');
          cy.expect(entry).to.have.property('resource_name');
        });
      });
    },
  );
});
