# `cypress/support/fragments/settings/users/patronGroups.js`

Fragment for Settings > Users > Patron groups: waitLoading, create, clickEditButtonForGroup, clickTrashButtonForGroup, clickModalDeleteButton...

Functions:
- `waitLoading()`
- `create(patronGroup)`
- `clickEditButtonForGroup(name)`
- `clickTrashButtonForGroup(name)`
- `clickModalDeleteButton()`
- `clickModalCancelButton()`
- `clickModalOkayButton()`
- `createViaApi(patronGroup = defaultPatronGroup.group, description = 'Patron_group_description', expirationOffsetInDays = '10')`
- `deleteViaApi(patronGroupId)`
- `getGroupIdViaApi(searchParams)`
- `getGroupViaApi(searchParams)`
- `clearField(fieldName, patronGroup)`
- `verifyGroupInTheList({ name, description = '', actions = [] })`
- `verifyCreatedGroupInTheList({ name, description, expirationDateOffset, date, userName, actions = [], })`
- `verifyEditedGroupInTheList(patronGroup)`
- `verifyGroupAbsentInTheList({ name })`
- `verifyNewRowForGroupInTheList()`
- `verifyPatronGroupsPane()`
- `verifyWarningMessageForField(message, notFilled)`
- `verifyPatronGroupsSortingOrder()`
- `verifyActionsCells()`
- `verifyDeletePatronGroupModal()`
- `verifyCannotDeletePatronGroupModal()`

Named exports (besides the default export):
- `tableColumnHeaderNames`
- `reasonsActions`
