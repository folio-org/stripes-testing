# `cypress/support/fragments/users/userDefaultObjects/loans.js`

User loans list (simple) check loan statuses and initiate declare-lost flow.
Functions: `getApi(userId)`, `checkStatus(row, status)`, `checkStatusCheckedOut(row)`, `checkStatusDeclaredLost(row)`, `startDeclareLost(row)`, `cancelDeclareLost()`, `checkDeclareLostModalAbsent()`, `finishDeclareLost(additionalInformation)`, `getLoanDetails(title)`
