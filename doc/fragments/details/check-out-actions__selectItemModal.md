# `cypress/support/fragments/check-out-actions/selectItemModal.js`

Fragment for the "Select item" modal in the check-out flow, with pagination controls and records-count verification.
Functions:
- waitLoading()
- verifyModalTitle()
- chooseItem(barcode)
- verifyCallNumberColumn()
- verifyCallNumberValue(barcode, expectedValue)
- closeModal()
- verifyRecordsFoundText(count)
- verifyPaginationText(expectedText)
- verifyPreviousButtonState(isEnabled)
- verifyNextButtonState(isEnabled)
- clickNextButton(expectedPaginationText)
- clickPreviousButton(expectedPaginationText)
