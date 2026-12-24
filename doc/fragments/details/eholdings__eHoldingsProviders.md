# `cypress/support/fragments/eholdings/eHoldingsProviders.js`

Encapsulates the eHoldings providers search results list and the provider detail view interactions (packages sub-list, tags, accordions).

Exported functions:
- `waitLoading()`
- `viewProvider(rowNumber)`
- `viewProviderByName(providerName)` open the provider with exactly this name from the results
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
- `getProviderPackagesTotalViaApi(providerId, { selected, contentType })` — `meta.totalResults` of the provider packages list for the given Selection status / Content type filters
- `verifyPackagesRecordsFound(totalResults)` — "Records found" of the Packages accordion (10001 → "Over 10,000")
- `selectSelectionStatusInPackages(option)` — Actions dropdown open: choose a Selection status option
- `selectContentTypeInPackages(contentType)` — Actions dropdown open: choose a Content type option
- `clearPackagesFilter(filterLabel)` — Actions dropdown open: click the clear ("x") icon next to the filter label
- `verifyPackagesFilterFocused(filterLabel)` — Actions dropdown open: focus is on the control of that filter
- `verifyPackagesFilterBadge(count)` — applied-filter badge next to "Actions" (`null` = absent)
- `closeActionsMenuInPackagesSection()`
- `verifyAllPackagesHaveStatus(status)` — no row with the other Selection status in the Status column
- `verifyAllPackagesHaveContentType(contentType)` — no row with another value in the Content type column
- `selectPackagesSearchField(searchField)`
- `selectPackagesSearchMode(searchMode)`
- `verifyPackagesListEmpty()`
- `verifyPackageShownInList(packageName, isShown)`
