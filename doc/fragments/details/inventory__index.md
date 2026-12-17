# `cypress/support/fragments/inventory/index.js`

Re-exports the main Inventory fragment classes for convenient named imports by test files.
No functions exports constants/data only.

Re-exports:
- `default as InventoryHoldings (from ./holdings/inventoryHoldings)`
- `default as InventoryInstance (from ./inventoryInstance)`
- `default as InventoryInstances (from ./inventoryInstances)`
- `default as InstanceRecordEdit (from ./instanceRecordEdit)`
- `default as InstanceRecordView (from ./instanceRecordView)`
- `default as InventoryItems (from ./item/inventoryItems)`
- `default as ItemRecordEdit (from ./item/itemRecordEdit)`
- `default as ItemRecordView (from ./item/itemRecordView)`
- `default as InventorySearchAndFilter (from ./inventorySearchAndFilter)`
- `default as VersionHistorySection (from ./versionHistorySection)`
