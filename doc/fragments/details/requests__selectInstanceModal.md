# `cypress/support/fragments/requests/selectInstanceModal.js`

Encapsulates the Select Instance modal in the Requests app (for TLR instance lookup), including its search field and filter accordions.
Functions:
- `waitLoading()` waits for the Select instance modal
- `searchByTitle(title)` searches by title and verifies exactly one result
- `selectTheFirstInstance()` selects the first instance in results
- `fillInSearchField(title)` fills the search input
- `clickSearchButton()` triggers the search
- `filterByEffectiveLocation(option)` filters results by effective location
- `filterByLanguage(option)` filters results by language
- `filterByResourceType(option)` filters results by resource type
- `filterByFormat(option)` filters results by format
- `filterByModeOfIssuance(option)` filters results by mode of issuance
- `filterByNatureOfContent(option)` filters results by nature of content
- `filterByStaffSuppress(option)` filters results by staff suppress flag
- `filterBySuppressFromDiscovery(option)` filters results by suppress from discovery flag
- `filterByDateCreated(startDate, endDate)` filters results by date created range
- `filterByDateUpdated(startDate, endDate)` filters results by date updated range
- `filterBySource(source, title)` filters results by record source
- `filterByTags(option)` filters results by tag
- `verifyListResults(title)` asserts a title appears in the results list
- `verifyListResultsNotContains(title)` asserts a title does not appear in the results list
- `clickResetAllButton()` resets all applied filters
- `verifyAccordionExistence(accordionName)` asserts a filter accordion exists
- `clickAccordionByName(accordionName)` expands/collapses a filter accordion by name
- `verifyCheckboxInAccordion(accordionName, checkboxValue, isChecked)` asserts a checkbox state within an accordion
- `checkEmptySearchResults(headingReference)` asserts the empty-results message is shown
- `selectOptionInExpandedFilter(accordionName, optionName, selected)` selects/deselects an option in an expanded filter accordion
- `verifyResultRowContentSharedIcon(heading, isShared)` asserts the "shared" icon state on a result row
- `clearSourceFilter()` clears the source filter
- `clearDefaultFilter(accordionName)` clears a default-applied filter on an accordion
