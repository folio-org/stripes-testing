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
- `chooseSelectionStatusOptionAndWait(option)` choose the option (accordion already open) and wait for the filtered packages request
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
- `selectSearchMode(mode)`
- `searchByQueryAndWait(query)` search and wait for the packages request
- `getResultsCount()` number from the "N search results" header
- `fillSearchBox(query)` fill in the search box without running the search
- `verifySearchBox({ value='', isClearIconShown=false })`
- `clickClearIcon()` clear icon of the search box
- `verifySearchButtonDisabled(isDisabled=true)`
- `verifyInitialEmptyState()` results pane before any search ("Enter a query to show search results.")
- `clickSearchAndWait()` click "Search" and wait for the packages request
- `searchByQueryWithEnterKey(query)` replace the search box text, press Enter and wait for the packages request
- `verifyResetAllButtonDisabled(isDisabled=true)`
- `clickResetAll()` click "Reset all" in the search & filter pane
- `byTag(specialTag)`
- `verifyTagAbsent(specialTag, openAccordion)`
- `resetTagFilter()`
- `openAccessStatusTypesDropdown()`
- `checkAccessStatusTypeOptionAvailable(accessStatusType, isShown=true)`
- `checkResultsListShown(isShown=true)`
- `selectAccessStatusType(accessStatusType)`
- `verifyResultsCount(expectedCount)`
- `verifyTagPresentInFilter(tagValue, openDropdown=true)`
