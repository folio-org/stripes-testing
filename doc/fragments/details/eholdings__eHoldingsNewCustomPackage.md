# `cypress/support/fragments/eholdings/eHoldingsNewCustomPackage.js`

Encapsulates the new custom package creation/edit form in eHoldings.

Exported functions:
- `waitLoading()`
- `fillInRequiredProperties(packageName)`
- `chooseContentType(contentTypeValue)`
- `chooseAccessStatusType(accessStatusTypeName)`
- `fillPackageDisplayName(value)`
- `verifyCustomAlternateNamesInfoPopover()`
- `verifyPackageDisplayNameInfoPopover()`
- `verifyNewCustomPackageFormFields()`
- `saveAndClose()`
- `checkPackageCreatedCallout(calloutMessage)`
- `verifyNameFieldValue(expectedValue)`
- `addDateRange()`
- `fillDateRange(startDate, endDate)`
- `deleteDateRange()`
- `verifyDateRangeFieldsExist()`
- `verifyDateRangeFieldsAbsent()`
- `verifyAddDateRangeButtonExists()`
- `verifySaveButtonEnabled()`
- `verifyDateRangeValues(startDate, endDate)`
- `verifyNoCoverageDatesMessage()`
- `checkPackageUpdatedCallout()`
- `clickAddAlternateNameButton()`
- `addAlternateName(alternateName, { index, clickAddButton })`
