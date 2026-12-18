# `cypress/support/fragments/inventory/holdings/inventoryHoldings.js`

API-level helpers and UI accordion utilities for managing holdings records in Inventory, including CRUD operations via Okapi.
Functions:
- getHoldingSources(searchParams)
- getHoldingsFolioSource()
- getHoldingsMarcSource()
- createHoldingRecordViaApi(holdingsRecord, ignoreErrors)
- updateInventoryHoldingRecordViaApi(holdingsRecord, ignoreErrors)
- getHoldingsRecordByIdViaApi(id)
- getHoldingsRecordsViaApi(searchParams)
- deleteHoldingRecordByInstanceIdViaApi(instanceId)
- deleteHoldingRecordByLocationIdViaApi(locationId)
- deleteHoldingRecordViaApi(holdingsRecordId, ignoreErrors)
- checkIfExpanded(content, expand)
