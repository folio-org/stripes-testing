# `cypress/support/fragments/invoices/voucherView.js`

Fragment for Invoices > Voucher view: waitLoading, checkVoucherDetails, checkVoucherLineColumnItem, checkVoucherLinesTableContent...

Functions:
- `waitLoading()`
- `checkVoucherDetails({ voucherInformation = [], voucherLines, externalAccountNumber, total, } = {})`
- `checkVoucherLineColumnItem(rowIndex, columnName, value)`
- `checkVoucherLinesTableContent(records = [])`
- `closeVoucher()`
