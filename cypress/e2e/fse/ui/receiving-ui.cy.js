import Receiving from '../../../support/fragments/receiving/receiving';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { APPLICATION_NAMES } from '../../../support/constants';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-receiving - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `TC195378 - verify that receiving page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'receiving', 'TC195378'] },
    () => {
      TopMenuNavigation.openApp(APPLICATION_NAMES.RECEIVING);
      Receiving.verifyPageDisplayed();
      Receiving.verifySearchAndActionsAvailable();
    },
  );
});
