# `cypress/support/fragments/invoices/invoiceEditForm.js`

Encapsulates the Invoice edit/create form in the FOLIO Invoices UI, including vendor selection, field population, and form submission.
Functions:
- waitLoading(ms)
- checkButtonsConditions(fields = [])
- checkFieldsConditions(fields = [])
- checkButtonsNotDisplayed(buttonsNotDisplayed = [])
- checkFiscalYearIsAbsent()
- checkIfFiscalYearIsNotExists()
- checkCurrency(currency)
- checkCurrencyCode(currencyCode)
- checkCurrencyOptions(currencyCodes = [], { isPresent = true } = {})
- checkExchangeRate(exchangeRate)
- verifyAccountingCode(accountingCode)
- selectVendorOnUi(vendorName)
- fillInvoiceFields(invoice)
- uploadFile(fileName)
- deleteDocument(documentName)
- addLinkToInvoice(name, url)
- clickCancelButton()
- cancelWithUnsavedChanges({ keepEditing = false, shouldShowInvoiceDetails = false } = {})
- clickSaveButton({ invoiceCreated = true, invoiceLineCreated = false } = {})
- clickSaveAndKeepEditingButton({ isSaved = true } = {})
- verifyIsExchangeRateChecked(isChecked)
- verifyIsSetExchangeRateRequired(isRequired)
- checkRequiredFields(fields = [])
- verifyAcqUnitSelectionDisabled(isDisabled = true)
- verifyAcqUnitSelected(auName)
- clearField(fieldName)
- `checkAdjustmentExpenseClass({ selected, options, error })` assert adjustment expense class selected value, available options and/or error
- `checkAdjustmentFundDistributionAbsent(index = 0)` assert the fund distribution fund button is absent for the adjustment
- `checkAdjustmentRelationToTotal(relationToTotal, index = 0)` assert the adjustment relation-to-total select value
- `checkAdjustmentSelectOptions(fieldName, { included = [], excluded = [] }, index = 0)` assert the adjustment select includes/excludes the options
- `checkAdjustmentsCount(count)` assert the number of adjustments in the form
- `checkFiscalYearOptions({ filter, options = [] })` open the Fiscal year selection, filter it and assert the options
