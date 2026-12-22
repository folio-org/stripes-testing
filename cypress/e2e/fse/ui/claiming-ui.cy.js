import { Pane, including } from '../../../../interactors';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { APPLICATION_NAMES } from '../../../support/constants';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-claiming - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `FDOPS-7736 - Verify Claiming app loads for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'ui', 'claims', 'sanity', 'FDOPS-7736'] },
    () => {
      TopMenuNavigation.openApp(APPLICATION_NAMES.CLAIMING);
      cy.url().should('include', TopMenu.claimingPath);
      cy.expect(Pane(including('Claim')).exists());
    },
  );
});
