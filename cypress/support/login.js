import localforage from 'localforage';
import Tenant from './tenant';

import {
  Button,
  Dropdown,
  Heading,
  including,
  Link,
  Select,
  TextField,
  TextInput,
  HTML,
  Spinner,
} from '../../interactors';

const invalidCredentialsMessage = 'Invalid username or password.';
const accountDisabledMessage = 'Account is disabled, contact your administrator.';
const loginAgainButton = Button({ text: 'Log in again' });
const userProfileDropdown = Dropdown({ id: 'profileDropdown' });
const restartLoginLink = Link({ id: 'reset-login' });

// cy.login(..., { retry: true }), Eureka only: Keycloak can reject valid credentials for a short time
// (seen on an ECS member tenant, mostly right after the user is created), so submit the form again
const LOGIN_RETRY_ATTEMPTS = 6;
const LOGIN_RETRY_DELAY_MS = 10_000;
function isLoginRejected($body) {
  return $body.find('#input-error').text().includes(invalidCredentialsMessage);
}
function retryLoginIfCredentialsRejected(username, password, attemptsLeft = LOGIN_RETRY_ATTEMPTS) {
  // wait until the login form is gone (logged in) or Keycloak shows its error
  cy.get('body', { log: false })
    .should(($body) => {
      expect(
        $body.find('#username').length === 0 || isLoginRejected($body),
        'login form submitted',
      ).to.equal(true);
    })
    .then(($body) => {
      if (attemptsLeft > 0 && isLoginRejected($body)) {
        // drop the shown error, so the next check reads only the result of the new submit
        $body.find('#input-error').remove();
        cy.wait(LOGIN_RETRY_DELAY_MS);
        cy.inputCredentialsAndLogin(username, password);
        retryLoginIfCredentialsRejected(username, password, attemptsLeft - 1);
      }
    });
}

Cypress.Commands.add(
  'login',
  (
    username,
    password,
    {
      path = '/',
      waiter = () => cy.expect(Heading(including('Welcome')).exists()),
      authRefresh = false,
      retry = false,
    } = {},
  ) => {
    function loginFn() {
      // We use a behind-the-scenes method of ensuring we are logged
      // out, rather than using the UI, in accordance with the Best
      // Practices guidance at
      // https://docs.cypress.io/guides/references/best-practices.html#Organizing-Tests-Logging-In-Controlling-State
      localforage.removeItem('okapiSess');

      if (Cypress.env('eureka')) {
        cy.logoutViaApi();
        cy.clearCookies({ domain: null }).then(() => {
          cy.visit(path);

          cy.selectTenantIfDropdown();

          cy.inputCredentialsAndLogin(username, password);
          if (retry) retryLoginIfCredentialsRejected(username, password);
          waiter();
        });
      } else {
        cy.visit(path);

        // Todo: find the way to wrap interactor to cy chainable object
        cy.inputCredentialsAndLogin(username, password);
        // TODO: find the way how customize waiter timeout in case of interactors(cy.wrap may be)
        // https://stackoverflow.com/questions/57464806/set-timeout-for-cypress-expect-assertion
        // https://docs.cypress.io/api/commands/wrap#Requirements

        waiter();
        // There seems to be a race condition here: sometimes there is
        // re-render that happens so quickly that following actions like
        //       cy.get('#app-list-item-clickable-courses-module').click()
        // fail because the button becomes detached from the DOM after the
        // get() but before the click().
      }
    }

    if (authRefresh) {
      cy.waitForAuthRefresh(() => {
        loginFn();
      }, 20_000);
    } else loginFn();
  },
);

Cypress.Commands.add('logout', () => {
  cy.do([userProfileDropdown.open(), Button('Log out').click()]);

  cy.expect(loginAgainButton.exists());
});

Cypress.Commands.add('loginAsAdmin', (visitPath) => {
  cy.login(Cypress.env('diku_login'), Cypress.env('diku_password'), visitPath);
  if (Cypress.env('eureka')) {
    // cy.getAdminToken();
  }
});

Cypress.Commands.add('loginAsCollegeAdmin', (visitPath) => {
  cy.login('ECS0001Admin', Cypress.env('diku_password'), visitPath);
  if (Cypress.env('eureka')) {
    // cy.getAdminToken();
  }
});

