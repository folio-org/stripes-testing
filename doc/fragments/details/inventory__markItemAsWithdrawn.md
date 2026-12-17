# `cypress/support/fragments/inventory/markItemAsWithdrawn.js`

Encapsulates the "Mark as Withdrawn" item action in the Inventory item detail pane, including confirmation modal interactions.
Functions:
- itemStatusesToCreate()
- getWithdrawnItem(items)
- clickMarkAsWithdrawn()
- checkActionButtonExists({ isExist, button })
- checkIsconfirmItemWithdrawnModalExist(instanceTitle, itemBarcode, materialType)
- cancelModal()
- confirmModal()
