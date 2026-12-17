# `cypress/support/fragments/agreements/searchAndFilterAgreementLines.js`

Encapsulates search and filter actions on the Agreement Lines list.

Functions:
- `search(name)` search for a line by name
- `verifyFilterOptions()` assert available filter options
- `clearAllFilters()` reset all filters
- `openSelectAgreementLookup()` open the agreement picker
- `filterByAgreement(agreement)` filter by parent agreement
- `filterByMultiSelectOptions(filterLabel, options)` apply multiselect filter
- `filterByTags(tags)` filter by tags
