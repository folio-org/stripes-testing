import Z3950TargetProfiles from '../../../support/fragments/settings/inventory/integrations/z39.50TargetProfiles';
import getRandomPostfix from '../../../support/utils/stringTools';

describe(
  'fse-copycat for production tenants - API (read-only)',
  { retries: { runMode: 1 } },
  () => {
    beforeEach(() => {
      // hide sensitive data from the allure report
      cy.allure().logCommandSteps(false);
      cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
      cy.allure().logCommandSteps();
    });

    it(
      `TC195638 - Get all z3950 target profiles for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
      { tags: ['sanity', 'fse', 'api', 'copycat', 'loc', 'inventory', 'TC195638'] },
      () => {
        Z3950TargetProfiles.getAllTargetProfiles().then((response) => {
          cy.expect(response.status).to.eq(200);
        });
      },
    );
  },
);

describe(
  'fse-copycat for non-production tenants - API (data manipulation)',
  { retries: { runMode: 0 } },
  () => {
    const targetProfileName = `TC195640 autotest profile${getRandomPostfix()}`;

    beforeEach(() => {
      // hide sensitive data from the allure report
      cy.allure().logCommandSteps(false);
      cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
      cy.allure().logCommandSteps();
    });

    after('delete test data', () => {
      Z3950TargetProfiles.getTargetProfileIdViaApi({ query: `name="${targetProfileName}"` }).then(
        (profileId) => {
          Z3950TargetProfiles.deleteTargetProfileViaApi(profileId);
        },
      );
    });

    it(
      `TC195640 - Create and delete z3950 target profile for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
      { tags: ['nonProd', 'fse', 'api', 'copycat', 'TC195640'] },
      () => {
        Z3950TargetProfiles.createNewZ3950TargetProfileViaApi(targetProfileName).then(
          (profileId) => {
            cy.expect(profileId).to.not.be.oneOf([null, '']);
          },
        );
      },
    );
  },
);
