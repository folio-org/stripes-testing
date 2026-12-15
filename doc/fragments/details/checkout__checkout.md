# `cypress/support/fragments/checkout/checkout.js`

Fragment for the Check Out screen supporting patron lookup by barcode, item checkout via UI and API (including override), and result/modal verification.
Functions:
- waitLoading()
- fillUserBarcode(barcode)
- checkUserOpenLoans({ barcode, id })
- checkoutItemViaApi({ id, loanDate, itemBarcode, servicePointId, userBarcode })
- checkoutThroughOverrideViaApi({ id, overrideBlocks, itemBarcode, servicePointId, userBarcode })
- openItemRecordInInventory(barcode)
- verifyResultsInTheRow(allContentToCheck, rowIndex)
- verifyModal(header, content)
- verifyModalAbsent(header)
- viewBlockDetails()
