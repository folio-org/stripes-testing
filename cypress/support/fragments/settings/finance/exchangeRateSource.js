import { v4 as uuid } from 'uuid';

import {
  Button,
  Callout,
  Checkbox,
  including,
  NavListItem,
  Pane,
  Selection,
} from '../../../../../interactors';
import { APPLICATION_NAMES, REQUEST_METHOD } from '../../../constants';
import Tenant from '../../../tenant';
import TopMenuNavigation from '../../topMenuNavigation';
import SettingsPane from '../settingsPane';
import getExchangeRateSourceTestConfig from './exchangeRateSourceTestConfig';

const API = 'finance-storage/exchange-rate-source';
const SETTINGS_PANE = Pane({ id: 'exchange-rate-source-settings' });
const providerEnabled = SETTINGS_PANE.find(Checkbox('Specify exchange rate provider'));
const providerType = SETTINGS_PANE.find(Selection(including('Exchange rate provider type')));
const save = SETTINGS_PANE.find(Button('Save'));
const saved = Callout({ textContent: 'Settings successfully updated.', type: 'success' });

/**
 * The exchange-rate source resource includes configured credentials. Keep all read and write
 * responses out of the command log, do not alias or wrap the returned configuration, and assert
 * status and boolean prerequisites rather than exposing the credential-bearing object.
 */
function sourceRequest(method, path, body) {
  const headers = {
    'x-okapi-tenant': Tenant.get(),
    'Content-type': 'application/json',
  };
  if (!Cypress.env('rtrAuth') && !Cypress.env('eureka')) {
    headers['x-okapi-token'] = Cypress.env('token');
  }

  return cy.request({
    method,
    url: `${Cypress.env('OKAPI_HOST')}/${path}`,
    headers,
    body,
    failOnStatusCode: false,
    retryOnNetworkFailure: method === REQUEST_METHOD.GET,
    log: false,
  });
}

/**
 * Reads the singleton without logging its response. A missing resource is distinct from a
 * failed read, so setup never overwrites settings on an unexpected response.
 */
function readSource() {
  return sourceRequest(REQUEST_METHOD.GET, API).then(({ status, body }) => {
    if (status === 404) return null;

    expect(status, 'exchange rate source GET').to.equal(200);
    expect(
      Boolean(
        body?.id && body.providerType && body.providerUri && typeof body.enabled === 'boolean',
      ),
      'readable exchange rate source',
    ).to.equal(true);

    return body;
  });
}

/** Compare credential-bearing settings through booleans only. */
function sameSourceIdentity(current, expected) {
  return Boolean(
    current &&
    expected &&
    current.id === expected.id &&
    current.providerType === expected.providerType &&
    current.providerUri === expected.providerUri &&
    (current.apiKey || '') === (expected.apiKey || '') &&
    (current.apiSecret || '') === (expected.apiSecret || '') &&
    (current.refreshInterval ?? 86400) === (expected.refreshInterval ?? 86400),
  );
}

function sameSourceState(current, expected) {
  return (
    current === expected ||
    (sameSourceIdentity(current, expected) && current.enabled === expected.enabled)
  );
}

/** Send writable settings only; metadata is server-owned. */
function sourcePayload({
  id,
  enabled,
  providerType,
  providerUri,
  apiKey,
  apiSecret,
  refreshInterval,
}) {
  return { id, enabled, providerType, providerUri, apiKey, apiSecret, refreshInterval };
}

function requireRestorableSource(source) {
  if (!source || source.providerType === 'treasury.gov') return;

  const credentialIsReadable = (value) =>
    typeof value === 'string' &&
    Boolean(value.trim()) &&
    !/^(?:[*•]+|<redacted>|redacted)$/i.test(value);

  expect(credentialIsReadable(source.apiKey), 'existing provider key can be restored').to.equal(
    true,
  );

  if (source.apiSecret || source.providerType === 'convera.com') {
    expect(
      credentialIsReadable(source.apiSecret),
      'existing provider secret can be restored',
    ).to.equal(true);
  }
}

/**
 * Builds a reversible fixture without writing anything yet. The caller registers it in the
 * flow before install, so cleanup can run even if a request succeeds but its verification fails.
 * Credential-bearing snapshots stay in the fixture closure, not in the flow context.
 */
