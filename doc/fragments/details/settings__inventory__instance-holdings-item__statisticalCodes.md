# `cypress/support/fragments/settings/inventory/instance-holdings-item/statisticalCodes.js`

Fragment for Settings > Inventory > Instance holdings item > Statistical codes: waitLoading, createViaApi, deleteViaApi...

Functions:
- `waitLoading()`
- `createViaApi(body = getDefaultStatisticalCode())`
- `deleteViaApi(id)`
- `verifyListOfStatisticalCodesIsIdenticalToListInInstance(statusesFromInstance)`
- `clickActionIconForStatisticalCode(code, name, action)`
- `confirmDeleteStatisticalCode()`
- `verifyDeleteErrorModal()`
- `dismissDeleteErrorModal()`
- `verifyStatisticalCodeShown(code, name, isShown = true)`
- `checkDeleteNotification(code)`
- `verifyConsortiumStatisticalCodeInTheList({ code, source = INVENTORY_RECORD_SOURCE.CONSORTIUM, actions = [], })`
- `verifyLocalStatisticalCodeInTheList({ code, name, type, source = INVENTORY_RECORD_SOURCE.LOCAL, lastUpdated = [], actions = [], })`
- `verifyStatisticalCodesAbsentInTheList({ code })`
