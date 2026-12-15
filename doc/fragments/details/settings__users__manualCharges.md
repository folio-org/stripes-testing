# `cypress/support/fragments/settings/users/manualCharges.js`

Fragment for Settings > Users > Manual charges: waitLoading, createViaApi, deleteViaApi, selectOwner, selectOwnerByName, checkSelectedOwner...

Functions:
- `waitLoading()`
- `createViaApi(ownerIdfeeFineTypeProperties)`
- `deleteViaApi(manualChargeId)`
- `selectOwner({ owner, id })`
- `selectOwnerByName(owner)`
- `checkSelectedOwner(owner)`
- `checkOwnersDropdownIncludesOption(owner)`
- `fillInFields(data, index = 0)`
- `createViaUi(manualCharge)`
- `editViaUi(manualCharge, newManualCharge)`
- `deleteViaUi(manualCharge)`
- `checkValidatorError({ error })`
- `checkResultsTableContent(records = [])`
- `checkDefaultEditButtonIsDisabled()`
- `checkManualCharge({ feeFineType, amount, chargeNoticeId = '', actionNoticeId = '' })`
- `copyExistingFeeFineDialog(radioAction, ownerId, buttonAction)`
- `addDefaultChargeNoticeToOwner(noticeName)`
