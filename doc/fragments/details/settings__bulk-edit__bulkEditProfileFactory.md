# `cypress/support/fragments/settings/bulk-edit/bulkEditProfileFactory.js`

Fragment for Settings > Bulk edit > Bulk edit profile factory: findAndReplace, findAndRemove, replaceWith, clearField, removeAll, removeSome...

Functions:
- `findAndReplace(initial, updated)`
- `findAndRemove(initial)`
- `replaceWith(value)`
- `clearField()`
- `removeAll(parameters = null)`
- `removeSome(value)`
- `addToExisting(value, parameters = null)`
- `markAsStaffOnly(staffOnly = true)`
- `removeMarkAsStaffOnly()`
- `setToFalse()`
- `changeType(value)`
- `find(value)`
- `append(subfield, value)`
- `removeAll()`
- `addToExisting(value)`
- `removeSubfield()`
- `removeField()`
- `createElectronicAccessMaterialSpecifiedRule(action)`
- `createElectronicAccessUriRule(action)`
- `createElectronicAccessUrlRelationshipRule(action)`
- `createHoldingsNoteRule(action, noteTypeId = null, staffOnly = false)`
- `createPermanentLocationRule(action, locationId = null)`
- `createElectronicAccessLinkTextRule(action, linkText = null)`
- `createMarkAsStaffOnlyRule(noteTypeId = null)`
- `createRemoveMarkAsStaffOnlyRule(noteTypeId = null)`
- `createInstanceNoteRule(action, noteTypeId = null)`
- `createStatisticalCodeRule(action, codeId = null)`
- `createStaffSuppressRule(setToTrue = true)`
- `createSetRecordsForDeletionRule(setToTrue = true)`
- `createItemStatusRule(action, statusId = null)`
- `createItemNoteRule(action, noteTypeId = null, staffOnly = false)`
- `createPermanentLoanTypeRule(action, loanTypeId = null)`
- `createTemporaryLoanTypeRule(action, loanTypeId = null)`
- `createElectronicAccessRule(action, uri = null)`
- `createCheckInNoteRule(action, noteTypeId = null, staffOnly = false)`
- `createCheckOutNoteRule(action, staffOnly = false)`
- `createStatusRule(action, statusName = null)`
- `createMaterialTypeRule(action, materialTypeName = null)`
- `createEmailAddressRule(action, value = null)`
- `createPatronGroupRule(action, value = null)`
- `createExpirationDateRule(action, value = null)`
- `createMarcFieldRule(tag, ind1, ind2, subfield, actions)`
- `createMarcAction(name, data = [])`
- `createMarcData(key, value)`

Named exports (besides the default export):
- `BULK_EDIT_ACTION_TYPES`
- `ActionCreators`
- `MarcActionCreators`
- `createBulkEditProfileBody(config)`
- `createAdminNoteRule(action)`
- `createTemporaryLocationRule(action, locationId = null)`
- `createSuppressFromDiscoveryRule(setToFalse = true, applyToItems = null, applyToHoldings = null)`
- `HoldingsRules`
- `InstancesRules`
- `ItemsRules`
- `UsersRules`
- `MarcRules`
