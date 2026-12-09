import TopMenu from '../../../support/fragments/topMenu';
import SettingsInventory from '../../../support/fragments/settings/inventory/settingsInventory';
import Z3950TargetProfiles from '../../../support/fragments/settings/inventory/integrations/z39.50TargetProfiles';
import Settings from '../../../support/fragments/settings/settingsPane';
import Modals from '../../../support/fragments/modals';

describe('fse-copycat - UI (no data manipulation)', () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.loginAsAdmin({
      path: TopMenu.settingsPath,
      waiter: Settings.waitSettingsPaneLoading,
    });
    cy.allure().logCommandSteps();
    // close service point modal if it appears after login
    Modals.closeModalWithEscapeIfAny();
  });

  it(
    `TC195639 - verify that profiles are displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'copycat', 'inventory', 'TC195639'] },
    () => {
      Settings.waitSettingsPaneLoading();
      SettingsInventory.goToSettingsInventoryNoInteractors();
      SettingsInventory.selectz3950ProfilesNoInteractors();
      Z3950TargetProfiles.verifyTargetProfilesListDisplayedNoIntearctors();
    },
  );
});
