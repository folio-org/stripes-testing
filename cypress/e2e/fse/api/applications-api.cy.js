const TRILLIUM_ENTITLED_APPS = [
  'app-inventory',
  'app-agreements',
  'app-licenses',
  'app-serials-management',
  'app-fqm',
];

describe('fse-applications - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `FDOPS-6485 - Trillium applications remain entitled to the tenant for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    {
      tags: ['fse', 'api', 'sanity', 'applications', 'tenant-settings', 'trillium', 'FDOPS-6485'],
    },
    () => {
      cy.getApplicationsForTenantApi(Cypress.env('OKAPI_TENANT')).then((appIds) => {
        TRILLIUM_ENTITLED_APPS.forEach((appName) => {
          cy.expect(
            appIds.some((id) => id.startsWith(`${appName}-`)),
            `"${appName}" is entitled to the tenant`,
          ).to.eq(true);
        });
      });
    },
  );

  it(
    `FDOPS-7722 - Verify entitled applications list is non-empty for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'settings', 'FDOPS-7722'] },
    () => {
      cy.getApplicationsForTenantApi(Cypress.env('OKAPI_TENANT'), false).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body.applicationDescriptors).to.have.length.greaterThan(0);
        response.body.applicationDescriptors.forEach((app) => {
          cy.log(`Entitled application: ${app.id}`);
        });
      });
    },
  );

  it(
    `FDOPS-7723 - Verify entitlements endpoint is readable for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'api', 'settings', 'sanity', 'FDOPS-7723'] },
    () => {
      cy.getEntitlementsApi({ limit: 100 }).then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('entitlements').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
      });
    },
  );
});
