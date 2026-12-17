/* eslint-disable consistent-return */
import { adminUsernames } from '../dictionary/affiliations';
import Tenant from '../tenant';

Cypress.Commands.add('getToken', (username, password, getServicePoint = false) => {
  let pathToSet = 'bl-users/login-with-expiry';
  if (!Cypress.env('rtrAuth')) {
    pathToSet = 'bl-users/login';
  }
  if (Cypress.env('eureka')) {
    cy.okapiRequest({
      method: 'POST',
      path: 'authn/login',
      body: { username, password },
      isDefaultSearchParamsRequired: false,
    });
  } else {
    cy.okapiRequest({
      method: 'POST',
      path: pathToSet,
      body: { username, password },
      isDefaultSearchParamsRequired: false,
      headers: {
        'x-okapi-tenant': Tenant.get(),
      },
    }).then(({ body, headers }) => {
      if (getServicePoint) {
        const defaultServicePoint = body.servicePointsUser.servicePoints.find(
          ({ id }) => id === body.servicePointsUser.defaultServicePointId,
        );
        Cypress.env('defaultServicePoint', defaultServicePoint);
      }
      if (!Cypress.env('rtrAuth')) {
        Cypress.env('token', headers['x-okapi-token']);
      }
    });
  }
});

Cypress.Commands.add('setUserPassword', (userCredentials, ignoreErrors = false) => {
  cy.okapiRequest({
    method: 'POST',
    path: 'authn/credentials',
    body: userCredentials,
    isDefaultSearchParamsRequired: false,
    failOnStatusCode: !ignoreErrors,
  });
});

Cypress.Commands.add('getAdminToken', (clearCookies = true) => {
  if (clearCookies) {
    cy.wait(1000); // Wait for any ongoing requests to finish
    cy.clearCookies({ domain: null });
    cy.wait(2000); // Wait for cookies to be cleared
  }
  cy.getToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
});

Cypress.Commands.add('getCollegeAdminToken', () => {
  cy.getToken(adminUsernames.college, Cypress.env('diku_password'));
});

Cypress.Commands.add('getUniversityAdminToken', () => {
  cy.getToken(adminUsernames.university, Cypress.env('diku_password'));
});

Cypress.Commands.add('getUserTokenOfAdminUser', () => {
  cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
});

Cypress.Commands.add('getUserToken', (username, password) => {
  let pathToSet = 'bl-users/login-with-expiry';
  if (!Cypress.env('rtrAuth')) {
    pathToSet = 'bl-users/login';
  }
  if (Cypress.env('eureka')) {
    pathToSet = 'authn/login';
  }
  cy.okapiRequest({
    method: 'POST',
    path: pathToSet,
    body: { username, password },
    isDefaultSearchParamsRequired: false,
  }).then(({ headers }) => {
    if (!Cypress.env('rtrAuth') && !Cypress.env('eureka')) {
      Cypress.env('token', headers['x-okapi-token']);
    }
  });
});

Cypress.Commands.add('getUsersKeycloakSelf', (additionalHeaders = {}) => {
  return cy.okapiRequest({
    path: 'users-keycloak/_self',
    isDefaultSearchParamsRequired: false,
    failOnStatusCode: false,
    additionalHeaders,
  });
});

Cypress.Commands.add('logoutViaApi', () => {
  cy.okapiRequest({
    method: 'POST',
    path: 'authn/logout',
    isDefaultSearchParamsRequired: false,
    failOnStatusCode: false,
  });
});

Cypress.Commands.add('logoutAllViaApi', (additionalHeaders = {}) => {
  return cy.okapiRequest({
    method: 'POST',
    path: 'authn/logout-all',
    isDefaultSearchParamsRequired: false,
    failOnStatusCode: false,
    additionalHeaders,
  });
});

// options (both optional):
// token - sent as the "x-okapi-token" header (the request cookies are sent as well, so clear them
// first to have the token as the only credentials)
// omitPassword - the "password" property is not sent at all (not even empty)
Cypress.Commands.add(
  'updateCredentials',
  (username, oldPassword, newPassword, userId, { token, omitPassword = false } = {}) => {
    const body = { username, newPassword };
    if (!omitPassword) body.password = oldPassword;
    if (userId) body.userId = userId;
    return cy.okapiRequest({
      method: 'POST',
      path: 'authn/update',
      body,
      isDefaultSearchParamsRequired: false,
      failOnStatusCode: false,
      additionalHeaders: token ? { 'x-okapi-token': token } : null,
    });
  },
);

// Eureka login with the token expiry; the response is yielded whatever its status is
Cypress.Commands.add('loginWithExpiryViaApi', (username, password) => {
  return cy.okapiRequest({
    method: 'POST',
    path: 'authn/login-with-expiry',
    body: { username, password },
    isDefaultSearchParamsRequired: false,
    failOnStatusCode: false,
  });
});

// eslint-disable-next-line no-unused-vars
Cypress.Commands.add('waitForAuthRefresh', (callback, timeout = 20_000) => {
  const alias = `authnRefreshCall_${Date.now()}_${Math.floor(Math.random() * 10 ** 5)}`;
  cy.intercept('POST', '/authn/refresh').as(alias);

  callback();

  // cy.log(`Waiting ${timeout / 1000} sec for /authn/refresh call...`);
  // cy.window({ log: false }).then(() => {
  //   return cy.wrap(null, { log: false }).then(() => {
  //     const pollInterval = 100;
  //     const startTime = Date.now();

  //     const checkForRequest = () => {
  //       return cy.get(`@${alias}.all`, { log: false }).then((interceptions) => {
  //         if (interceptions.length > 0) {
  //           return cy
  //             .wait(`@${alias}`)
  //             .its('response.statusCode')
  //             .should('be.oneOf', [200, 201])
  //             .then(() => {
  //               cy.wait(500);
  //             });
  //         }
  //         if (Date.now() - startTime >= timeout) {
  //           cy.log('No /authn/refresh call made - continuing the test.');
  //           return;
  //         }
  //         return cy.wait(pollInterval, { log: false }).then(checkForRequest);
  //       });
  //     };
  //     return checkForRequest();
  //   });
  // });
});

Cypress.Commands.add('getConsortiaStatus', () => {
  cy.okapiRequest({
    path: 'consortia-configuration',
    failOnStatusCode: false,
    isDefaultSearchParamsRequired: false,
  }).then(({ body, status }) => {
    cy.log('getConsortiaStatus', body, status);
    if (status === 200) {
      return cy.wrap({ centralTenantId: body.centralTenantId, isConsortia: true });
    }
    return cy.wrap({ centralTenantId: null, isConsortia: false });
  });
});

Cypress.Commands.add('ifConsortia', (condition, callback) => {
  return cy.wrap(Cypress.env('isConsortia')).then((isConsortiaStatus) => {
    if (isConsortiaStatus === undefined) {
      cy.getConsortiaStatus().then(({ isConsortia }) => {
        Cypress.env('isConsortia', isConsortia);
        if (condition === isConsortia) {
          return cy.wrap(callback());
        }
      });
    } else if (condition === isConsortiaStatus) {
      return cy.wrap(callback());
    }
  });
});

Cypress.Commands.add('getLocateGuestToken', () => {
  cy.request({
    method: 'GET',
    url: `${Cypress.env('LOCATE_OKAPI_HOST')}/opac-auth/guest-token`,
    headers: {
      'x-okapi-tenant': `${Cypress.env('LOCATE_TENANT')}`,
      'Content-type': 'application/json',
    },
  }).then(({ headers }) => {
    Cypress.env('locate_guest_token', headers['x-okapi-token']);
  });
});
