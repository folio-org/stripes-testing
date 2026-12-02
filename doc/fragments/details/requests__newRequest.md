# `cypress/support/fragments/requests/newRequest.js`

Encapsulates the New Request (and New mediated request) form for creating patron holds, pages, and recalls, including item/requester lookup, title-level requests, and validation/error modals.
Functions, grouped thematically:

**Opening/closing the form**:
- `openNewRequestPane()` opens the New request form via Actions menu
- `openNewMediatedRequestPane()` opens the New mediated request form
- `clickCancel()` clicks Cancel on the form
- `closeWithoutSaving()` confirms the "close without saving" dialog
- `closeCancelEditingModal()` clicks Cancel on the cancel-editing confirmation modal
- `confirmCloseWithoutSaving()` confirms the cancel-editing confirmation modal
- `rootSection` the `Pane({title: 'New request'})` locator
- `waitLoading()` waits for the "Request details" pane
- `waitLoadingNewRequestPage(TLR=false)` waits for the new-request pane and its accordions (optionally the TLR checkbox)
- `waitLoadingNewTitleRequestPage(TLR=false)` waits for the new-title-request pane and its accordions (optionally the TLR checkbox)
- `verifyNewRequestFormIsOpen()` asserts the New request pane exists
- `printPickSlips()` triggers pick slip printing from Actions menu

**Item/instance lookup**:
- `waitForInstanceOrItemSpinnerToDisappear()` waits for item loading spinner to disappear
- `fillRequiredFields(newRequest)` fills item/instance HRID, requester barcode, and request type to complete the minimal form
- `enterItemInfo(barcode)` fills the item barcode and clicks Enter
- `verifyItemBarcodeFieldValue(barcode)` asserts the item barcode field value
- `enterHridInfo(hrid, selectTLR=true)` selects TLR (optionally) and fills the instance HRID
- `openTitleLookUp()` opens the find-instance trigger
- `openItemByBarcode(barcode)` clicks the item barcode link in item info section
- `verifyItemBarcodeLink(barcode)` asserts the item barcode link exists
- `chooseItemInSelectItemPane(itemBarcode)` selects an item from the items-dialog instance items list
- `enableTitleLevelRequest()` checks the title-level request checkbox
- `unselectTitleLevelRequest()` unchecks the TLR checkbox if present
- `verifyTitleLevelRequestsCheckbox(isChecked=false)` asserts the TLR checkbox exists and its checked state

**Requester lookup**:
- `addRequester(userName)` opens the requester lookup and selects a user by name
- `openRequesterLookup()` clicks "Requester look-up"
- `waitForRequesterSpinnerToDisappear()` waits for requester loading spinner
- `enterRequesterInfo(newRequest)` fills requester barcode, waits for spinner, chooses pickup service point
- `enterRequesterBarcode(requesterBarcode)` fills requester barcode and retries Enter if request type select stays disabled
- `enterRequesterInfoWithRequestType(newRequest, requestType, fulfillmentPreference)` fills requester barcode, chooses request type and fulfillment preference, then pickup service point
- `enterEcsRequesterInfoWithRequestType(newRequest, requestType, fulfillmentPreference)` ECS variant of the above with a longer wait instead of intercept
- `openBlockDetails()` / `viewBlockDetails()` clicks "View block details"
- `checkPatronblockedModal(reason)` asserts the "Patron blocked from requesting" modal message

**Request type/fulfillment/service point**:
- `choosePickupServicePoint(pickupServicePoint)` chooses the pickup service point and asserts it's shown
- `chooseRequestType(requestType)` selects the request type
- `verifyRequestTypeHasOptions(...options)` asserts request type options and option count
- `verifyErrorMessageForRequestTypeField(errorMessage)` asserts the request type select's error
- `verifyFulfillmentPreference(preference)` asserts the fulfillment preference select contains the given option
- `chooseFulfillmentPreference(fulfillmentPreference)` chooses a fulfillment preference
- `chooseDeliveryAddress(addressTypeId)` chooses a delivery address type
- `verifyPickupServicePointPrePopulated(servicePointName)` asserts the pickup service point select's selected option text

**Saving/creating**:
- `saveRequestAndClose()` intercepts the create-request POST and clicks Save & close
- `createNewRequest(newRequest)` full flow: open pane, fill required fields, choose service point, save, wait for load
- `createDeliveryRequest(newRequest)` full flow for a delivery request
- `createWithUserName(newRequest)` full flow using requester lookup by name instead of barcode
- `verifyPickupLocationValidationError()` asserts a 422 "Service point is not a pickup location" API error
- `verifyRequestSuccessfullyCreated(username)` asserts the "Request has been successfully created" callout

**Section/field assertions**:
- `verifyErrorMessage(message)` asserts an error message HTML is present
- `verifyItemInformation(allContentToCheck)` asserts given content strings appear in the item info section
- `verifyTitleInformation()` asserts standard title-level fields (TLR, title, contributor, publication date, edition, ISBN) in item info section
- `verifyHridInformation(allContentToCheck)` asserts given content strings appear in the instance-info section
- `verifyRequestInformation(itemStatus)` asserts request type/select and expiration/comments fields based on item status
- `verifyRequesterInformation(userName, userBarcode, patronGroupName)` asserts requester name/barcode links and patron group
- `verifyRequesterInformationWithBarcode(userName)` asserts requester name link and a '-' placeholder
- `enterRequestAndPatron(patron)` fills request expiration date and patron comments
- `checkItemInformationSection(instanceTitle, location, itemStatus)` asserts title/location/status key-values
- `checkTitleInformationSection(data)` asserts title and TLR key-values
- `checkTLRRequestsFields(instanceHrid)` asserts TLR-mode form fields/state
- `checkRequestsFields()` asserts item-mode form fields/state

**Error/validation modals**:
- `checkRequestIsNotAllowedModal()` asserts "already has an open request for this item" modal
- `checkRequestIsNotAllowedInstanceModal()` asserts "already has an open request for this instance" modal
- `checkRequestIsOpenForOneOfTheInstancesItems()` asserts "open request for one of the instance's items" modal
- `checkRequestIsNotAllowedLoanModal()` asserts "already has this item on loan" modal
- `checkServicePointNotPickupLocationModal()` asserts "Service point is not a Pickup location" modal
- `closeRequestNotAllowedModal()` closes the "Request not allowed" modal via Close button
- `closeRequestNotAllowedModalWithXButton()` closes the "Request not allowed" modal via the X button
- `verifyModal(header, content)` asserts a modal by header and message content
- `verifyModalAbsent(header)` asserts a modal by header is absent
