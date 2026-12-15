# `cypress/support/fragments/orders/check-in/checkIn.js`

API helpers for order check-in operations (receiving pieces at the order level).
Functions:
- `getDefaultCheckInConfig({poLineId, orderPieceId, locationId, holdingId, barcode})` returns a default check-in config object
- `getOrderCheckInViaApi(searchParams)` GET retrieves check-in records via Okapi
- `createOrderCheckInViaApi(checkIn)` POST creates/submits a check-in via Okapi
