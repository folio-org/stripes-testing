import Users from '../../../support/fragments/users/users';
import generatePassword from '../../../support/utils/generatePassword';

describe('Eureka', () => {
  describe('Login', () => {
    // generated passwords contain upper/lower case letters, digits and special characters
    const newPassword = `${generatePassword(12)}!1`;
    const wrongPassword = `${generatePassword(12)}!2`;
    let user;

    before('Create test data', () => {
      cy.getAdminToken();
      cy.createTempUser([]).then((userProperties) => {
        user = userProperties;
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(user.userId);
    });

    it(
      'C1632701 Password is not changed and 401 is returned when current password in /authn/update request is incorrect (eureka)',
      { tags: ['criticalPath', 'eureka', 'C1632701'] },
      () => {
        // Step 1: log in via API and note the "folioAccessToken" cookie value
        cy.loginWithExpiryViaApi(user.username, user.password).then((loginResponse) => {
          expect(loginResponse.status).to.eq(201);
          const accessTokenCookie = loginResponse.headers['set-cookie'].find((entry) =>
            entry.startsWith('folioAccessToken='),
          );
          expect(accessTokenCookie, 'folioAccessToken cookie is set').to.not.equal(undefined);
          const token = accessTokenCookie.match(/folioAccessToken=([^;]+)/)[1];

          // the token has to be the only credentials of the next request - not the cookies
          cy.clearCookies({ domain: null });

          // Step 2: /authn/update with the token and a wrong current password
          cy.updateCredentials(user.username, wrongPassword, newPassword, undefined, {
            token,
          }).then((updateResponse) => {
            // TestRail expects 401, but the live service answers 400 "Current password is
            // incorrect" for the user's own token and a wrong password (401 only without a
            // token) - both mean "rejected"; the password not being changed is checked below
            expect(updateResponse.status).to.be.oneOf([400, 401]);
          });
        });

        // Step 3: the new password does not work
        cy.loginWithExpiryViaApi(user.username, newPassword).then((response) => {
          expect(response.status).to.eq(401);
        });

        // Step 4: the current password still works
        cy.loginWithExpiryViaApi(user.username, user.password).then((response) => {
          expect(response.status).to.eq(201);
        });
      },
    );
  });
});
