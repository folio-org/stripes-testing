# `cypress/support/fragments/receiving/modals/exportSettingsModal.js`

Encapsulates the Export settings modal in Receiving for exporting titles and pieces as CSV.
Functions:
- `verifyModalView()` asserts modal header, content text, radio buttons, and buttons
- `selectTitleFieldsToExport(options)` selects specific title fields to export
- `selectPieceFieldsToExport(options)` selects specific piece fields to export
- `clickCancelButton()` dismisses the modal
- `clickExportButton({exportStarted})` triggers the export and asserts success callout
