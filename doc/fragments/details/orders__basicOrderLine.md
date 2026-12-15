# `cypress/support/fragments/orders/basicOrderLine.js`

Default order line (POL) data factory.
Functions:
- `getDefaultOrderLine({poLineNumber, orderLineId, purchaseOrderId, ...})` returns a default POL payload object
- `defaultOrderLine` exported constant with a minimal POL object

Named exports (besides the default export):
- `RECEIVING_WORKFLOWS` object with keys: `SYNCHRONIZED`, `INDEPENDENT`
- `CHECKIN_ITEMS_VALUE` object with keys: `RECEIVING_WORKFLOWS.SYNCHRONIZED`, `RECEIVING_WORKFLOWS.INDEPENDENT`
