import SettingsMenu from '../fragments/settingsMenu';
import { Localization } from '../fragments/settings/tenant/general';
import Modals from '../fragments/modals';

export const loginAsAdminWithEnglishLocale = () => {
  // hide sensitive data from the report
  cy.allure().logCommandSteps(false);
  cy.loginAsAdmin({
    path: SettingsMenu.sessionLocalePath,
    waiter: Localization.americanEnglishButtonWaitLoading,
  });
  cy.allure().logCommandSteps();
  // close service point modal if it appears after login
  Modals.closeModalWithEscapeIfAny();
  // change session locale to English (temporary action, won't affect tenant settings)
  Localization.selectAmericanEnglish();
  // close service point modal if it appears switching locale
  Modals.closeModalWithEscapeIfAny();
};
