# `cypress/support/fragments/eholdings/eHoldingsTitlesSearch.js`

Encapsulates the eHoldings titles search pane with field-based search (subject, title, ISSN/ISBN, publisher) and filter accordions.

Exported functions:
- `waitLoading()`
- `bySubject(subjectValue)`
- `byTitle(titleValue)`
- `byPublicationType(type)`
- `bySelectionStatus(selectionStatus)`
- `openTitle(itemTitle)`
- `checkTitleInfo(publicationType, titleValue)`
- `getViaApi(query)`
- `checkRecordCounter(expectedCount)`
- `verifyPackagesAccordionShown(isShown)`
- `openPackagesDropdown()`
- `verifyValueInPackagesDropdownInput(packageName)`
- `fillInPackagesDropdownInput(packageName)`
- `searchByQueryAndWait(query)` — fills in the search box, clicks "Search", waits for `GET /eholdings/titles`; works for queries without results
- `verifyTitleAbsentInResults(titleName)`
- `verifyRecordCountGreaterThan(minCount)` — retries until the results header count is greater than minCount
- `verifyTitlesExistInResults(titleNames)` / `verifyTitlesAbsentInResults(titleNames)`
- `verifyAllResultTitlesMatch(pattern)` — every loaded title name in the results matches the RegExp
