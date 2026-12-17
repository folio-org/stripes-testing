# `cypress/support/fragments/settings/tenant/general/readingRoom.js`

Fragment for Settings > Tenant > General > Reading room: loadReadingRoomRecord, createReadingRoomViaApi, deleteReadingRoomViaApi, create, edit...

Functions:
- `loadReadingRoomRecord()`
- `createReadingRoomViaApi(servicePointId, servicePointName, readingRoomId, publicState = true, roomName = readingRoomName)`
- `deleteReadingRoomViaApi(readingRoomId)`
- `create(readingRoom)`
- `edit(name)`
- `delete(name)`
- `verifyColumns()`
- `verifyActionsButtonAbsent()`
- `verifyNewButtonAbsent()`
- `verifyPublicCheckboxIsDisabled(roomName)`
- `verifyReadingRoomPaneExists()`
