# `cypress/support/fragments/oai-pmh/oaiPmhEdge.js`

Encapsulates OAI-PMH Edge URL construction and request helpers.
Functions:
- `getEdgeOaiPmhUrl(params)` builds the OAI-PMH Edge URL for a request
- `verifyEdgeResponse(response)` asserts the Edge response is valid
- `getApiKey(affiliation)` return the edge API key for the given affiliation
- `getRecordRequest(instanceUuid, tenantId, metadataPrefix = "marc21", apiKey)` send an OAI-PMH GetRecord request to the edge host
- `isEdgeConfigured()` return true if the EDGE_HOST env var is set
- `listIdentifiersRequest(metadataPrefix = "marc21", apiKey, fromDate = null, untilDate = null)` send an OAI-PMH ListIdentifiers request
- `listIdentifiersRequestWithResumptionToken(resumptionToken, apiKey)` send a ListIdentifiers request continuing with a resumption token
- `listRecordsRequest(metadataPrefix = "marc21", apiKey, fromDate = null, untilDate = null)` send an OAI-PMH ListRecords request
- `listRecordsRequestWithResumptionToken(resumptionToken, apiKey)` send a ListRecords request continuing with a resumption token
- `validateEdgeConfiguration()` fail if EDGE_HOST is not configured
