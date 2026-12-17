# `cypress/support/fragments/settings/bulk-edit/profilePane/bulkEditProfilesPane.js`

Base profiles list pane.  
Functions (25+): `verifyPaneElements()`, `clickNewButton()`, `verifySuccessToast(actionType)`, `verifyProfileInTable(name, description, userObject, isLocked)`, `clickProfileRow(profileName)`, `verifyProfileNotInTable(profileName)`, `verifyProfileExistsInTable(profileName)`, `deleteBulkEditProfileByNameViaApi(name)`, `verifyProfilesSortedByName(sortOrder)`, `searchProfile(profileName)`, `verifyNumberOfFoundProfiles(expectedCount)`, `clearSearch()`
- `changeSortOrderByName()` click the Name column header to change sort and wait 1 s
- `changeSortOrderByUpdatedBy()` click the Updated by column header to change sort and wait 1 s
- `changeSortOrderByUpdatedDate()` click the Updated date column header to change sort and wait 1 s
- `verifyClearSearchIconPresent()` focus the search field and assert the clear icon exists
- `verifyColumnHasIcon(columnName)` assert the column header has a sort icon
- `verifyColumnNotClickable(columnName)` assert the column header is not clickable
- `verifyHeaderUnderlined(columnName)` assert the column header is underlined
- `verifyNoProfilesAvailable()` assert the "No profiles available." message in the profiles list
- `verifyProfileCountMatchesDisplayedProfiles(type)` assert the profile count for the entity type (holdings, etc.) matches the displayed profiles
- `verifyProfilesSortedByUpdatedBy(sortOrder = 'ascending')` assert the Updated by header sort and that the column values are sorted
- `verifyProfilesSortedByUpdatedDate(sortOrder = 'ascending')` assert the Updated date header sort and that the dates are sorted
- `verifySearchResultsHighlighted(searchTerm, columnName = 'Name')` assert the search term is highlighted in the column cells
- `verifyTableColumnsNames(expectedColumnsOrder = ['Name', 'Description', 'Updated', 'Updated by', 'Status'])` assert the column header order equals the expected list

Named exports (besides the default export):
- `COLUMN_NAMES` object with keys: `NAME`, `DESCRIPTION`, `UPDATED`, `UPDATED_BY`, `STATUS`
