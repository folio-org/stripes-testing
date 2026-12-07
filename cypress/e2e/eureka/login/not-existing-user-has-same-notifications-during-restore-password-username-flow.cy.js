import localforage from 'localforage';
import ForgotPasswordOrUsername from '../../../support/fragments/login/forgotPasswordOrUsername';
import Login from '../../../support/fragments/login/login';
import getRandomPostfix, { randomNDigitNumber } from '../../../support/utils/stringTools';

describe('Eureka', () => {
  describe('Login', () => {
    const randomPostfix = getRandomPostfix();
    const testData = {
      // belongs to no user, so FOLIO has nobody to send the email to
      notExistingEmail: `at_c965833_${randomPostfix}@example.com`,
      // random digits, no user has these numbers
      // "Forgot username?" accepts only digits and dashes in a phone number ("+", spaces and
      // brackets give "Please enter a valid email address."), so the same formats are used in both flows
      notExistingPhone: `${randomNDigitNumber(10)}`,
      notExistingMobilePhone: `${randomNDigitNumber(3)}-${randomNDigitNumber(3)}-${randomNDigitNumber(4)}`,
    };

    // The app restores the session saved in the browser by the previous run and, with no
    // cookies, fails ("Sorry, there was an error during initialization") - cy.login clears it too
    const openLoginPage = () => {
      localforage.removeItem('okapiSess');
      cy.logoutViaApi();
      cy.wait(3000);
      cy.clearCookies({ domain: null });
      cy.visit('/');
    };

    // Nothing has been sent to the address; the email is sent asynchronously, so the check is
    // repeated after a pause to catch a late one (the sent emails are read from mod-email)
    const verifyNoEmailSent = (address) => {
      cy.getAdminToken(false);
      cy.getSentEmailsApi(address).then((emails) => {
        expect(emails).to.have.length(0);
      });
      cy.wait(10_000);
      cy.getSentEmailsApi(address).then((emails) => {
        expect(emails).to.have.length(0);
      });
    };

    it(
      'C965833 Not existing user has the same notifications as existing one during restore password/username flow in security purpose (eureka)',
      { tags: ['criticalPath', 'eureka', 'C965833'] },
      () => {
        // Step 1: Forgot password > an email which is not in the system > Continue; the same
        // message as for an existing user, the email is not received
        openLoginPage();
        Login.openForgotPassword();
        ForgotPasswordOrUsername.waitLoadingForgotPassword();
        ForgotPasswordOrUsername.fillUsernameEmailOrPhone(testData.notExistingEmail);
        ForgotPasswordOrUsername.clickContinue();
        ForgotPasswordOrUsername.verifyCheckYourEmailPage(testData.notExistingEmail);
        verifyNoEmailSent(testData.notExistingEmail);

        // Step 2: Forgot password > a phone number which is not in the system > Continue
        openLoginPage();
        Login.openForgotPassword();
        ForgotPasswordOrUsername.waitLoadingForgotPassword();
        ForgotPasswordOrUsername.fillUsernameEmailOrPhone(testData.notExistingPhone);
        ForgotPasswordOrUsername.clickContinue();
        ForgotPasswordOrUsername.verifyCheckYourEmailPage();

        // Step 3: Forgot password > a mobile phone number which is not in the system > Continue
        openLoginPage();
        Login.openForgotPassword();
        ForgotPasswordOrUsername.waitLoadingForgotPassword();
        ForgotPasswordOrUsername.fillUsernameEmailOrPhone(testData.notExistingMobilePhone);
        ForgotPasswordOrUsername.clickContinue();
        ForgotPasswordOrUsername.verifyCheckYourEmailPage();

        // Step 4: Forgot username > an email which is not in the system > Continue; the same
        // message as for an existing user, the email is not received
        openLoginPage();
        Login.openForgotUsername();
        ForgotPasswordOrUsername.waitLoadingForgotUsername();
        ForgotPasswordOrUsername.fillUsernameEmailOrPhone(testData.notExistingEmail);
        ForgotPasswordOrUsername.clickContinue();
        ForgotPasswordOrUsername.verifyCheckYourEmailPage(testData.notExistingEmail);
        verifyNoEmailSent(testData.notExistingEmail);

        // Step 5: Forgot username > a phone number which is not in the system > Continue
        openLoginPage();
        Login.openForgotUsername();
        ForgotPasswordOrUsername.waitLoadingForgotUsername();
        ForgotPasswordOrUsername.fillUsernameEmailOrPhone(testData.notExistingPhone);
        ForgotPasswordOrUsername.clickContinue();
        ForgotPasswordOrUsername.verifyCheckYourEmailPage();

        // Step 6: Forgot username > a mobile phone number which is not in the system > Continue
        openLoginPage();
        Login.openForgotUsername();
        ForgotPasswordOrUsername.waitLoadingForgotUsername();
        ForgotPasswordOrUsername.fillUsernameEmailOrPhone(testData.notExistingMobilePhone);
        ForgotPasswordOrUsername.clickContinue();
        ForgotPasswordOrUsername.verifyCheckYourEmailPage();
      },
    );
  });
});
