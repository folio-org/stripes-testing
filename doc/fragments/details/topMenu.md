# `cypress/support/fragments/topMenu.js`

Provides URL path constants for every top-level FOLIO app and helper methods to navigate directly to those paths via `cy.visit()`. Serves as the single source of truth for app navigation paths used in `before()` hooks.

Functions:
- `openCheckInApp()` navigate to Check-in
- `openCheckOutApp()` navigate to Check-out
- `openDataImportApp()` navigate to Data Import
- `openInventoryApp()` navigate to Inventory
- `openEHoldingsApp()` navigate to eHoldings
- `openExportManagerApp()` navigate to Export Manager
- `openClaimingApp()` navigate to Claiming

Path constants (not functions): `checkInPath`, `checkOutPath`, `inventoryPath`, `ordersPath`, `financePath`, `usersPath`, `dataImportPath`, `dataExportPath`, `requestsPath`, `agreementsPath`, `eholdingsPath` (lowercase "h"), `exportManagerPath`, `bulkEditPath`, `settingsPath`, etc.
