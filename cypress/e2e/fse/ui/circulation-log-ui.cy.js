import TopMenu from '../../../support/fragments/topMenu';
import CirculationLog from '../../../support/fragments/circulation-log/searchPane';
import { MultiColumnList } from '../../../../interactors';

describe('fse-circulation-log - UI (no data manipulation)', () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.loginAsAdmin({
      path: TopMenu.circulationLogPath,
      waiter: CirculationLog.waitLoading,
    });
    cy.allure().logCommandSteps();
  });

  it(
    `TC195286 - verify that circulation log module is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'circulation-log', 'TC195286'] },
    () => {
      CirculationLog.waitLoading();
      CirculationLog.setFilterOptionFromAccordion('loan', 'Checked in');
      cy.wait(2000);
      cy.expect(MultiColumnList({ id: 'circulation-log-list' }).exists());
    },
  );
});
