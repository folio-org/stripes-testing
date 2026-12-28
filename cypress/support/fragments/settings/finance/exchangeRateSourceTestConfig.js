const PROVIDERS = new Map([
  [
    'currencyapi.com',
    {
      host: 'api.currencyapi.com',
      label: 'Key required',
      requiresKey: true,
    },
  ],
  [
    'treasury.gov',
    {
      host: 'api.fiscaldata.treasury.gov',
      label: 'No key required',
      requiresKey: false,
    },
  ],
]);

const ENV = {
  TYPE: 'EXCHANGE_RATE_PROVIDER_TYPE',
  URI: 'EXCHANGE_RATE_PROVIDER_URI',
  KEY: 'EXCHANGE_RATE_API_KEY',
  SECRET: 'EXCHANGE_RATE_API_SECRET',
};

function requireEnv(name) {
  const value = Cypress.env(name);

  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Missing exchange-rate configuration: CYPRESS_${name}`);
  }

  return value;
}

function isSafeProviderUri(uri, host) {
  try {
    const { protocol, hostname, port, username, password, searchParams, hash } = new URL(uri);

    return (
      protocol === 'https:' &&
      hostname === host &&
      !port &&
      !username &&
      !password &&
      !hash &&
      !Array.from(searchParams.keys()).some((name) => /key|token|secret|password/i.test(name))
    );
  } catch {
    return false;
  }
}

/**
 * Resolves the external provider from Cypress env before any tenant settings are changed.
 * Both providers need CYPRESS_EXCHANGE_RATE_PROVIDER_TYPE and CYPRESS_EXCHANGE_RATE_PROVIDER_URI.
 * Only currencyapi.com reads CYPRESS_EXCHANGE_RATE_API_KEY and the optional API secret.
 *
 * @returns {{ source: object, providerTypeLabel: string }}
 */
export default function getExchangeRateSourceTestConfig() {
  const providerType = requireEnv(ENV.TYPE).trim();
  const provider = PROVIDERS.get(providerType);

  if (!provider) {
    throw new Error('CYPRESS_EXCHANGE_RATE_PROVIDER_TYPE must be currencyapi.com or treasury.gov');
  }

  const providerUri = requireEnv(ENV.URI).trim();

  if (!isSafeProviderUri(providerUri, provider.host)) {
    throw new Error(
      `CYPRESS_EXCHANGE_RATE_PROVIDER_URI must be an HTTPS ${provider.host} URL without credentials`,
    );
  }

  const source = { providerType, providerUri };

  if (provider.requiresKey) {
    const secret = Cypress.env(ENV.SECRET);

    if (secret != null && typeof secret !== 'string') {
      throw new Error('CYPRESS_EXCHANGE_RATE_API_SECRET must be a string when supplied');
    }

    return {
      source: {
        ...source,
        apiKey: requireEnv(ENV.KEY),
        ...(secret ? { apiSecret: secret } : {}),
      },
      providerTypeLabel: provider.label,
    };
  }

  return { source, providerTypeLabel: provider.label };
}
