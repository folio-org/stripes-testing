# `cypress/support/fragments/notes/noteAssignedAccordion.js`

Encapsulates the "Assigned" accordion of the note form, shared by the create, view and edit note pages (closed by default).
Functions:
- `verifyAccordionClosed()` asserts the accordion is closed
- `expandAccordion()` opens the accordion if closed and asserts it is open
- `verifyRequestRecord({ instanceTitle, itemBarcode, requesterLastName, requestDate })` asserts the Request referred record: "For: <title> (<barcode>)", "Requester: <name>", "Request date: <date>"
- `verifyInstanceLink(instanceId, instanceTitle)` asserts the instance link points to Inventory
- `verifyItemLink(itemId, itemBarcode)` asserts the item barcode link points to the item in Inventory
- `verifyRequesterLink(userId, requesterLastName)` asserts the requester link points to the user in Users
- `verifyAssignmentsCount(count)` asserts the "<N> request(s)" line (view and edit modes only)
- `verifyNoAssignmentsCount()` asserts no assignments count line (create mode)
