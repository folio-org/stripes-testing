# `cypress/support/fragments/invoices/invoiceLineEditForm.js`

Encapsulates the Invoice Line edit/create form in the FOLIO Invoices UI, covering POL lookup, fund distributions, expense classes, and field validation.
Functions:
- waitLoading(ms)
- checkButtonsConditions(fields = [])
- checkFieldsConditions(fields = [])
- clickPolLookUpButton()
- selectOrderLines(orderLine)
- expandDropDown(label)
- checkDropDownOptionsListCount(count)
- setDropDownValue(option)
- selectDropDownValue(label, option, {...})
- selectExpenseClass(expenseClass)
- selectFundDistribution(fund)
- clickAddFundDistributionButton()
- fillInvoiceLineFields(invoiceLine)
- cancelWithUnsavedChanges({ keepEditing = false } = {})
- clickSaveButton({ invoiceLineSaved = true } = {})
- clickSaveAndKeepEditingButton({ isSaved = true } = {})
- setNegativeSubTotal(amount)
- checkSelectionOptions(selectionName, expectedOptions)
- selectSelectionOption(optionName)
- configureFundDistribution(index, config)
- checkRequiredFields(fields = [])
- checkAccountNumberMarkedInactive()
- checkAccountNumberWarning(shouldHaveWarning = true)
- checkAccountNumberSelected(value, {...})
- clearField(fieldName)
- `checkAdjustment({ index = 0, description, value, type, relationToTotal })` assert the provided adjustment field values
- `checkAdjustmentSelectOptions(fieldName, { included = [], excluded = [] }, index = 0)` assert the adjustment select includes/excludes the options
- `checkAdjustmentsCount(count)` assert the number of adjustments in the form
- `checkAdjustmentsEditable({ editable = [], readOnly = [] })` assert the adjustments at the given indexes are editable / read-only
