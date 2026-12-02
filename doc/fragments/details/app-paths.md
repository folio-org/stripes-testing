# `cypress/support/fragments/app-paths.js`

URL path builder functions for deep-linking to specific user-related pages (loans, fee/fines, etc.).

Functions:
- `getLoansPath(userId)` returns loans path for a user
- `getOpenLoansPath(userId)` returns open loans path
- `getClosedLoansPath(userId)` returns closed loans path
- `getLoanDetailsPath(userId, loanId)` returns loan details path
- `getChargePath(userId)` returns charge creation path
- `getUserPreviewPath(userId)` returns user preview/detail path
- `getUserPreviewPathWithQuery(userId)` returns user preview path with query params
- `getFeeFineDetailsPath(userId, accountId)` returns fee/fine details path
- `getOpenFeeFinePath(userId)` returns open fee/fines path
