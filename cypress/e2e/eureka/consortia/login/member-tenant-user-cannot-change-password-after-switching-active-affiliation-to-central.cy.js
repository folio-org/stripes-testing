import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import ChangePassword from '../../../../support/fragments/settings/my-profile/change-password';
import Users from '../../../../support/fragments/users/users';
import generatePassword from '../../../../support/utils/generatePassword';
import { Heading, including } from '../../../../../interactors';

describe('Eureka', () => {
  describe('Login', () => {
    describe('Consortia', () => {
      // generated passwords contain upper/lower case letters, digits and special characters
      const newPassword1 = `${generatePassword(12)}!1`;
      const newPassword2 = `${generatePassword(12)}!2`;
      const wrongPasswordMessage = 'Current password is incorrect';
      const capabSetsToAssign = [CapabilitySets.uiMyprofileSettingsChangePasswordView];
      const welcomeHeading = Heading(including('Welcome'));
      const testData = {};

      before('Create test data', () => {
        cy.resetTenant();
        cy.getAdminToken();

        // The user is created in the Member tenant, so it is the one the user logs in to
        cy.setTenant(Affiliations.College);
        cy.createTempUser([]).then((userProperties) => {
          testData.user = userProperties;
          cy.assignCapabilitiesToExistingUser(testData.user.userId, [], capabSetsToAssign);

          // The Central affiliation is added automatically; the capability set is assigned there too
          cy.resetTenant();
          cy.assignCapabilitiesToExistingUser(testData.user.userId, [], capabSetsToAssign);

          // The username of the same (shadow) user in the Central tenant has a 5-letter suffix
          cy.getUsers({ limit: 1, query: `"id"="${testData.user.userId}"` }).then((users) => {
            testData.centralUsername = users[0].username;
          });
        });
      });

      after('Delete test data', () => {
        cy.resetTenant();
        cy.getAdminToken(false);
        cy.setTenant(Affiliations.College);
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C1637833 User from Member tenant cannot change password after switching active affiliation to Central tenant (consortia) (eureka)',
        { tags: ['criticalPathECS', 'eureka', 'C1637833'] },
        () => {
          // Step 1: log in in the Member tenant; change the password via the profile menu
          cy.setTenant(Affiliations.College);
          cy.login(testData.user.username, testData.user.password);
          ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college);
          ChangePassword.openChangePasswordViaUserProfile();
          ChangePassword.fillPasswordFields(testData.user.password, newPassword1, newPassword1);
          ChangePassword.saveNewPassword();

          // Step 2: log out; log in with the new password in the Member tenant
          cy.logout();
          cy.login(testData.user.username, newPassword1);
          ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college);

          // Step 3: switch the active affiliation to the Central tenant
          ConsortiumManager.switchActiveAffiliation(tenantNames.college, tenantNames.central);

          // Step 4: change the password in the Central tenant - the request fails
          // the UI posts to mod-users-bl, which calls /authn/update on the backend
          cy.intercept('POST', '**/bl-users/settings/myprofile/password').as('changePassword');
          ChangePassword.openChangePasswordViaUserProfile();
          ChangePassword.fillPasswordFields(newPassword1, newPassword2, newPassword2);
          ChangePassword.clickSave();
          cy.wait('@changePassword').then(({ request, response }) => {
            expect(response.statusCode).to.eq(500);
            expect(JSON.stringify(response.body)).to.include(wrongPasswordMessage);
            expect(request.body.username).to.eq(testData.centralUsername);
          });

          // Step 5: log out; the Member tenant username and new password 2 are rejected
          cy.logout();
          cy.clickLoginAgainButton();
          cy.inputCredentialsAndLogin(testData.user.username, newPassword2);
          cy.verifyInvalidCredentialsMessage();

          // Step 6: the Member tenant username and new password 1 work
          cy.inputCredentialsAndLogin(testData.user.username, newPassword1);
          cy.expect(welcomeHeading.exists());
        },
      );
    });
  });
});
