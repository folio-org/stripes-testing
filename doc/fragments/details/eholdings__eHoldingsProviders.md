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
