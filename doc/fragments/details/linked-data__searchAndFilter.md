# `cypress/support/fragments/linked-data/searchAndFilter.js`

Search-and-filter pane for the Linked Data (Mareld) app: tab switching, source selection, search execution and result/preview verification.
Functions:
- `waitLoading()`
- `switchToHubsTab()`
- `switchToWorkInstancesTab()`
- `selectSourceLocalOption()`
- `selectSourceLoCOption()`
- `verifyActiveButtons(isActive)`
- `verifyLoCSourceOptionIsSelected()`
- `searchResourceByTitle(title)`
- `searchResourceByIsbn(isbn)`
- `searchResourceByContributor(contributor)`
- `verifySearchResult(data)`
- `verifySearchResultField(fieldValue)`
- `verifyNoResultsFound()`
- `checkSearchResultsByTitle(title)`
- `openSearchResultPreviewByTitle(title)`
- `checkPreviewContains(field, value)`
- `verifyPreviewCloseButton()`
- `verifyPreviewEditButton()`
- `clickClosePreviewButton()`
- `waitPreviewLoading()`
- `checkTitleNoOverlap()`
- `selectAdvancedSearch()`
- `fillHubsSearchInput(searchQuery)`
- `clickResetButton()`
- `verifyCollapseExpandButton()`
- `clickCollapseExpandButton()`
- `verifyInstanceListCollapsed()`
- `verifyInstanceListSize(index, count)`
- `verifyNoInstances(index)`
