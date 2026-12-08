// tolerance accounts for records created/deleted between the two counts being taken
const COUNT_TOLERANCE = 50;

const withinTolerance = (searchCount, storageCount) => Math.abs(searchCount - storageCount) <= COUNT_TOLERANCE;

describe('fse-search-index - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify search index instance count is consistent with instance storage for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'platform', 'tenant-settings', 'search-index'] },
    () => {
      cy.getInstancesCountViaApi(false).then((searchCount) => {
        cy.getInstanceStorageCountViaApi().then((storageCount) => {
          cy.log(`search/instances: ${searchCount}, instance-storage/instances: ${storageCount}`);
          cy.wrap(withinTolerance(searchCount, storageCount)).should('be.true');
        });
      });
    },
  );

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify search index authority count is consistent with authority storage for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'platform', 'search-index', 'tenant-settings'] },
    () => {
      cy.getAuthoritiesSearchIndexCountViaAPI().then((searchCount) => {
        cy.getAuthoritiesCountViaAPI().then((storageCount) => {
          cy.log(`search/authorities: ${searchCount}, authority-storage: ${storageCount}`);
          cy.wrap(withinTolerance(searchCount, storageCount)).should('be.true');
        });
      });
    },
  );
});
