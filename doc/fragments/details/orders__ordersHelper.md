# `cypress/support/fragments/orders/ordersHelper.js`

Date-assertion helper and a bank of paired `cy.intercept`/`cy.wait` helpers for order-related API calls. Also exports two location-name constants.
Functions:
- `verifyOrderDateOpened()` reads the "Date opened" field in the purchase-order section and asserts it parses to roughly now (with a fixed offset correction)
- `interceptGetOrders()` / `waitForOrdersQueryCompleted()` intercept and await `GET /orders/composite-orders`
- `interceptGetOrderLines()` / `waitForOrderLinesQueryCompleted()` intercept and await `GET /orders/order-lines`
- `interceptCustomFields()` / `waitForCustomFieldsQueryCompleted()` intercept and await `GET /custom-fields`
- `interceptGetPrefixes()` / `waitForPrefixesQueryCompleted()` intercept and await `GET /orders/configuration/prefixes`
- `interceptGetSuffixes()` / `waitForSuffixesQueryCompleted()` intercept and await `GET /orders/configuration/suffixes`
- `interceptGetReasonsForClosure()` / `waitForReasonsForClosureQueryCompleted()` intercept and await `GET /orders/configuration/reasons-for-closure`
- `interceptGetTenantAddresses()` / `waitForTenantAddressesQueryCompleted()` intercept and await `GET /tenant-addresses`
- `interceptGetSettingsEntries()` / `waitForSettingsEntriesQueryCompleted()` intercept and await `GET /settings/entries`
- `interceptGetTags()` / `waitForTagsQueryCompleted()` intercept and await `GET /tags`
- `interceptGetAcquisitionMethods()` / `waitForAcquisitionMethodsQueryCompleted()` intercept and await `GET /orders/acquisition-methods`
- `interceptGetMaterialTypes()` / `waitForMaterialTypesQueryCompleted()` intercept and await `GET /material-types`
- `interceptGetOrdersStorageSettings()` / `waitForOrdersStorageSettingsQueryCompleted()` intercept and await `GET /orders-storage/settings`
- `interceptGetLocations()` / `waitForGetLocationsQueryCompleted()` intercept and await `GET /locations`
- `interceptGetHoldings()` / `waitForGetHoldingsQueryCompleted()` intercept and await `GET /holdings-storage/holdings`

Constants: `mainLibraryLocation` ('Main Library'), `onlineLibraryLocation` ('Online').
