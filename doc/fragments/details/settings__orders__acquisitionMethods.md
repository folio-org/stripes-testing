# `cypress/support/fragments/settings/orders/acquisitionMethods.js`

Acquisition methods settings create, edit, delete.  
Functions: `createNewAcquisitionMethodViaAPI(acquisitionMethod)`, `deleteAcquisitionMethodViaAPI(id, {failOnStatusCode})`, `waitLoading()`, `newAcquisitionMethod()`, `fillAcquisitionMethodName(acquisitionMethodName)`, `checkcreatedAM(acquisitionMethodName)`, `editAcquisitionMethod(acquisitionMethodName, newAcquisitionMethodName)`, `deleteAcquisitionMethod(acquisitionMethodName, shouldDelete)`, `checkSystemAcquisitionMethodCannotBeDeleted(acquisitionMethodName)`  
Also exposes a `defaultAcquisitionMethod` default-data property (`{ id, value }`).
- `clickEditAcquisitionMethod(acquisitionMethodName)` click the edit icon in the method row
- `clickCancelEditAcquisitionMethod(acquisitionMethodName)` click Cancel in the method row
- `checkSystemAcquisitionMethodEditMode(acquisitionMethodName)` assert row elements of a system method in edit mode
- `checkAcquisitionMethodRowInViewMode(acquisitionMethodName, { isDeprecated = false })` assert the row in view mode (disabled Deprecated checkbox state)
