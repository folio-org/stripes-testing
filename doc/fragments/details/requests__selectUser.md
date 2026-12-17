# `cypress/support/fragments/requests/selectUser.js`

Encapsulates the Select User modal used when assigning a requester in the Requests app.
Functions:
- `verifySelectUserModalExists()` asserts the modal is visible
- `verifySelectUserModalClosed()` asserts the modal is closed
- `searchUser(userName)` fills the user search field and clicks Search
- `verifyUserFoundInResults(userName)` asserts a user appears in results
- `verifyFoundUserContainsPartialName(partialName)` asserts partial name match in results
- `filterByPatronGroup(patronGroupName)` filters by patron group
- `clearAllFilters()` resets all filters in the modal
- `sortByColumn(columnName)` sorts the results by a column
- `checkAllValuesInColumnSorted(columnIndex)` verifies column values are sorted
- `selectUserFromList(userName)` clicks to select a user by name
