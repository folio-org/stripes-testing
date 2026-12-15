# `cypress/support/fragments/orders/routingLists/newRoutingList.js`

Encapsulates the Routing List creation form for POLs.
Functions:
- `getDefaultRoutingList()` returns a default routing list payload
- `createFullRoutingListViaApi(routingList)` POST creates a routing list with users via Okapi
- `fillInRoutingListInfoAndSave(name)` fills the name and saves
- `fillInRoutingListAndCancel(name)` fills the name and cancels
- `fillInRoutingListInfoWithNotesAndSave(name, notes)` fills name and notes, saves
- `addUserToRoutingList()` clicks Add user and opens the user lookup
- `unAssignAllUsers()` removes all assigned users
- `deleteUserFromRoutingList(user)` removes a specific user
- `assignUser(userName)` searches and assigns a user
- `checkUserIsAdded(user)` asserts a user is in the routing list
- `checkUserIsAbsent(user)` asserts a user is not in the routing list
- `fillInRoutingListInfo(name)` fills only the name field
- `saveRoutingList()` clicks Save & close