Cypress.Commands.add('loginAsUniversityAdmin', (visitPath) => {
  cy.login('ECS0005Admin', Cypress.env('diku_password'), visitPath);
  if (Cypress.env('eureka')) {
    // cy.getAdminToken();
  }
});

Cypress.Commands.add('loginAsConsortiumAdmin', (visitPath) => {
  cy.login('consortium_admin', Cypress.env('diku_password'), visitPath);
  if (Cypress.env('eureka')) {
    // cy.getAdminToken();
  }
});

Cypress.Commands.add(
  'checkSsoButton',
  (
    isEureka,
    visitPath = { path: '/', waiter: () => cy.expect(Heading(including('Welcome')).exists()) },
  ) => {
    // We use a behind-the-scenes method of ensuring we are logged
    // out, rather than using the UI, in accordance with the Best
    // Practices guidance at
    // https://docs.cypress.io/guides/references/best-practices.html#Organizing-Tests-Logging-In-Controlling-State
    localforage.removeItem('okapiSess');

    cy.visit(visitPath.path);

    if (!isEureka) {
      // Verify that SSO button displayed for okapi tenants
      cy.expect([Button('Log in via SSO').exists()]);
      // refresh page and check SSO again
      cy.reload(true);
      cy.expect([Button('Log in via SSO').exists()]);
    } else {
      // Verify that SSO button displayed for eureka tenants
      cy.get('img').then(() => {
        cy.wait(1000).then(() => {
          cy.get('body').then(($body) => {
            if ($body.find('select').length > 0) {
              cy.getAdminToken();
              cy.getConsortiaStatus().then((consortiaData) => {
                const targetTenantId = Tenant.get();
                cy.setTenant(consortiaData.centralTenantId);
                cy.getAllTenants().then((userTenants) => {
                  const targetTenant = userTenants.filter(
                    (element) => element.id === targetTenantId,
                  )[0];
                  cy.setTenant(targetTenantId);
                  cy.do(Select('Tenant/Library').choose(targetTenant.name));
                  cy.wait(500);
                  cy.do(Button('Continue').click());
                  cy.wait(1000);
                });
              });
            } else {
              cy.log('No tenant/library select found');
            }
          });
        });
      });
      // check the button
      cy.xpath("//a[contains(@id, 'saml') or contains(@id, 'sso') or contains(@id, 'SSO')]").should(
        'be.visible',
      );
    }
  },
);

Cypress.Commands.add(
  'openLocateUiPage',
  (
    visitPath = {
      path: Cypress.env('LOCATE_HOST'),
      waiter: () => cy.expect(
        Heading(including('Choose a filter or enter a search query to show results.')).exists(),
      ),
    },
  ) => {
    cy.visit(visitPath.path);
  },
);

Cypress.Commands.add('selectTenantIfDropdown', () => {
  if (!Cypress.env('ecsEnabled')) {
    return cy.wrap(null, { log: false });
  }

  return cy.get('img').then(() => {
    cy.wait(1000).then(() => {
      cy.get('body').then(($body) => {
        if ($body.find('select').length > 0) {
          const targetTenantId = Tenant.get();
          cy.resetTenant();
          cy.getAdminToken();
          cy.getConsortiaStatus().then((consortiaData) => {
            cy.setTenant(consortiaData.centralTenantId);
            cy.getAllTenants().then((userTenants) => {
              const targetTenant = userTenants.filter(
                (element) => element.id === targetTenantId,
              )[0];
              cy.setTenant(targetTenantId);
              cy.selectTenantAndContinue(targetTenant.name);
            });
          });
        } else {
          cy.log('No tenant/library select found');
        }
      });
    });
  });
});

Cypress.Commands.add('verifyDefaultTenantSelectionPage', () => {
  cy.expect([
    Select('Tenant/Library').exists(),
    Select('Tenant/Library').has({ checkedOptionText: 'Select your tenant/library' }),
    Button('Continue').has({ disabled: true }),
  ]);
});

Cypress.Commands.add('selectTenantAndContinue', (tenantName) => {
  cy.do(Select('Tenant/Library').choose(tenantName));
  cy.wait(500);
  cy.do(Button('Continue').click());
  cy.wait(1000);
});

