# `cypress/support/fragments/inventory/markItemAsMissing.js`

Encapsulates the "Mark as Missing" item action flow in Inventory, including API helpers for creating test items with various statuses and creating requests.
Functions:
- itemStatusesToCreate()
- getItemsToCreateRequests(items)
- getItemsToMarkAsMissing(items)
- getItemsNotToMarkAsMissing(items)
- createItemsForGivenStatusesApi()
- createRequestForGivenItemApi(item, { holdingId, instanceId }, requestStatus)
- findAndOpenInstance(instanceTitle)
- openHoldingsAccordion(holdingId)
- openItem(itemBarcode)
- checkIsMarkAsMissingExist(isExist)
- checkIsConfirmItemMissingModalExist(instanceTitle, itemBarcode, materialType)
- cancelModal()
- confirmModal()
- verifyItemStatus(status)
- getStatusUpdatedValue()
- verifyItemStatusUpdatedDate()
- verifyRequestStatus(value)
