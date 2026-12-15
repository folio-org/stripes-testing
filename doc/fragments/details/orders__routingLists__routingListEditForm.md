# `cypress/support/fragments/orders/routingLists/routingListEditForm.js`

Encapsulates the Routing List edit form.
Functions:
- `fillInRoutingListInfoAndSave(name)` fills name and saves
- `fillInRoutingListInfoWithNotesAndSave(name, notes)` fills name and notes, saves
- `verifyNameFieldWithError(message)` asserts a validation error on the name field
- `addUserToRoutingList()` clicks Add user
- `unAssignAllUsers()` removes all users
- `deleteUserFromRoutingList(user)` removes a specific user
- `assignUser(userName)` assigns a user by name
- `checkUserIsAdded(user)` asserts user presence
- `checkUserIsAbsent(user)` asserts user absence
- `fillInRoutingListInfo(name)` fills the name field
- `save()` saves the routing list
- `unAssignUserFromRoutingList(userID)` unassigns a user by ID
