import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import CirculationLog from '../../../support/fragments/circulation-log/searchPane';
import { MultiColumnList } from '../../../../interactors';
import { APPLICATION_NAMES } from '../../../support/constants';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

describe('fse-circulation-log - UI (no data manipulation)', () => {
  beforeEach(() => {
    loginAsAdminWithEnglishLocale();
  });

  it(
    `TC195286 - verify that circulation log module is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'circulation-log', 'TC195286'] },
    () => {
      TopMenuNavigation.openApp(APPLICATION_NAMES.CIRCULATION_LOG);
      CirculationLog.waitLoading();
      cy.allure().logCommandSteps(false);
      cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
      cy.getByLoan('Checked in').then((response) => {
        cy.allure().logCommandSteps();
        const apiTotalRecords = response.body.totalRecords;

        CirculationLog.setFilterOptionFromAccordion('loan', 'Checked in');
        cy.wait(2000);

        if (!apiTotalRecords) {
          cy.log(
            'No "Checked in" circulation log records found via API, skipping UI results verification',
          );
          return;
        }

        cy.expect(MultiColumnList({ id: 'circulation-log-list' }).exists());
      });
    },
  );
});
