# `cypress/support/fragments/eholdings/eHoldingsNewCustomTitle.js`

Encapsulates the new custom title creation form in eHoldings.

Exported functions:
- `waitLoading()`
- `createNewTitle()`
- `verifyNameFieldValue(expectedValue)`
- `fillInThePackageName(packageName)`
- `fillInTitleName(titleName)`
- `openPackageDropdown()`
- `verifyPackageDropdownExpanded()`
- `selectPackage(packageName)`
- `verifyPackageSelected(packageName)`
- `fillInRequiredProperties(packageName, titleName)`
- `fillInRequiredPropertiesWhenNotEnglishSession(packageName, titleName)`
- `saveAndClose()`
- `close()`
- `checkCreationOfNewCustomTitle()`
- `verifyDuplicateTitleNameCallout(message = duplicateTitleNameError)`
