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
- `getProviderPackagesTotalViaApi(providerId, { selected, contentType })` — `meta.totalResults` of the provider packages list for the given Selection status / Content type filters
- `verifyPackagesRecordsFound(totalResults)` — "Records found" of the Packages accordion (10001 → "Over 10,000")
- `selectSelectionStatusInPackages(option)` — Actions dropdown open: choose a Selection status option
- `selectContentTypeInPackages(contentType)` — Actions dropdown open: choose a Content type option
- `clearPackagesFilter(filterLabel)` — Actions dropdown open: click the clear ("x") icon next to the filter label
- `verifyPackagesFilterFocused(filterLabel)` — Actions dropdown open: focus is on the control of that filter
- `verifyPackagesFilterBadge(count)` — applied-filter badge next to "Actions" (`null` = absent)
- `closeActionsMenuInPackagesSection()`
- `verifyAllPackagesHaveStatus(status)` — no row with the other Selection status in the Status column
- `verifyAllPackagesHaveContentType(contentType, { requireRows })` — no row with another value in the Content type column; `requireRows: false` also accepts an empty list
- `verifyPackageShownInList(packageName, isShown)`
- `openPackageFromList(packageName)` — click the package name link in its row of the "Packages" accordion list (the list has no row click handler)
- `verifyPackageStatusInList(packageName, { status, isHidden })` — "Status" cell of the package row: status text (default "Selected"), hidden (eye) indicator shown/absent, no "Hidden" label
- `verifyHiddenIndicatorTooltipInPackagesList({ packageName, pf, ftf, marc })` — hover the hidden indicator in the "Status" cell, verify the "Package is set to hide/exclude in …" tooltip
- `verifyPackagesFilterBadgeTooltip(count)` — hover the applied-filter badge, verify tooltip "1 applied filter" / "<N> applied filters"
- `verifyAllPackagesContainSearchTerm(term)` — every package row in the list contains the term (case-insensitive)
