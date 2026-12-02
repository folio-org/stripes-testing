# `cypress/support/fragments/checkout/modals/multipieceCheckOut.js`

Modal fragment for the "Confirm multipiece check out" dialog, verifying piece/missing-piece details and confirming or cancelling the checkout.
Functions:
- confirmMultipleCheckOut(barcode)
- checkContent(itemTitle, materialType, barcode, { itemPieces, description }, { missingitemPieces, missingDescription })
- cancelModal()
