# `cypress/support/fragments/settings/users/usersOwners.js`

Fragment for Settings > Users > Users owners: trySave, waitLoading, getDefaultNewOwner, startNewLineAdding, getUsedServicePoints, saveOwner...

Functions:
- `trySave()`
- `waitLoading()`
- `getDefaultNewOwner({ id = uuid(), name = 'owner', desc } = {})`
- `startNewLineAdding()`
- `getUsedServicePoints()`
- `saveOwner(name)`
- `clickSaveBtn()`
- `editOwner(owner, { name, description })`
- `startEditOwner(owner, { name, description })`
- `deleteOwner(owner)`
- `checkUsedServicePoints(usedServicePoints)`
- `unselectExistingServicePoint(usedServicePoint)`
- `checkFreeServicePointPresence(freeServicePoint)`
- `multiCheckFreeServicePointPresence(servicePoints)`
- `cancelAdding(rowIndex = 2)`
- `createViaApi(owner)`
- `getOwnerViaApi(searchParams)`
- `deleteViaApi(ownerId)`
- `checkValidatorError({ placeholder = 'owner', error })`
- `addServicePointsViaApi(owner, servicePoints)`
- `verifyMultiSelectAppearance()`
- `selectServicePoint(servicePointName)`
- `selectMultipleServicePoints(servicePointName)`
- `removeServicePoint()`
- `verifySuccessfulCallout(type)`
- `verifyRemovedServicePoint(owner, servicePointName)`
