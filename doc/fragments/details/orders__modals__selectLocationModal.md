# `cypress/support/fragments/orders/modals/selectLocationModal.js`

Encapsulates the Location selection modal used in POL forms.
Functions:
- `waitLoading(ms)` waits for the modal
- `verifyModalView()` asserts modal structure
- `checkLocationsList(locationNames, {exactMatch})` asserts given location names appear in the results list (optionally asserting an exact row count)
- `clearSearchField()` clears the location search field
- `searchLocation(locationSearchValue)` searches for a location
- `selectLocation(locationSearchValue, {multiselect})` selects a location from results
- `selectLocationByHierarchy({institution, campus, library, location})` selects via hierarchical browse
- `closeModal()` closes the modal
- `selectMultipleLocations(locationSearchValues)` selects multiple locations in sequence
