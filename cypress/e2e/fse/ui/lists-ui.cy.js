import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { Lists } from '../../../support/fragments/lists/lists';
import { getTestEntityValue } from '../../../support/utils/stringTools';
import { APPLICATION_NAMES } from '../../../support/constants';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-lists - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `TC195764 - verify that lists page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'lists', 'TC195764'] },
    () => {
      TopMenuNavigation.openApp(APPLICATION_NAMES.LISTS);
      Lists.waitLoading();
      // check filters displayed
      Lists.waitForSpinnerToDisappear();
      Lists.filtersWaitLoading();
    },
  );
});

describe('fse-lists - UI (data manipulation)', { retries: { runMode: 0 } }, () => {
  const listData = {
    name: getTestEntityValue('list'),
  };

  before('Create test data', () => {
    cy.allure().logCommandSteps(false);
    cy.loginAsAdmin({
      path: TopMenu.listsPath,
      waiter: Lists.waitLoading,
    });
    cy.allure().logCommandSteps();
  });

  after('Delete test data', () => {
    cy.allure().logCommandSteps(false);
    cy.getAdminToken();
    Lists.deleteListByNameViaApi(listData.name);
    cy.allure().logCommandSteps();
  });

  it(
    `TC196049 - verify lists creation for ${Cypress.env('OKAPI_HOST')}`,
    { tags: ['fse', 'ui', 'lists', 'nonProd', 'fse-user-journey', 'TC196049'] },
    () => {
      Lists.openNewListPane();
      Lists.setName(listData.name);
      Lists.setDescription(listData.name);
      Lists.selectRecordType('Loans');
      Lists.selectVisibility('Shared');
      Lists.selectStatus('Active');
      Lists.saveList();
      Lists.verifySuccessCalloutMessage(`List ${listData.name} saved.`);
      Lists.closeListDetailsPane();
      Lists.findResultRowIndexByContent(listData.name).then((rowIndex) => {
        Lists.checkResultSearch(listData, rowIndex);
      });
    },
  );
});
