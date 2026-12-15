# `cypress/support/fragments/settings/tenant/general/addresses.js`

Fragment for Settings > Tenant > General > Addresses: waitLoading, clickNewButton, fillInAddressName, fillInAddressDetails, saveNewAddress...

Functions:
- `waitLoading()`
- `clickNewButton()`
- `fillInAddressName(name)`
- `fillInAddressDetails(address)`
- `saveNewAddress()`
- `createAddressViaUi({ name, address })`
- `verifyAddressInList(name)`
- `clickEditButtonForAddress(name)`
- `fillInEditAddressName(newName)`
- `fillInEditAddressDetails(newAddress)`
- `clickCancelEditButton()`
- `clickSaveEditButton()`
- `verifyAddressIsInEditMode()`
- `verifyAddressIsNotInEditMode()`
- `openLastUpdated(name)`
- `checkNoActionButtons()`
- `verifyNoPermissionWarning()`
- `clickDeleteButtonForAddressValue(addressValue)`
- `verifyDeleteModalDisplayed()`
- `verifyDeleteModalIsNotDisplayed()`
- `clickDeleteButtonInDeleteModal()`
- `clickCancelButtonInDeleteModal()`
- `verifyCalloutForAddressDeletionAppears()`
- `addressRowWithValueIsAbsent(addressValue)`
- `setAddress(config)`
- `createAddressViaApi(config)`
- `deleteAddressViaApi(config)`
- `generateAddressConfig({ name = `autotest_address_name_${randomFourDigitNumber()}`, address = `autotest_address_value_${randomFourDigitNumber()}`, } = {})`
