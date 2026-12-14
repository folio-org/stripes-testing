# `cypress/support/fragments/requests/requestDetail.js`

Encapsulates the Request details view pane: title/item/request/requester info sections, Actions menu, cancellation flow, and the request queue (reorder/move/fulfillment-in-progress).
Functions, grouped thematically:

**Loading/sections**:
- `waitLoading(type='staff')` waits for title/item/request/requester info sections (and staff notes if `type==='title'`)
- `verifySectionsVisibility()` asserts title/item/request/requester sections are visible
- `checkCreatedDate(date)` expands "Record last updated" and asserts the record-created date text
- `expandStaffNotesSection()` toggles the staff notes accordion
- `verifyNoteInList(noteTitle)` asserts a staff note row by title
- `clickNoteInList(noteTitle)` clicks a staff note row by title

**Section content assertions**:
- `checkTitleInformation(data)` asserts title info section key-values (TLR, title, contributor, publication date, edition, ISBNs)
- `checkItemStatus(status)` asserts item status key-value
- `checkRequestStatus(status)` asserts request status key-value in request info section
- `checkRequestsOnItem(requests)` asserts "Requests on item" key-value
- `checkItemInformation(data)` asserts item info section key-values, or the "no item information" message when `data` is falsy
- `checkRequestInformation(data)` asserts request info section key-values (type, status, dates, position, level, comments, cancellation reason)
- `checkItemBarcode(barcode)` asserts item barcode key-value in requester info section
- `checkRequestsCount(count)` asserts "Requests on item" count in requester info section
- `checkRequesterInformation(data)` asserts requester heading, name/barcode text, and key-values (group, fulfillment preference, pickup SP)

**Actions menu**:
- `openActions()` opens the Actions menu
- `verifyActionsAvailableOptions(options)` opens Actions and asserts the given options exist
- `verifyActionsMenuIsEmpty(options)` opens Actions and asserts the given options are absent
- `verifyActionButtonsPresence()` asserts Edit/Cancel/Duplicate/Move/Reorder buttons are visible
- `verifyEditButtonAbsent()` asserts the Edit button is absent (directly and via Actions menu)
- `checkActionDropdownHidden` is not here — see `requests.js`

**Cancellation flow**:
- `verifyCancelRequestOptionDisplayed()` asserts the Cancel request button exists
- `openCancelRequest()` clicks Cancel request
- `openCancelRequestForm()` opens Actions then clicks Cancel request
- `verifyCancelRequestModalDisplayed()` asserts the cancellation confirmation modal exists
- `clickOnBackButton()` clicks Back and asserts the modal closes
- `checkRequestCancellationModalInfo()` cycles through cancellation reasons and asserts additional-info field requirements
- `confirmRequestCancellation()` selects "Patron Cancelled" and confirms
- `confirmCancellation()` clicks Confirm
- `selectCancellationReason(reason)` chooses a cancellation reason
- `provideAdditionalInformationForCancelation(info)` fills additional info for cancellation
- `cancelRequest()` confirms cancellation via the cancel dialog's confirm button

**Move/duplicate/reorder queue**:
- `openMoveRequest()` clicks Move request
- `openDuplicateRequest()` clicks Duplicate
- `clickReorderQueue()` clicks Reorder queue
- `verifyMoveRequestButtonExists()` asserts the Move request button exists
- `requestQueueOnInstance(instanceTitle)` opens Actions → Reorder queue and verifies the queue instance header
- `verifyQueueInstance(instanceTitle)` asserts the "Request queue on instance" header text
- `verifyHeaders(instanceTitle)` asserts the queue header and instance content text
- `verifyAccordionsPresence(presence=true)` asserts fulfillment-in-progress/not-yet-filled accordions exist or are absent
- `requestQueueColumns` array of queue column `{title, id, columnIndex}` definitions
- `verifyRequestQueueColumnsPresence(inProgressAccordionOption=true, notYetFilledAccordionOption=true)` asserts queue column headers in the relevant accordion(s)
- `checkRequestMovedToFulfillmentInProgress(itemBarcode, data={moved:true, rowIndex:0})` asserts a row's presence/absence in the fulfillment-in-progress accordion
- `checkRequestIsNotYetFilled(itemBarcode, rowIndex=0)` asserts a row's presence in the not-yet-filled accordion
- `clickBarcodeTitle(itemBarcode)` clicks an item barcode link in the fulfillment-in-progress accordion's first row
- `clickRequesterBarcode(itemBarcode)` clicks a requester barcode link in the fulfillment-in-progress accordion's first row

**Navigation/queue position**:
- `openItemByBarcode(barcode='')` clicks the item barcode link and waits for `ItemRecordView`
- `openRequesterByBarcode(barcode='')` clicks the requester barcode link
- `viewRequestsInQueue()` clicks the "Position in queue" link
- `verifyPositionInQueue(value)` asserts the "Position in queue" value contains `value`

**Staff notes (state-independent and extra checks)**:
- `openStaffNotesAccordion()` opens the Staff notes accordion if it is closed (unlike the toggling `expandStaffNotesSection`)
- `closeStaffNotesAccordion()` closes the Staff notes accordion if it is open
- `verifyStaffNotesCountIndicator(count)` asserts the accordion is closed and the count badge equals `count`
- `verifyAssignUnassignButtonExists()` asserts the "Assign / Unassign" button in the Staff notes accordion
- `clickAssignUnassignButton()` clicks "Assign / Unassign" in the Staff notes accordion
- `verifyNoteNotInList(noteTitle)` asserts no staff note row contains the title
- `verifyNoteRowInList({ title, details, type })` asserts a staff note row: date (locale format), title, details and note type
