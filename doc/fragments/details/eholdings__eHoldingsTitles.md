# `cypress/support/fragments/eholdings/eHoldingsTitles.js`

Encapsulates the eHoldings titles search results list along with API helpers for title creation, retrieval, and deletion.

Exported functions:
- `waitLoading()`
- `verifyListOfExistingPackagesIsDisplayed()`
- `getFilteredTitlesList()`
- `openTitlePackagesView({ titleId, titleName })`
- `openTitle(rowNumber)`
- `create(packageName, titleName)`
- `createWhenNotEnglishSession(packageName, titleName)`
- `getSelectedNotCustomTitleViaApi(subject)`
- `getEHoldingsTitlesViaApi(searchParams)`
- `getTitleByIdViaApi(titleId, { searchParams })`
- `deleteTitleByIdViaApi(titleId, { failOnStatusCode })`
- `createEHoldingTitleVIaApi({ packageId, titleName })`
- `getEHoldingsTitlesByTitleNameViaApi({ titleName, include })`
- `verifyTitleFound(titleName)`
