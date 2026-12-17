# `cypress/support/fragments/settingsMenu.js`

Provides constants for settings section paths and helper navigation functions for the Settings sidebar.

Functions:
- `selectOrders()` click "Orders" in Settings sidebar
- `selectUsers()` click "Users" in Settings sidebar
- `selectRoles()` click "Authorization roles" in Settings sidebar
- `verifyConsortiumManagerOptionAbsent()` assert "Consortium manager" is not in the Settings menu (and "Acquisition units" is)

Path constants (no generic `financePath`/`invoicesPath`/`circulationPath`/`dataImportPath`/`bulkEditPath` — each area has specific sub-paths instead): `agreementsPath`, `ordersPath`, `organizationsPath`, `inventoryPath`, `usersPath`, `dataImportSettingsPath`, `dataExportPath`, `eHoldingsPath`, `calendarPath`, `calendarLibraryHoursPath`, `consortiumManagerPath`, `fundTypesPath`, `expenseClassesPath`, `exportFundPath`, `invoiceApprovalsPath`, `invoiceAdjustmentsPath`, `invoiceBatchGroupsPath`, `circulationRulesPath`, `circulationOtherSettingsPath`, `circulationStaffSlipsPath`, `tenantPath`, etc.
