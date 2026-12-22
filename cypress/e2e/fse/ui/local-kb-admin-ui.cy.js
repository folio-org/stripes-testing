import LocalKbAdmin from '../../../support/fragments/local-kbAdmin/localKbAdmin';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { APPLICATION_NAMES } from '../../../support/constants';

describe('fse-local-kbAdmin - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `TC195333 - verify that marc local KB admin page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'ui', 'local-kb-admin', 'TC195333'] },
    () => {
      TopMenuNavigation.openApp(APPLICATION_NAMES.LOCAL_KB_ADMIN);
      LocalKbAdmin.waitLoading();
    },
  );
});
