# `cypress/support/fragments/eholdings/eHoldingsResourceEdit.js`

Encapsulates the eHoldings resource edit form including custom coverage, embargo, proxy, custom URL, labels, and access status type.

Exported functions:
- `waitLoading()`
- `addNewRange()`
- `setCustomCoverageDates(range, rangeNumber)`
- `saveAndClose()`
- `swicthToCustomCoverageDates()`
- `removeExistingCustomeCoverageDates()`
- `fillCustomLabelValue(labelName, value)`
- `chooseCoverageStatement()`
- `fillCoverageStatement(statement)`
- `fillCustomEmbargo(value, unit)`
- `addCustomEmbargo()`
- `removeCustomEmbargo()`
- `verifyCustomEmbargoRemovalMessage()`
- `verifySaveButtonEnabled()`
- `changeProxy(newProxyValue)`
- `verifyProxiedURLNotDisplayed()`
- `fillInCustomUrl(customUrl)`
- `verifyCustomUrlFilled(customUrl)`
- `removeCustomEmbargoViaAPI(resourceId)`
- `addCustomEmbargoViaAPI(resourceId, { embargoValue, embargoUnit })`
- `updateResourceAttributesViaApi(resourceId, updatedAttributes)`
- `selectAccessStatusType(accessStatusTypeName)`
- `removeAccessStatusType()`