function buildFixture(original, { source, providerTypeLabel }) {
  const desired = {
    id: original?.id || uuid(),
    enabled: true,
    ...(original?.refreshInterval === undefined
      ? {}
      : { refreshInterval: original.refreshInterval }),
    ...source,
  };
  const path = `${API}/${desired.id}`;

  let installAttempted = false;

  const verifyEnabled = (enabled) =>
    readSource().then((current) => {
      expect(
        sameSourceState(current, { ...desired, enabled }),
        'test provider configured with the expected enabled state',
      ).to.equal(true);
    });

  return {
    providerTypeLabel,

    install() {
      return readSource()
        .then((current) => {
          expect(sameSourceState(current, original), 'provider unchanged since snapshot').to.equal(
            true,
          );

          if (sameSourceState(current, desired)) {
            installAttempted = true;
            return undefined;
          }

          installAttempted = true;

          return sourceRequest(
            original ? REQUEST_METHOD.PUT : REQUEST_METHOD.POST,
            original ? path : API,
            sourcePayload(desired),
          ).then(({ status }) => {
            expect(status, 'test provider setup').to.be.oneOf(original ? [200, 204] : [201]);
          });
        })
        .then(() => verifyEnabled(true));
    },

    setEnabled(enabled) {
      return readSource()
        .then((current) => {
          expect(
            sameSourceIdentity(current, desired),
            'current provider belongs to this test',
          ).to.equal(true);

          if (current.enabled === enabled) return undefined;

          return sourceRequest(
            REQUEST_METHOD.PUT,
            path,
            sourcePayload({ ...current, enabled }),
          ).then(({ status }) => {
            expect(status, 'exchange rate source enable update').to.be.oneOf([200, 204]);
          });
        })
        .then(() => verifyEnabled(enabled));
    },

    verifyEnabled,

    restore() {
      if (!installAttempted) return cy.wrap(null, { log: false });

      return sourceRequest(REQUEST_METHOD.GET, API).then(({ status, body }) => {
        if (![200, 404].includes(status)) return `Exchange rate source GET failed: HTTP ${status}`;

        const current = status === 404 ? null : body;

        if (sameSourceState(current, original)) return null;

        if (!sameSourceIdentity(current, desired)) {
          return 'Exchange rate source changed outside the test; no restoration write was made';
        }

        return sourceRequest(
          original ? REQUEST_METHOD.PUT : REQUEST_METHOD.DELETE,
          path,
          original ? sourcePayload(original) : undefined,
        ).then(({ status: writeStatus }) => {
          if (!(original ? [200, 204] : [204, 404]).includes(writeStatus)) {
            return `Exchange rate source restoration failed: HTTP ${writeStatus}`;
          }

          return sourceRequest(REQUEST_METHOD.GET, API).then((restored) => {
            const expectedStatus = original ? 200 : 404;
            const source = restored.status === 404 ? null : restored.body;

            if (restored.status !== expectedStatus || !sameSourceState(source, original)) {
              return 'The original exchange rate source configuration was not restored';
            }

            return null;
          });
        });
      });
    },
  };
}

export default {
  /** Suppresses network logs without changing the actual request or response. */
  hideCredentialRequestLogs() {
    cy.intercept({ pathname: new RegExp(`/${API}(?:/[^/]+)?$`) }, { log: false });
  },

  /** Reads env and snapshots a restorable tenant source before creating a case-owned fixture. */
  prepareFromEnv() {
    const configuration = getExchangeRateSourceTestConfig();

    return readSource().then((original) => {
      requireRestorableSource(original);
      return buildFixture(original, configuration);
    });
  },

  /**
   * Opens Finance settings through the current application's navigation and selects the exchange
   * rate source. The provider form is rendered after its real configuration is fetched.
   */
  open() {
    TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.SETTINGS);
    SettingsPane.selectSettingsTab(APPLICATION_NAMES.FINANCE);
    cy.do(NavListItem('Exchange rate source').click());
    return cy.expect(SETTINGS_PANE.exists());
  },

  /** Enables the saved provider without entering or revealing its credentials. */
  enableAndSave(providerTypeLabel) {
    cy.expect([providerEnabled.has({ checked: false }), save.has({ disabled: true })]);
    cy.do(providerEnabled.click());
    cy.expect([
      providerEnabled.has({ checked: true }),
      providerType.has({ value: providerTypeLabel }),
      save.has({ disabled: false }),
    ]);
    cy.do(save.click());
    cy.expect([saved.exists(), save.has({ disabled: true })]);
  },
};
