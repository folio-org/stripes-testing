import TopMenu from '../../../support/fragments/topMenu';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';

// a representative cross-section of apps, not an exhaustive list of every entitled app;
// visited directly by path rather than via the top nav, since the nav's app-list widget
// (icon row vs. collapsed dropdown) varies by viewport/entitlements and isn't reliable to drive generically
const APP_PATHS_TO_CHECK = [
  TopMenu.inventoryPath,
  TopMenu.usersPath,
  TopMenu.requestsPath,
  TopMenu.ordersPath,
  TopMenu.invoicesPath,
  TopMenu.organizationsPath,
  TopMenu.settingsPath,
];

describe('fse-platform-health - UI (no data manipulation)', () => {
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
    // land on a regular app page (not a Settings sub-page), so the top app-list nav is present
    cy.loginAsAdmin({
      path: TopMenu.inventoryPath,
      waiter: InventorySearchAndFilter.waitLoading,
    });
  });

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify no 5xx responses while navigating key apps for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'platform', 'platform-health', 'tenant-settings'] },
    () => {
      APP_PATHS_TO_CHECK.forEach((path) => {
        cy.visit(path);
        cy.wait(2000);
      });

      cy.then(() => {
        if (serverErrors.length) {
          cy.log(`5xx responses detected:\n${serverErrors.join('\n')}`);
        }
        expect(serverErrors, serverErrors.join('\n')).to.have.lengthOf(0);
      });
    },
  );
});
