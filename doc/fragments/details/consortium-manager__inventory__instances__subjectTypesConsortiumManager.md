# `cypress/support/fragments/consortium-manager/inventory/instances/subjectTypesConsortiumManager.js`

Fragment for Consortium manager > Inventory > Instances > Subject types consortium manager: choose...

Functions:
- `choose()`
- `createSharedWithAllMembersSubjectTypeWithValidationNameField(name, nameValidationState)`
- `validateNameFieldWithError(message)`
- `createSubjectTypeSharedWithAllMembers(name)`
- `createLocalSubjectTypeSavedForMemberLibraries(name, isUniqueSubjectTypeName = true)`
- `createSharedWithAllMembersSubjectTypeAndCancel(subjectTypeName, isUniqueSubjectTypeName = true)`
- `confirmSaveForMemberLibraries(subjectTypeName, firstTenant, secondTenant, thirdTenant)`
- `confirmShareWithAllMembers(subjectTypeName, subjectTypeState = 'created')`
- `editSubjectTypeByTenantName(name, newName, userName, tenantName)`
- `editSharedToAllRecord(name, newName, userName, source)`
- `clearAndVerifyErrorMessageAndEditName(name, newName)`
- `clearSubjectTypeName()`
- `cancel()`
- `deleteSubjectTypeByUserAndTenantNames(name, userName, tenantName)`
- `deleteBySubjectTypeName(name)`
- `clickDeleteByName(name)`
- `clickEditByName(name, shouldReload = true)`
- `createSharedSubjectTypeViaApi(typeId, subjectTypeName, consortiaId)`
- `deleteSharedSubjectTypeViaApi(consortiaId, id, subjectTypeName)`
- `verifyNewSubjectTypeRowIsInEditMode(subjectTypeName, isCheckboxChecked = true, isCheckboxDisabled = false)`
- `verifyNewRecordRowBeforeFilling(isCheckboxDisabled = false)`
- `verifyEditRowInList(name, userLastName, rowIndex, source = 'local')`
- `verifyThreeLocalSubjectTypesExist(subjectTypeName, userName)`
- `verifySharedToAllMembersSubjectTypeExists(subjectTypeName, source, userName, memberLibraries, options = {})`
- `verifyEditedLocalSubjectTypeExists(name)`
- `verifyLocalSubjectTypeNotEdited(name, recordNumber)`
- `verifyLocalSubjectTypeExists(subjectTypeName, tenantName, source = 'local', options = {})`
- `verifyNewAndSelectMembersButtonsState(newButtonDisabled = false, selectMembersButtonDisabled = false)`
- `verifySubjectTypesListIsEmpty()`

Named exports (besides the default export):
- `reasonsActions`
