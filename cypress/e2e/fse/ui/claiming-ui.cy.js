import { Pane, including } from '../../../../interactors';
import TopMenu from '../../../support/fragments/topMenu';

describe('fse-claiming - UI (no data manipulation)', () => {
  it(
    `FDOPS-7736 - Verify Claiming app loads for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'ui', 'claims', 'sanity', 'FDOPS-7736'] },
    () => {
      cy.loginAsAdmin({
        path: TopMenu.claimingPath,
        waiter: () => cy.url().should('include', TopMenu.claimingPath),
      });
      cy.expect(Pane(including('Claim')).exists());
    },
  );
});