Cypress.Commands.add('verifyDefaultEurekaLoginPage', () => {
  cy.expect([
    TextInput({ id: 'username' }).exists(),
    TextInput({ id: 'password' }).exists(),
    Button({ name: 'login' }).exists(),
  ]);
  if (Cypress.env('ecsEnabled')) {
    cy.expect(Link('Return to tenant/library selection screen').exists());
  }
});

const fillInKeycloakCredentials = (origin, username, password) => {
  cy.origin(origin, { args: { username, password } }, ({ username: user, password: pass }) => {
    cy.get('input[name="username"], input#username').should('be.visible').clear().type(user);
    cy.get('input[name="password"], input#password')
      .should('be.visible')
      .clear()
      .type(pass, { log: false });
    cy.get('button[name="login"], input[name="login"], #kc-login')
      .filter(':visible')
      .first()
      .click();
  });
};

const loginViaKeycloakOnLocalhost = (username, password) => {
  const baseOrigin = new URL(Cypress.config('baseUrl')).origin;
  const keycloakOrigin = Cypress.env('KEYCLOAK_ORIGIN');

  if (!keycloakOrigin) {
    throw new Error('KEYCLOAK_ORIGIN must be set for localhost Eureka login runs');
  }

  fillInKeycloakCredentials(keycloakOrigin, username, password);
  cy.location('origin').should('eq', baseOrigin);
};

Cypress.Commands.add('inputCredentialsAndLogin', (username, password) => {
  cy.allure().logCommandSteps(false);
  if (Cypress.env('eureka')) {
    const isLocalhostBaseUrl = new URL(Cypress.config('baseUrl')).hostname === 'localhost';

    if (isLocalhostBaseUrl) {
      loginViaKeycloakOnLocalhost(username, password);
      cy.allure().logCommandSteps(true);
      return;
    }

    cy.do([
      TextInput({ id: 'username' }).fillIn(username),
      TextInput({ id: 'password' }).fillIn(password),
      Button({ name: 'login' }).click(),
    ]);
  } else {
    cy.do([
      TextField('Username').fillIn(username),
      TextField('Password').fillIn(password),
      Button('Log in').click(),
    ]);
  }
  cy.allure().logCommandSteps(true);
});

Cypress.Commands.add('verifyUserNameInProfile', (lastName, firstName) => {
  cy.do(userProfileDropdown.open());
  cy.expect([
    userProfileDropdown
      .find(HTML(including(`${firstName ? `${firstName} ` : ''}${lastName}`)))
      .exists(),
  ]);
  cy.do(userProfileDropdown.close());
});

Cypress.Commands.add('verifyInvalidCredentialsMessage', (isShown = true) => {
  const errorMessage = HTML(including(invalidCredentialsMessage), { id: 'input-error' });
  if (isShown) cy.expect(errorMessage.exists());
  else {
    cy.wait(1000); // wait in case message appears with delay
    cy.expect(errorMessage.absent());
  }
});

Cypress.Commands.add('verifyAccountDisabledMessage', (isShown = true) => {
  const errorMessage = HTML(accountDisabledMessage, { className: including('alert-error') });
  if (isShown) cy.expect(errorMessage.exists());
  else {
    cy.wait(1000); // wait in case message appears with delay
    cy.expect(errorMessage.absent());
  }
});

Cypress.Commands.add('clickLoginAgainButton', () => {
  cy.do(loginAgainButton.click());
  cy.wait(1000);
  cy.expect(Spinner().absent());

  cy.selectTenantIfDropdown();

  if (Cypress.env('eureka')) {
    cy.expect([
      TextInput({ id: 'username' }).exists(),
      TextInput({ id: 'password' }).exists(),
      Button({ name: 'login' }).exists(),
    ]);
  } else {
    cy.expect([
      TextField('Username').exists(),
      TextField('Password').exists(),
      Button('Log in').exists(),
    ]);
  }
});

Cypress.Commands.add('verifyRestartLoginLinkAbsent', () => {
  cy.wait(1000); // wait in case message appears with delay
  cy.expect(restartLoginLink.absent());
});
