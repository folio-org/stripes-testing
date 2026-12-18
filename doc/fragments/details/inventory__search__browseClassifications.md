# `cypress/support/fragments/inventory/search/browseClassifications.js`

Encapsulates the Browse inventory pane for classification-number browse, including result verification, pagination, and API polling helpers.
Functions:
- verifyBrowseInventoryPane()
- verifyInventoryPane()
- verifyRowExists(rowIndex)
- verifyResultAndItsRow(rowIndex, value)
- verifyRowValueIsBold(rowNumber, value)
- verifyNumberOfTitlesInRow(rowIndex, itemCount)
- verifyValueInResultTableIsHighlighted(value)
- verifyRowsCount({ classificationNumber, title, contributors, numberOfTitles, expectedCount, isHighlighted } = {})
- checkNumberOfTitlesInRow(callNumber, numberOfTitles)
- verifySearchResultsTable(isShown)
- clickOnSearchResult(value)
- selectFoundValueByRow(rowIndex, value)
- selectFoundValueByValue(value)
- getClassificationNumbersViaApi(classificationBrowseId, classificationNumber)
- waitForClassificationNumberToAppear(classificationNumber, classificationBrowseId, isPresent)
- waitForClassificationNumberPairsToAppear(expectedPairs, classificationBrowseId = 'all')
- interceptClassificationNumbersApi()
- waitForBrowseResultsToLoad(alias)
- checkPaginationButtonsShown()
- clickNextPaginationButton()
- getNextPaginationButtonState()
- getPreviousPaginationButtonState()
- checkRowValues(classificationNumber, title, contributors, numberOfTitles, isHighlighted)
- `clickPreviousPaginationButton()` click Previous and wait 2 s
- `getClassificationId(classificationNumber, { rowIndex, typeId, classificationBrowseId = "all" })` get the classification id for the number via API
- `storeClassificationId(classificationNumber, options = {})` resolve the classification id and store it in ClassificationBrowseCapture
- `storeRowTitle(rowIndex)` store the Title cell text of the row
- `storeRowTitleByValue(value)` store the row title for the row with the given value
- `selectFoundValueByRowAndStoreId(rowIndex, value, options = {})` store classification id and row title, then select the found value by row
- `selectFoundValueByValueAndStoreId(value, { storeTitle = false, ...options })` store classification id (and optionally title), then select the found value
- `verifyClickedInstanceDisplayedInSearch(expectedTitles)` assert the clicked instance title is displayed in the search results
- `verifyNextButtonDisabled(isDisabled = true)` assert Next button disabled state
- `verifyPreviousButtonDisabled(isDisabled = true)` assert Previous button disabled state
- `verifyRedirectQueryUsesClickedClassificationId(querySearchOption = "Query search")` assert the redirected query uses the stored clicked classification id
