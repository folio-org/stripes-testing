# `cypress/support/fragments/eholdings/eHoldingsProviders.js`

Encapsulates the eHoldings providers search results list and the provider detail view interactions (packages sub-list, tags, accordions).

Exported functions:
- `waitLoading()`
- `viewProvider(rowNumber)`
- `clickActionsButtonInPackagesSection()`
- `searchPackageByName(packageName)`
- `verifyPackagesSearchQuery(query)`
- `bySelectionStatus(selectionStatus)`
- `viewPackage(rowNumber)`
- `bySelectionStatusOpen(selectionStatus)`
- `verifyOnlySelectedPackagesInResults()`
- `verifyProviderHeaderTitle(title)`
- `verifyPackagesAccordionExpanded(open)`
- `verifyPackagesAvailable(rowNumber)`
- `packageAccordionClick()`
- `verifyAllAccordionsExpandAndCollapseClick(name, open)`
- `addTag(newTag)`
- `removeTag(tag)`
- `verifyPackageWithTag(packageName, tagName)`
- `verifyExistingTags(...expectedTags)`
- `removeExistingTags()`
- `getProvidersViaApi(searchParams)`
- `toggleShowColumnsOption(columnName, { isChecked })`
- `verifyPackagesSearchControls({ searchField, searchMode })` — field select, search mode select and search-within input of the Packages accordion, with their default values and left-to-right order
- `verifyPackagesSearchModeOptions(options, selectedOption)` — exact list of search mode options and the selected one
- `verifyStandaloneFiltersShownDisabled()` — Actions dropdown open: "Search by tags only" / "Search by access status types only" unchecked, their multi-selects disabled
- `verifyPackagesFiltersOrder(filterLabels)` — Actions dropdown open: filter group labels in display order
- `verifyRadioButtonOptions(options, selectedOption)` — Actions dropdown open: radio buttons exist, only `selectedOption` checked
- `verifySelectionStatusFilter(groupedOptions, selectedOption)` — Actions dropdown open: Selection status dropdown value, "Filter options list" box and grouped options
- `verifyContentTypeFilterSelected(option)` — Actions dropdown open: Content type select value
- `verifyShowColumnsOptions({ checked, unchecked })` — Actions dropdown open: "Show columns" checkbox states
