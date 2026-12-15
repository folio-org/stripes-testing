# `cypress/support/fragments/inventory/modals/inventoryInstanceSelectInstanceModal.js`

Encapsulates the "Select instance" plugin modal used to search for and select an existing instance record (e.g. for bound-with or relationship linking).
Functions:
- waitLoading()
- searchByHrId(instanceHrId)
- searchByTitle(title)
- selectInstance(rowNumber)
- verifyModalExists()
- verifySharedFacetExistsInFilter()
- verifyInstanceExistsInList(instanceTitle)
- verifyInstanceSearchResultsEmpty()
- close()
- verifyModalAbsent()
- clearDefaultFilter(accordionName)
- clearDefaultHeldbyFilter()
