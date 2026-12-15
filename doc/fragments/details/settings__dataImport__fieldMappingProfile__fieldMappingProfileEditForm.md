# `cypress/support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileEditForm.js`

Field mapping profile edit form (fill/verify fields across Instance/Holdings/Item/Order/Invoice record types, save/close, unlink action profiles).  
Functions: `waitLoading()`, `verifyFormView({type})`, `checkButtonsConditions(buttons)`, `checkFieldsConditions(fields)`, `checkFieldValidationError({orderInformation, shouldBlur})`, `getDropdownOptionsList({label})`, `checkDropdownOptionsList({label, expectedList})`, `fillMappingProfileFields({...})`, `fillSummaryProfileFields({...})`, `fillAdministrativeDataProfileFields({suppressFromDiscovery, statisticalCodes})`, `fillOrderInformationProfileFields({...})`, `fillOrderLineInformationProfileFields({...})`, `fillPoLineDetailsProfileFields({...})`, `fillCostDetailsProfileFields({physicalUnitPrice, currency})`, `fillLocationsDetailsProfileFields(locations)`, `fillPhysicalResourceDetailsPfofileFields({...})`, `fillElectronicResourceDetailsPfofileFields({accessProvider, organizationLookUp, materialType})`, `fillElectronicAccessProfileFields({value})`, `clickAddLocationButton()`, `clickCloseButton({closeWoSaving})`, `clickSaveAndCloseButton({profileCreated, profileUpdated})`, `save()`, `markFieldForProtection(field)`, `fillInstanceStatusTerm(status)`, `fillCatalogedDate(date)`, `fillFundDistriction(fundData)`, `verifyScreenName(profileName)`, `verifyFOLIORecordTypeOptionExists(type)`, `verifyValueBySection(sectionName, value, isRequired)`, `verifyFolioRecordTypeOptions(options)`, `verifyAssociatedActionProfileShownColumns(columns)`, `verifyAssociatedActionProfileHiddenColumns(columns)`, `clickUnlinkActionProfile(actionProfileName)`, `confirmUnlinkActionProfile()`, `verifyAssociatedActionProfileAbsent(actionProfileName)`, `unlinkActionProfile(actionProfileName)`, `verifySectionOverrideProtectedFields()`, `verifyName(name)`
- `addInvoiceAdjustment()` click Add adjustment in invoice adjustments
- `addInvoiceLineAdjustment()` click Add adjustment in invoice line adjustments
- `checkInvoiceFieldIsFocused(fieldName)` assert the invoice field text field is focused
- `checkInvoiceFieldsAreValid(fieldNames)` assert the invoice fields are valid
- `checkInvoiceFieldsSyntaxError(fieldNames)` assert the invoice fields show a syntax error
- `checkProfileNameIsValid()` assert the Name field is valid
- `checkProfileNameRequiredError()` assert the form is shown and Name shows the required validation error
- `clearProfileName()` clear the Name field
- `fillInvoiceFields(fieldNames, value)` fill each invoice field (keys of invoiceFields) with the value as typed
- `selectFirstAcceptedValueInInvoiceFields(fieldNames)` clear each field and pick the first Accepted values option
