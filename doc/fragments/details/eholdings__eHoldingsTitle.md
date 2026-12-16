# `cypress/support/fragments/eholdings/eHoldingsTitle.js`

Encapsulates the eHoldings title detail view including package filtering, resource navigation, and the "Add to custom package" modal.

Exported functions:
- `waitLoading(specialTitle)`
- `editTitle()`
- `filterPackages(selectionStatus, packageName)`
- `openFilterPackagesModal()`
- `waitPackagesLoading()`
- `openResource(packageNumber)`
- `openPackage({ packageName, titleName })`
- `checkPackagesSectionContent({ packages })`
- `checkPackagesSelectionStatus(expectedSelectionStatus)`
- `searchTitle(title)`
- `checkOnlySelectedPackagesInResults()`
- `checkTitleInformationField(fieldName, expectedValue)`
- `closeHoldingsTitleView()`
- `verifyPublisherIncludesValue(publisher)`
- `verifySubjectIncludesValue(subject)`
- `verifyContentTypeIncludesValue(contentType)`
- `getTitleIdFromUrl()`
- `changePackageStatusViaApi({ isSelected, packageName })`
- `verifyAddToCustomPackageButtonDisplayed()`
- `clickAddToCustomPackage()`
- `verifyAddTitleToCustomPackageModalView()`
- `openPackageDropdownInModal()`
- `verifyPackageDropdownExpanded()`
- `selectPackageInModal(packageName)`
- `verifyPackageSelectedInModal(packageName)`
- `fillInCustomUrl(customUrl)`
- `verifyCustomUrlFilled(customUrl)`
- `submitAddTitleToCustomPackageModal()`
- `verifyAddTitleToCustomPackageModalClosed()`
- `addTitleToCustomPackage(packageName, customUrl)`
- `removeTitleFromPackageViaApi(resourceId)`
- `changeResourceSelectionStatusViaApi({ resourceId, isSelected })`
