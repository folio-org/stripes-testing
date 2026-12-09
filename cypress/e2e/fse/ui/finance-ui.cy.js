import FiscalYears from '../../../support/fragments/finance/fiscalYears/fiscalYears';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { APPLICATION_NAMES } from '../../../support/constants';
import FinanceHelp from '../../../support/fragments/finance/financeHelper';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-finance - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `TC195278 - verify that finance-fiscal year is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'finance', 'TC195278'] },
    () => {
      TopMenuNavigation.openApp(APPLICATION_NAMES.FINANCE);
      FinanceHelp.selectFiscalYearsNavigation();
      FiscalYears.waitLoading();
      // run basic search
      FiscalYears.searchByName('F');
      FiscalYears.fiscalYearsDisplay();
    },
  );
});
