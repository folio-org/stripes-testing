import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { APPLICATION_NAMES } from '../../../support/constants';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

// a representative cross-section of apps, not an exhaustive list of every entitled app
const APPS_TO_CHECK = [
  APPLICATION_NAMES.INVENTORY,
  APPLICATION_NAMES.USERS,
  APPLICATION_NAMES.REQUESTS,
  APPLICATION_NAMES.ORDERS,
  APPLICATION_NAMES.INVOICES,
  APPLICATION_NAMES.ORGANIZATIONS,
  APPLICATION_NAMES.SETTINGS,
];

describe('fse-platform-health - UI (no data manipulation)', () => {
  const serverErrors = [];

  beforeEach(() => {
    serverErrors.length = 0;
    cy.intercept('**/*', (req) => {
      req.continue((res) => {
        if (res.statusCode >= 500) {
          serverErrors.push(`${res.statusCode} ${req.method} ${req.url}`);
        }
      });
    });
    loginAsAdminWithEnglishLocale();
  });

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify no 5xx responses while navigating key apps for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'platform', 'platform-health', 'tenant-settings'] },
    () => {
      APPS_TO_CHECK.forEach((appName) => {
        TopMenuNavigation.openApp(appName);
        cy.wait(2000);
      });

      cy.then(() => {
        if (serverErrors.length) {
          cy.log(`5xx responses detected:\n${serverErrors.join('\n')}`);
        }
        cy.wrap(serverErrors).should('be.empty');
      });
    },
  );
});
