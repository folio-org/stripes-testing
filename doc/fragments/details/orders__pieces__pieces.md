# `cypress/support/fragments/orders/pieces/pieces.js`

API helpers for managing order pieces (receiving pieces).
Functions:
- `getOrderPiecesViaApi(searchParams)` GET retrieves pieces matching params
- `createOrderPieceViaApi(orderPiece)` POST creates a piece via Okapi
- `upsertOrderPiecesBatchViaApi(pieces, {createItem})` batch upsert pieces
- `updateOrderPieceViaApi(piece)` PUT updates a piece
- `updateOrderPiecesStatusesBatchViaApi(dto)` batch update piece statuses
- `deleteOrderPieceViaApi(pieceId, {failOnStatusCode})` DELETE removes a piece
- `bindPiecesViaApi(dto)` POST binds a set of pieces together
- `deleteBoundPieceViaApi(id, {failOnStatusCode})` DELETE removes a bound piece
