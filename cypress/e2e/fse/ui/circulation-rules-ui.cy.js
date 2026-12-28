import { CodeMirror } from '../../../../interactors';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-circulation-rules - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `FDOPS-7735 - Verify circulation rules editor renders for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'circulation', 'FDOPS-7735'] },
    () => {
      cy.visit(SettingsMenu.circulationRulesPath);
      cy.expect(CodeMirror().exists());
    },
  );
});
