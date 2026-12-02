# `cypress/support/fragments/organizations/integrations/integrations.js`

Integration configuration data factory and API helpers for EDI/FTP integrations.
Functions:
- `getDefaultIntegration({vendorId, acqMethodId, accountNoList, ediFtp, ediSchedule, ...})` returns a default integration config payload
- `createIntegrationViaApi(config)` POST creates an integration config via Okapi
- `getIntegrationConfigViaApi(configId)` GET retrieves an integration config
- `deleteIntegrationViaApi(configId, {failOnStatusCode})` DELETE removes an integration config
