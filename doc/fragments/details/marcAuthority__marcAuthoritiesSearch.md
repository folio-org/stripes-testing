# `cypress/support/fragments/marcAuthority/marcAuthoritiesSearch.js`

Search/filter pane for MARC Authorities including references filter, date filters, and search options.
Functions:
- `searchBy(parameter, value)`
- `selectExcludeReferencesFilter(checkbox)`
- `unselectExcludeReferencesFilter(checkbox)`
- `selectAuthorityByIndex(rowIndex)`
- `verifyFiltersState(selectedFilterValue, searchValue, toggle)`
- `collapseSearchPane()`
- `verifySearchPaneIsCollapsed(isResultsEmpty)`
- `expandSearchPane()`
- `verifySearchPaneExpanded(isResultsEmpty)`
- `clickShowFilters()`
- `fillSearchInput(value)`
- `clickSearchButton()`
- `focusOnSearchBox()`
- `verifyDefaultSearchPaneState()`
- `verifySelectedSearchOption(parameter)`
- `selectSearchOption(parameter)`
- `checkSearchQuery(value)`
- `filterByDateCreated(fromDate, toDate)`
- `verifyDateCreatedAccordionCollapsed()`
- `filterByDateUpdated(fromDate, toDate)`
- `verifyDateCreatedFilterIsCleared()`
- `verifyDateUpdatedFilterIsCleared()`
- `applyDateCreatedInPlugin()` click Apply in the Date created accordion of the plugin modal
- `applyDateUpdatedInPlugin()` click Apply in the Date updated accordion of the plugin modal
- `expandDateCreatedAccordionInPlugin()` expand the Date created accordion in the plugin modal if closed
- `expandDateUpdatedAccordionInPlugin()` expand the Date updated accordion in the plugin modal if closed
- `fillDateCreatedInPlugin(fromDate, toDate)` fill from/to dates in the Date created accordion of the plugin modal
- `fillDateUpdatedInPlugin(fromDate, toDate)` fill from/to dates in the Date updated accordion of the plugin modal
