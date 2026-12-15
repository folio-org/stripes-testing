# `cypress/support/fragments/finance/funds/fundEditForm.js`

Fragment for the Fund edit/create form, providing field-filling, donor management, section toggling, and save/cancel actions.

**Exported functions:**
- `waitLoading(ms)`
- `verifyFormView()`
- `checkButtonsConditions(fields)`
- `checkSectionsConditions(sections)`
- `fillFundFields({ fundInfo, donorInfo })`
- `fillFundInfoSectionFields({ name, code, ledger, fundStatus, externalAccountNo, acqUnits })`
- `fillDonorInfoSectionFields({ donorName, shouldExpand, clickSave })`
- `unassignDonorFromFund(donorName)`
- `expandDonorInformationSection()`
- `checkDonorInformationSectionContent({ donors, hasViewPermissions })`
- `clickAddDonnorsButton()`
- `clickSectionButton({ section })`
- `verifyDonorModal()`
- `clickDonorNameByRow(rowIndex)`
- `selectDropDownValue(label, option)`
- `clickCancelButton()`
- `clickSaveAndCloseButton({ fundSaved })`
- `keepEditingFund()`
- `changeStatusAndCancelWithoutSaving(newStatus)`
- `assertAddLocationButtonEnabled()`
- `assertUnassignAllLocationsButtonAbsent()`
- `assertLocationsRequiredWarningAbsent()`
- `assertLocationsCount(count)`
- `assertLocationsGroupedByTenant(groups)`
- `assertLocationRemovable(locationName, removable)`
- `removeLocation(locationName)`
