import Users from '../../../support/fragments/users/users';
import generatePassword from '../../../support/utils/generatePassword';

describe('Eureka', () => {
  describe('Login', () => {
    // generated passwords contain upper/lower case letters, digits and special characters
    const newPassword = `${generatePassword(12)}!1`;
    const wrongPassword = `${generatePassword(12)}!2`;
    const usernameMismatchMessage = 'Provided username does not match the provided userId';
    const wrongPasswordMessage = 'Current password is incorrect';
    const passwordRequiredMessage = 'Current password is required to change credentials';
    const nullPasswordMessage = 'must not be null';
    let userA;
    let userB;

    const verifyUpdateRejected = (response, expectedMessage) => {
      expect(response.status).to.eq(400);
      expect(response.body.errors[0].message).to.include(expectedMessage);
    };

    before('Create test data', () => {
      cy.getAdminToken();
      cy.createTempUser([]).then((userProperties) => {
        userA = userProperties;
      });
      cy.createTempUser([]).then((userProperties) => {
        userB = userProperties;
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(userA.userId);
      Users.deleteViaApi(userB.userId);
    });

    it(
      'C1632703 Password is not changed when username and id conflict in /authn/update body or current password is missing/incorrect for other user (eureka)',
      { tags: ['criticalPath', 'eureka', 'C1632703'] },
      () => {
        // Step 1: log in as User A and note the "folioAccessToken" cookie value
        cy.loginWithExpiryViaApi(userA.username, userA.password).then((loginResponse) => {
          expect(loginResponse.status).to.eq(201);
          const accessTokenCookie = loginResponse.headers['set-cookie'].find((entry) =>
            entry.startsWith('folioAccessToken='),
          );
          expect(accessTokenCookie, 'folioAccessToken cookie is set').to.not.equal(undefined);
          const tokenA = accessTokenCookie.match(/folioAccessToken=([^;]+)/)[1];

          // the token has to be the only credentials of the next requests - not the cookies
          cy.clearCookies({ domain: null });

          // Step 2: User A's username with User B's id
          cy.updateCredentials(userA.username, userA.password, newPassword, userB.userId, {
            token: tokenA,
          }).then((response) => verifyUpdateRejected(response, usernameMismatchMessage));

          // Step 3: User B's username with User A's id
          cy.updateCredentials(userB.username, userA.password, newPassword, userA.userId, {
            token: tokenA,
          }).then((response) => verifyUpdateRejected(response, usernameMismatchMessage));

          // Step 4: User B's username and id, a wrong current password
          cy.updateCredentials(userB.username, wrongPassword, newPassword, userB.userId, {
            token: tokenA,
          }).then((response) => verifyUpdateRejected(response, wrongPasswordMessage));

          // Step 5: User A's username and id, an empty current password
          cy.updateCredentials(userA.username, '', newPassword, userA.userId, {
            token: tokenA,
          }).then((response) => verifyUpdateRejected(response, passwordRequiredMessage));

          // Step 6: User A's username and id, no "password" property
          cy.updateCredentials(userA.username, undefined, newPassword, userA.userId, {
            token: tokenA,
            omitPassword: true,
          }).then((response) => verifyUpdateRejected(response, nullPasswordMessage));
        });

        // Step 7: User B cannot log in with the new password
        cy.loginWithExpiryViaApi(userB.username, newPassword).then((response) => {
          expect(response.status).to.eq(401);
        });

        // Step 8: User B can log in with the current password
        cy.loginWithExpiryViaApi(userB.username, userB.password).then((response) => {
          expect(response.status).to.eq(201);
        });

        // Step 9: User A cannot log in with the new password
        cy.loginWithExpiryViaApi(userA.username, newPassword).then((response) => {
          expect(response.status).to.eq(401);
        });

        // Step 10: User A can log in with the current password
        cy.loginWithExpiryViaApi(userA.username, userA.password).then((response) => {
          expect(response.status).to.eq(201);
        });
      },
    );
  });
});
