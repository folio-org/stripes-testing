# `cypress/support/fragments/inventory/inventorySteps.js`

Provides reusable composite steps for the Inventory MARC editor pane, including adding MARC holdings records and checking optimistic locking banners.
Functions:
- addMarcHoldingRecord()
- verifyHiddenFieldValueIn008(recordID, fieldLabel, expectedValue)
- verifyOptimisticLockingBanner({ isShown })
- clickViewLatestVersionLink()
