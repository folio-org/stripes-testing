# `cypress/support/fragments/orders/newOrder.js`

Default order data factories for creating purchase orders. Also exports data constants `defaultOneTimeOrder`, `defaultOneTimeOrderAPI`, `defaultOngoingTimeOrder`.
Functions:
- `getDefaultOrder({vendorId, poNumber, manualPo, orderType='One-Time'})` returns a default one-time order payload; creates a new organization via API and uses it as vendor if `vendorId` is not provided
- `getDefaultOngoingOrder({vendorId, ongoing})` returns a default ongoing order payload
- `createViaApi(order=defaultOneTimeOrder)` POST creates an order via Okapi
