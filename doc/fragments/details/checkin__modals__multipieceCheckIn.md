# `cypress/support/fragments/checkin/modals/multipieceCheckIn.js`

Modal fragment for the "Confirm multipiece check in" dialog, including helpers to build item property objects and verify piece counts and descriptions.
Functions:
- getItemProps(numberOfPieces, hasDescription, hasMissingPieces, materialTypeName)
- checkContent({ barcodes, instanceTitle, properties })
- verifyMultipieceCheckInModalIsAbsent()
- verifyMultipieceCheckInModalIsDisplayed()
- cancelMultipieceCheckInModal(barcode)
- cancelModal()
