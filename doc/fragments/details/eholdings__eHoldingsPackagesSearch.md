# `cypress/support/fragments/eholdings/eHoldingsPackagesSearch.js`

Encapsulates the eHoldings packages search filter pane (content type, selection status, package access, tags, access status types).

Exported functions:
- `byContentType(type)`
- `verifyContentTypeOptions(options)`
- `selectContentType(type)`
- `verifyContentTypeSelected(type)`
- `toggleContentTypeAccordion()`
- `verifyContentTypeAccordionOpen(isOpen=true)`
- `resetContentTypeFilter()`
- `bySelectionStatus(selectionStatus)`
- `verifySelectionStatusOptions(options)`
- `resetSelectionStatusFilter()`
- `verifySelectionStatusSelected(status)`
- `toggleSelectionStatusAccordion()`
- `verifySelectionStatusAccordionOpen(isOpen=true)`
- `byPackageAccess(access)`
- `verifyPackageAccessOptions(options)`
- `resetPackageAccessFilter()`
- `verifyPackageAccessSelected(access)`
- `togglePackageAccessAccordion()`
- `verifyPackageAccessAccordionOpen(isOpen=true)`
- `byName(name='*')`
- `byTag(specialTag)`
- `verifyTagAbsent(specialTag, openAccordion)`
- `resetTagFilter()`
- `openAccessStatusTypesDropdown()`
- `checkAccessStatusTypeOptionAvailable(accessStatusType, isShown=true)`
- `checkResultsListShown(isShown=true)`
- `selectAccessStatusType(accessStatusType)`
- `verifyResultsCount(expectedCount)`
- `verifyTagPresentInFilter(tagValue, openDropdown=true)`
