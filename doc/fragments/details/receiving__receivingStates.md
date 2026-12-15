# `cypress/support/fragments/receiving/receivingStates.js`

String constants and template functions for receiving-related callout/warning/error messages.
Constants/functions:
- `itemSavedSuccessfully` regex pattern for the "title added for POL" callout
- `receiveSavedSuccessfully` string `'Receiving successful'`
- `pieceReceivedSuccessfully` string for piece received callout
- `pieceDeletedSuccessfully` string for piece deleted callout
- `pieceSavedSuccessfully` string `'The piece was successfully saved'`
- `exportJobStartedSuccessfully` string for export started callout
- `expectSavedSuccessfully` string `'Pieces expect successful'`
- `pieceUnreceivedSuccessfully` string `'Unreceiving successful'`
- `pieceSequenceChanged(from, to)` returns the sequence-changed callout text
- `requiredFieldError` string `'Required!'`
- `sequenceNumberOutOfRange(maxSequenceNumber)` returns the out-of-range validation message
- `dateMustBeLaterThanCurrentDate` validation message string
- `barcodeIsNotUnique` error message string
- `lastSynchronizedPieceNotDeleted` error message string
- `lastPieceErrorCode` API error code string `'lastPiece'`
- `lastSynchronizedPieceDeleteError` API error message string
- `purchaseOrderClosedWarning({reason})` returns the order closed warning string
