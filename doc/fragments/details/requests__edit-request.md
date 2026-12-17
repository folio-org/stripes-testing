# `cypress/support/fragments/requests/edit-request.js`

Encapsulates the Edit Request form and the full API+UI workflow for editing a request's fulfillment/service point/expiration based on its current status.
Properties/functions:
- `servicePoint` constant string `'Circ Desk 1'`
- `requestStatuses` object of status label constants: `NOT_YET_FILLED`, `IN_TRANSIT`, `AWAITING_PICKUP`, `AWAITING_DELIVERY`, `CLOSED_CANCELLED`
- `expirationDates` precomputed array of `{formValue, uiValue}` future dates
- `updateRequestApi(requestData)` PUT-updates a request via API
- `checkIsEditsBeingSaved(requestData, instanceRecordData, status)` updates the request's status via API then dispatches to the matching edit-and-check flow
- `editAndCheckNotFilledAndInTransitRequest(instanceRecordData, status)` edits fulfillment preference/expiration/service point for a not-yet-filled or in-transit request and verifies results
- `editAndCheckAwaitingPickupRequest(instanceRecordData)` edits expiration/hold-shelf-expiration/service point for an awaiting-pickup request and verifies results
- `editPickupServicePoint(servicePointName)` changes the pickup service point and saves
- `editAndCheckAwaitingDeliveryRequest(instanceRecordData, request)` edits expiration/service point for an awaiting-delivery request and verifies results
- `findAndOpenCreatedRequest(instanceRecordData)` finds, opens, and opens the edit form for a created request
- `openRequestEditForm()` opens the edit form via the Actions → Edit menu
- `saveAndClose()` clicks Save & close and waits for the request preview
- `verifyRequestSuccessfullyEdited(username)` asserts the "Request has been successfully edited" callout
- `closeRequestPreview()` closes the request preview pane
- `waitRequestEditFormLoad()` waits before submitting the edit form (timing workaround)
- `resetFiltersAndReloadPage()` closes the preview, resets filters, and reloads the page
- `changeServicePoint(servicePoint)` chooses a pickup service point
- `verifyPatronCommentsFieldIsNotEditable()` asserts the patron comments field is absent
- `waitLoading(type='title')` waits for request/requester/request-info sections, plus title or item info section
- `verifyItemInformation(data)` asserts item information section key-values
- `verifyTitleInformation(data)` asserts title information section key-values
- `verifyRequesterInformation(data)` asserts requester information section key-values and links
- `verifyRequestInformation(data)` asserts request information section key-values and labels
- `setExpirationDate(value)` fills the request expiration date field
- `verifyFulfillmentPreferenceDropdown(value)` asserts the selected fulfillment preference option
- `verifyServicePointDropdown(value)` asserts the selected pickup service point option
- `setPickupServicePoint(value)` chooses a pickup service point via the select
- `openItemByBarcode(barcode)` clicks the item barcode link in item information
- `verifyItemBarcodeLink(barcode)` asserts the item barcode link exists
- `confirmCloseWithoutSaving()` confirms the cancel-editing confirmation modal
