# `cypress/support/fragments/consortium-manager/inventory/instances/subjectSourcesConsortiumManager.js`

Fragment for Consortium manager > Inventory > Instances > Subject sources consortium manager: choose...

Functions:
- `choose()`
- `createSharedWithAllMembersSubjectSourceWithValidationNameField(name, nameValidationState)`
- `clearAndVerifyErrorMessageAndEditName(name, newName)`
- `clearSubjectSourceName()`
- `createSharedWithAllMembersSubjectSourceAndCancel(name)`
- `createLocalSubjectSourceSavedForMemberLibraries(name, isUniqueName = true)`
- `clickKeepEditingAndVerifyEditMode(name, source, userName, isCheckboxChecked = false, isCheckboxDisabled = true)`
- `createSharedWithAllMembersSubjectSource(subjectSourceName)`
- `confirmShareWithAllMembers(subjectSourceName, state = 'created')`
- `confirmSaveForMemberLibraries(subjectSourceName, firstTenant, secondTenant, thirdTenant)`
- `createSharedSubjectSourceViaApi(typeId, name, consortiaId)`
- `getSubjectSourceIdViaApi(name, consortiaId)`
- `deleteViaApi(publicationId, name, consortiaId)`
- `deleteSubjectSourceByName(name)`
- `cancelDelitionOfSubjectSource(name)`
- `confirmDeletionOfSubjectSource(name)`
- `deleteSubjectSourceByUserAndTenantNames(name, userName, tenantName)`
- `editSubjectSource(name, newName, source, userName)`
- `editSubjectSourceByTenantName(name, newName, source, userName, tenantName)`
- `validateNameFieldWithError(message)`
- `verifyLocalSubjectSourceNotEdited(name)`
- `verifyColumnAndClickEdit(rowIndexes, searchValue, columnIdx)`
- `verifyEditedSubjectSourceRow(name, source, userName, rowIndex)`
- `verifyNewRecordRowBeforeFilling(isShareCheckboxDisabled = false)`
- `verifyNewSubjectSourceRowIsInEditMode(name, source, userName, isCheckboxChecked, isCheckboxDisabled)`
- `verifySharedSubjectSourceExists({ name, user, actions = [] })`
- `verifySubjectSourcesListIsEmpty()`
- `verifyThreeLocalSubjectSourcesExist(subjectSourceName, userName)`
- `verifyLocalSubjectSourceExists(subjectSourceName, tenantName, source = 'local', options = {})`
- `verifyNewAndSelectMembersButtonsState(newButtonDisabled = false, selectMembersButtonDisabled = false)`
- `verifySubjectSourceWithUserAndTenantNamesExist(sourceName, userName, tenantName)`
- `verifySubjectSourceWithUserAndTenantNamesAbsent(userName, tenantName)`
- `verifySubjectSourceAbsent(name)`

Named exports (besides the default export):
- `reasonsActions`
