# `cypress/support/fragments/inventory/createPageTypeRequest.js`

Encapsulates the page-request creation flow launched from the Inventory item detail view, covering requester lookup, fulfillment, and request count verification.
Functions:
- itemStatusesToCreate()
- filterRequesterLookup(patronGroupName)
- selectUser(username)
- verifyInventoryDetailsPage(barcode)
- clickItemBarcodeLink(barcode)
- findAvailableItem(instance, itemBarcode)
- verifyRequestsCountOnItemRecord()
- verifyUserRecordPage(username)
- verifyNewRequest()
- verifyRequesterDetailsPopulated(username, patronGroupName)
- checkModalExists(isExist)
- verifyItemDetailsPrePopulated(itemBarcode)
- waitForInstanceOrItemSpinnerToDisappear()
- clickNewRequest(itemBarcode)
- selectActiveFacultyUser(username, patronGroupName)
- saveAndClose(servicePointName)
- clickRequestsCountLink()
- clickRequesterBarcode(instance, username)
- verifyOpenRequestCounts()
- clickOpenRequestsCountLink()
