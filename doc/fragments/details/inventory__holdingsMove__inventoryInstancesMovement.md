# `cypress/support/fragments/inventory/holdingsMove/inventoryInstancesMovement.js`

Encapsulates the two-pane holdings/item movement UI in Inventory, used for moving holdings or items between instances.
Functions:
- waitLoading(currentinstanceHrId, instanceHrIdNew)
- move()
- clickConfirmMoveButton()
- moveFromMultiple(holdingName, moveToTitle, { confirm })
- closeInLeftForm()
- closeInRightForm()
- openDestinationHolding(holdingName)
- openItemInDestinationHolding(holdingName, barcode)
- verifyHoldingsMoved(holdingName, itemCount, { instancePaneIndex })
- verifyItemBarcodeInHoldings(barcode, holdingsLocation, isExist)
- checkHoldingsMoveSuccessCallout(holdingsCount)
- verifyHoldingsLocationInInstancePane(holdingsLocation, instanceTitle, isExist)
- verifyConfirmMovePopupDisplayed()

Named exports (besides the default export):
- `inventoryInstancesMovementPaneFrom` = Section({ id: 'movement-from-instance-details' })
- `inventoryInstancesMovementPaneTo` = Section({ id: 'movement-to-instance-details' })
