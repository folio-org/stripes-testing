import Users from '../../../support/fragments/users/users';
import generatePassword from '../../../support/utils/generatePassword';

describe('Eureka', () => {
  describe('Login', () => {
    // generated passwords contain upper/lower case letters, digits and special characters
    const newPassword1 = `${generatePassword(12)}!1`;
    const newPassword2 = `${generatePassword(12)}!2`;
    let user;

    const getAccessToken = (loginResponse) => {
      const accessTokenCookie = loginResponse.headers['set-cookie'].find((entry) =>
        entry.startsWith('folioAccessToken='),
      );
      expect(accessTokenCookie, 'folioAccessToken cookie is set').to.not.equal(undefined);
      return accessTokenCookie.match(/folioAccessToken=([^;]+)/)[1];
    };

    before('Create test data', () => {
      cy.getAdminToken();
      // no permissions, so no roles and no capabilities; the username contains letters
      cy.createTempUser([]).then((userProperties) => {
        user = userProperties;
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(user.userId);
    });

    it(
      'C1632704 User without assigned roles or capabilities can change own password with userId omitted or username in different letter case (eureka)',
      { tags: ['criticalPath', 'eureka', 'C1632704'] },
      () => {
        // Step 1: log in via API and note the "folioAccessToken" cookie value as token 1
        cy.loginWithExpiryViaApi(user.username, user.password).then((loginResponse1) => {
          expect(loginResponse1.status).to.eq(201);
          const token1 = getAccessToken(loginResponse1);

          // the token has to be the only credentials of the next request - not the cookies
          cy.clearCookies({ domain: null });

          // Step 2: /authn/update with token 1, no "userId" in the body
          cy.updateCredentials(user.username, user.password, newPassword1, undefined, {
            token: token1,
          }).then((updateResponse1) => {
            expect(updateResponse1.status).to.eq(204);
          });
        });

        // Step 3: the current password does not work anymore
        cy.loginWithExpiryViaApi(user.username, user.password).then((response) => {
          expect(response.status).to.eq(401);
        });

        // Step 4: log in with new password 1 and note the "folioAccessToken" cookie value as token 2
        cy.loginWithExpiryViaApi(user.username, newPassword1).then((loginResponse2) => {
          expect(loginResponse2.status).to.eq(201);
          const token2 = getAccessToken(loginResponse2);

          cy.clearCookies({ domain: null });

          // Step 5: /authn/update with token 2, the username in upper case and the user id
          cy.updateCredentials(
            user.username.toUpperCase(),
            newPassword1,
            newPassword2,
            user.userId,
            { token: token2 },
          ).then((updateResponse2) => {
            expect(updateResponse2.status).to.eq(204);
          });
        });

        // Step 6: new password 1 does not work anymore
        cy.loginWithExpiryViaApi(user.username, newPassword1).then((response) => {
          expect(response.status).to.eq(401);
        });

        // Step 7: new password 2 works
        cy.loginWithExpiryViaApi(user.username, newPassword2).then((response) => {
          expect(response.status).to.eq(201);
        });
      },
    );
  });
});
