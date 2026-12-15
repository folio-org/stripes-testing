# `cypress/support/fragments/orders/modals/exportSettingsModal.js`

Encapsulates the Export settings modal for selecting PO/POL fields to export as CSV.
Functions:
- `verifyModalView()` asserts modal content
- `checkExportAllPoFieldsRadioButton()` selects "Export all PO fields"
- `checkExportAllPolFieldsRadioButton()` selects "Export all POL fields"
- `checkExportSelectedPoFieldsRadioButton()` selects "Export selected PO fields"
- `checkExportSelectedPolFieldsRadioButton()` selects "Export selected POL fields"
- `verifyPoFieldsDropdownDisabled(isDisabled)` asserts PO fields dropdown state
- `verifyPolFieldsDropdownDisabled(isDisabled)` asserts POL fields dropdown state
- `verifyExportButtonDisabled(isDisabled)` asserts Export button state
- `verifySelectedPoFields(fields)` asserts selected PO field chips
- `verifySelectedPolFields(fields)` asserts selected POL field chips
- `selectOrderFieldsToExport(option)` selects specific PO fields
- `selectOrderLineFieldsToExport(option)` selects specific POL fields
- `clickCancelButton()` dismisses the modal
- `clickExportButton({exportStarted})` triggers the export
- `getAllOrderFieldOptions()` returns all available PO field options
- `getAllOrderLineFieldOptions()` returns all available POL field options
