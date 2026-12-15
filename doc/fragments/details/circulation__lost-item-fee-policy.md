# `cypress/support/fragments/circulation/lost-item-fee-policy.js`

Fragment for the Circulation > Lost Item Fee Policies settings page, with UI form interactions and API create/delete operations.
Functions:
- waitLoading()
- startAdding()
- startEditing()
- fillName(name)
- fillDuration(duration, interval)
- save()
- checkErrorMessage(errorText)
- checkAfterSaving(name, duration)
- delete()
- createViaApi(policy)
- deleteViaApi(id)

Also exports a named `defaultLostItemFeePolicy` constant (default policy test data object), separate from the default export.
