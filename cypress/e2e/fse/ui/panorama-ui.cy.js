import TopMenu from '../../../support/fragments/topMenu';
import { TextField } from '../../../../interactors';

const dashboardsSearchField = TextField({ id: 'dashboards-search' });

describe('fse-panorama - UI (no data manipulation)', () => {
  const serverErrors = [];

  beforeEach(() => {
    serverErrors.length = 0;
    // limit to the API host (not the app host) so intercepting document/script/style
    // requests doesn't interfere with the page's own load event
    cy.intercept(`${Cypress.env('OKAPI_HOST')}/**`, (req) => {
      req.continue((res) => {
        if (res.statusCode >= 500) {
          serverErrors.push(`${res.statusCode} ${req.method} ${req.url}`);
        }
      });
    });
    cy.allure().logCommandSteps(false);
    cy.loginAsAdmin({
      path: TopMenu.panoramaPath,
      waiter: () => cy.expect(dashboardsSearchField.exists()),
    });
    cy.allure().logCommandSteps();
  });

  it(
    `FDOPS-7783 - Panorama app loads with no server errors for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'panorama', 'FDOPS-7783'] },
    () => {
      cy.expect(dashboardsSearchField.exists());

      cy.then(() => {
        if (serverErrors.length) {
          cy.log(`5xx responses detected:\n${serverErrors.join('\n')}`);
        }
        expect(serverErrors, serverErrors.join('\n')).to.have.lengthOf(0);
      });
    },
  );
});
