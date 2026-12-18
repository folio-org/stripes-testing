# `cypress/support/fragments/receiving/modals/deletePieceModal.js`

Encapsulates the Delete piece confirmation modal (handles inventory-connected piece variants).
Functions:
- `waitLoading()` waits for the modal
- `verifyModalView(isLastPiece, {hasItem})` asserts modal content based on whether it's the last piece and has an item
- `clickCancelButton()` dismisses without deleting
- `clickDeleteHoldingsButton({pieceDeleted})` clicks "Delete Holdings and Item"
- `clickDeleteItemButton({pieceDeleted})` deletes only the item
- `clickDeletePieceButton({pieceDeleted})` deletes only the piece
- `clickDeleteOnlyHoldingsButton({pieceDeleted})` clicks "Delete Holdings" only
- `clickConfirmButton({pieceDeleted})` confirms deletion
- `confirmDelete({pieceDeleted})` smart confirm: determines the right button based on modal text
- `clickDeleteButton({button, pieceDeleted})` shared helper that clicks the given button and asserts the success callout when `pieceDeleted`
