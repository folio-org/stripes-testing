# `cypress/support/fragments/eholdings/eHoldingsResourceView.js`

Encapsulates the eHoldings resource (title-in-package) detail read-only view including holding status, coverage, proxy, agreements, tags, and CSV export verification.

Exported functions:
- `waitLoading()`
- `verifyPackageContentType(contentType)`
- `checkNames(packageName, titleName)`
- `addToHoldings()`
- `goToEdit()`
- `checkCustomPeriods(expectedPeriods)`
- `checkHoldingStatus(holdingStatus)`
- `removeTitleFromHolding()`
- `verifyCustomLabelValue(labelName, value)`
- `getResourceDetails()`
- `openExportModal({ exportDisabled })`
- `verifyPackagesResourceExportedFileName(actualName)`
- `createNewAgreement()`
- `openSelectAgreementModal()`
- `checkAgreementsTableContent({ records })`
- `assertAgreementLinesList(rows)`
- `closeHoldingsResourceView()`
- `verifyNoCustomCoverageDates()`
- `verifyCoverageStatement(statement)`
- `verifyCustomEmbargoExists()`
- `verifyCustomEmbargoValue(value, unit)`
- `expandResourceSettingsAccordion()`
- `verifyCustomEmbargoAbsent()`
- `verifyResourceSettingsAccordion()`
- `verifyProxy(proxyName)`
- `verifyProxiedURL()`
- `verifyProxiedURLNotDisplayed()`
- `verifyProxiedURLLink()`
- `verifyCustomUrl(customUrl)`
- `verifyResourceInformationAccordionExists()`
- `verifyResourceInformationFieldsInOrder(fields)`
- `verifyAlternateTitlesSeparatedBySemicolon()`
- `verifyCoverageInExportedCSV(fileName, { managedCoverage, customCoverage, verifyDateFormat, verifyEmbargoFormat })`
- `verifyAccessStatusType(accessStatusTypeName)`
- `verifyNoAccessStatusType()`
- `addTag(newTag)`
- `verifyExistingTags(...expectedTags)`
