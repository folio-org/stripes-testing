# `cypress/support/fragments/invoices/vouchers.js`

Provides API-level helpers for reading and deleting vouchers and voucher lines via Okapi.
Functions:
- getVouchersViaApi(searchParams)
- getVoucherLinesViaApi(searchParams)
- deleteVoucherViaApi(voucherId, { failOnStatusCode = false } = {})
- deleteVoucherLineViaApi(voucherLineId, { failOnStatusCode = false } = {})
