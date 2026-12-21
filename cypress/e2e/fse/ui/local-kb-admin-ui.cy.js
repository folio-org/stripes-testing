import TopMenu from '../../../support/fragments/topMenu';
import LocalKbAdmin from '../../../support/fragments/local-kbAdmin/localKbAdmin';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-local-kbAdmin - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `TC195333 - verify that marc local KB admin page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    // TOOD: return 'folio_local-kb-admin' tag later, investigation on the module installation needed
    { tags: ['fse', 'ui', 'local-kb-admin', 'TC195333'] },
    () => {
      cy.visit(TopMenu.localKbAdmin);
      LocalKbAdmin.waitLoading();
    },
  );
});
