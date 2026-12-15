# `cypress/support/fragments/orders/ordersExport.js`

Builds a full reference-data + orders + invoices dataset for orders-export tests via API, using a caller-supplied flow-manager object to track created entities and their cleanup.
Functions:
- `createOrdersExportDataViaApi(flowManager, {referencesCount, linesLimit, payInvoices})` (named export, also re-exported as the default object's only member) runs a fixed pipeline of steps against `flowManager.step(...)` — admin user details, tenant addresses, acquisition units, expense classes, fiscal year/ledger/funds/budgets, service point, locations, material types, acquisition methods, organization types, organization, PO-lines-limit setting, contributor types, identifier types, orders, order lines, opening orders, paying invoices, and finally creating+logging in as an authorized user — registering a cleanup callback on `flowManager` for each created entity
