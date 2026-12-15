# `cypress/support/fragments/orders/orderEditForm.js`

Encapsulates the order creation/edit form (purchase order, ongoing, PO summary, and custom-fields sections).
Functions:
- `waitLoading(ms)` waits for the order form
- `checkButtonsConditions(fields=[])` asserts conditions on named form buttons (Cancel, Save & close, Save & keep editing, Add PO line)
- `checkSectionsConditions(areas=[])` asserts conditions on the "Purchase order" / "PO summary" sections
- `checkFieldsConditions({fields, section})` asserts field conditions within an arbitrary field map
- `checkOrderFormContent()` asserts the info-section fields and that all top-level sections exist
- `checkInfoSectionFields()` asserts the PO-info section's required/optional field states
- `checkValidationError({orderType})` asserts a "Required!" error on the order-type field
- `verifyOrderInformationSection(fields=[])` / `verifyOrderSummarySection(fields=[])` / `checkOngoingOrderInformationSection(fields=[])` assert field conditions within the respective section
- `verifyOngoingOrderInformationSectionAbsent()` asserts the ongoing-information section is absent
- `checkCustomFieldsSection(fields=[])` asserts conditions on custom select/textarea fields
- `verifySelectedOrderTemplate(templateName)` asserts the template-name selection value
- `selectBlankOrderTemplate()` opens the template selection and chooses the blank option
- `getOrderNumber()` returns the PO-number field's current value
- `fillOrderFields({orderInfo})` fills order-info section fields when `orderInfo` is given
- `fillOrderInfoSectionFields({organizationName, orderType})` selects vendor by name and/or order type
- `fillOngoingInformationSectionFields({renewalInterval, renewalDate, reviewPeriod, reviewDate, notes})` fills ongoing-info fields, asserting each as it's filled
- `fillOrderSummarySectionFields({notesOnClosure})` fills the closure-notes textarea
- `selectOrderTemplate(templateName)` selects a named order template
- `selectDropDownValue(label, option)` opens a `Selection` field, filters, and selects an option
- `selectVendorByName(organizationName)` opens the organization look-up and searches/selects by name
- `clickManualInfoIcon()` / `verifyManualInfoPopover()` open and assert the "Manual" checkbox's info popover
- `checkManualCheckbox()` / `verifyManualCheckboxChecked(checked=true)` click / assert the "manualPo" checkbox
- `cliskCollapseAllButton()` clicks the "Collapse all" button (method name has a typo in source)
- `clickCancelButton(shouldModalExist=false)` clicks Cancel, asserting the form is gone unless a confirmation modal is expected
- `cancelWithUnsavedChanges({keepEditing=false})` cancels with unsaved changes and verifies/handles the "Are you sure?" modal
- `clickSaveAndKeepEditingButton({isSaved=true})` clicks "Save & keep editing", optionally asserting the saved-successfully callout
- `checkButtonsNotDisplayed(buttonsNotDisplayed=[])` asserts given named buttons are absent
- `checkRequiredFields(fields=[])` asserts a "Required!" error on given named fields
- `clearVendorField()` clicks the vendor field's clear icon
- `clickAddPolButton({orderSaved=true})` clicks "Add PO line" via `clickCreateOrder`
- `clickSaveButton({orderSaved=true})` clicks "Save & close" via `clickCreateOrder`
- `clickCreateOrder({button, orderSaved})` shared save/submit helper: asserts the button enabled, clicks it, optionally asserts the saved-successfully callout, then waits

