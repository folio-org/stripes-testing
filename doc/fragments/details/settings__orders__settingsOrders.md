# `cypress/support/fragments/settings/orders/settingsOrders.js`

Fragment for Settings > Orders > Settings orders: waitLoadingOrderSettings, waitLoadingEditPONumber, waitLoadingOpeningPurchaseOrders...

Functions:
- `waitLoadingOrderSettings()`
- `waitLoadingEditPONumber()`
- `waitLoadingOpeningPurchaseOrders()`
- `expectDisabledCheckboxIsOpenOrderEnabled()`
- `waitLoadingPurchaseOrderLinesLimit()`
- `waitLoadingInstanceStatus()`
- `waitLoadingInstanceType()`
- `waitLoadingLoanType()`
- `userCanEditPONumber()`
- `uncheckUsercanEditPONumberIfChecked()`
- `checkUsercaneditPONumberIfNeeded()`
- `userCanNotEditPONumber()`
- `setPurchaseOrderLinesLimit(polNumbers)`
- `verifyPurchaseOrderLinesLimitValue(value)`
- `verifyPurchaseOrderLinesLimit()`
- `fillRequiredFields(info)`
- `createPreffix(preffixInfo)`
- `createPrefixViaApi(prefixName)`
- `createSuffix(suffixInfo)`
- `createSuffixViaApi(suffixName)`
- `deletePrefix(preffixInfo)`
- `deletePrefixViaApi(prefixId)`
- `deleteSuffix(suffixInfo)`
- `deleteSuffixViaApi(suffixId)`
- `generateUserCanEditPONumberConfig(canUserEditOrderNumber = false)`
- `getUserCanEditPONumberViaApi()`
- `setUserCanEditPONumberViaApi(canUserEditOrderNumber)`
- `selectInstanceStatus(status)`
- `selectInstanceType(type)`
- `selectLoanType(type)`
- `selectContentInGeneralOrders(content)`
- `selectApprovalRequired()`
- `switchDisableInstanceMatching()`
- `checkSaveButtonIsDisabled()`
- `verifyCheckboxIsSelected(checkbox, isChecked = false)`
- `uncheckDisableInstanceMatchingIfChecked()`
- `verifyInstanceMatchingDescription()`
- `verifyOptionsAbsentInSettingsOrders(options)`
