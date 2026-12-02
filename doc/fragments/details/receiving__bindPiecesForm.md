# `cypress/support/fragments/receiving/bindPiecesForm.js`

Encapsulates the Bind pieces form used to bind multiple pieces into a single item.
Named export: `ITEM_CREATED_MESSAGE` — the "Item created successfully" callout text.
Functions:
- `waitLoading(ms)` waits for the bind form
- `checkFormTitle(title)` asserts the form title text
- `checkButtonsConditions(fields)` asserts button conditions
- `checkPiecesCount(piecesCount)` asserts the number of piece rows
- `selectPieces(piecesCount)` selects a given number of pieces by checking their checkboxes
- `fillBindItemDetails({materialType, permanentLoanType, permanentLocation})` fills bind item fields
- `clickBindButton({itemCreated})` clicks Bind and asserts item created callout
- `clickCancelButton({...})` cancels the bind form
- `checkBindItemFieldsEmpty()` assert the bind item fields (barcode, call number, ...) are empty
- `checkPieceCheckboxState(displaySummary, checked)` assert the piece row checkbox state
- `checkPieceRowContent(displaySummary, contents = [])` assert the piece row contains each content
- `checkPiecesOrder(displaySummaries = [])` assert the pieces are in the given order
- `checkPiecesTableColumns(columns = [])` assert the select-all checkbox and the table columns
- `checkTransferRequestsModal(barcodes = [])` assert the confirm binding modal lists requests on the pieces with the barcodes
- `clickDoNotTransferRequestsButton({ barcode })` click Do not transfer requests, assert modal closed and item created
- `clickTransferRequestsButton({ barcode })` click Transfer requests, assert modal closed and item created
- `selectAllPieces()` click select-all and assert it is checked
- `selectPiecesByDisplaySummary(displaySummaries = [])` check the pieces with the display summaries
