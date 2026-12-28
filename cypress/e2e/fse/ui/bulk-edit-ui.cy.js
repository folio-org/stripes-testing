import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { APPLICATION_NAMES } from '../../../support/constants';
import BulkEditSearch from '../../../support/fragments/bulk-edit/bulk-edit-search-pane';
import BulkEditLogs from '../../../support/fragments/bulk-edit/bulk-edit-logs';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-bulk-edit - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `TC195812 - verify that bulk edit page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'bulk-edit', 'TC195812'] },
    () => {
      TopMenuNavigation.openApp(APPLICATION_NAMES.BULK_EDIT);
      BulkEditSearch.waitLoading();
      BulkEditSearch.verifyBulkEditImage();
      // verify logs items
      BulkEditSearch.openLogsSearch();
      BulkEditSearch.verifySetCriteriaPaneSpecificTabs('Identifier', 'Logs');
      BulkEditSearch.verifySpecificTabHighlighted('Logs');
      BulkEditLogs.verifyLogsPane();
    },
  );
});
