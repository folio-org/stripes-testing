# `cypress/support/fragments/inventory/inventoryActions.js`

Encapsulates the Actions menu in the Inventory results pane, covering import, re-import, export, and file-name/content verification helpers.
Functions:
- open()
- openNewFastAddRecordForm()
- optionsIsDisabled(array)
- optionsIsEnabled(array)
- optionsAreShown(array, isShown)
- import(specialOCLCWorldCatidentifier)
- openSingleReportImportModal()
- openReImportModal()
- fillImportFields(specialOCLCWorldCatidentifier)
- pressImportInModal(specialOCLCWorldCatidentifier, overlay, expandIdentifiers)
- verifySaveUUIDsFileName(actualName)
- verifySavedUUIDs(actualUUIDs, expectedUUIDs)
- verifySaveCQLQueryFileName(actualName)
- verifySaveCQLQuery(actualQuery, locationId, kw, lang)
- verifyInstancesMARCFileName(actualName)
- verifyInstancesMARC(actualIDs, expectedIDs)
- actionsIsAbsent()
- importLoc(specialLOCidentifier)
- overlayLoc(specialLOCidentifier, expandIdentifiers)
- close()
