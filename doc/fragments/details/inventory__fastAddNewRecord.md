# `cypress/support/fragments/inventory/fastAddNewRecord.js`

Encapsulates the "New fast add record" form in Inventory for quickly creating a minimal instance + holdings + item record.
Functions:
- fillFastAddNewRecordForm({ resourceTitle, resourceType, permanentLocationOption, itemBarcode, materialType, permanentLoanType, note })
- saveAndClose()
- waitLoading()
- openRecordDetails(row)
- verifyRecordCreatedDate({ start, end })
- viewHoldings()
- verifyPermanentLocation(value)
- closeHoldingsRecordView()
- closePane()
- clickCancel()
