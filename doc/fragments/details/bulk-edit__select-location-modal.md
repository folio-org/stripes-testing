# `cypress/support/fragments/bulk-edit/select-location-modal.js`

Encapsulates the standard location selection modal for bulk edit.

Functions:
- `waitLoading(locationType)` wait for modal to load (permanent/temporary)
- `verifySelectLocationModal()` assert modal elements
- `selectExistingHoldingsLocation(locationObject)` select an existing holdings location
- `fillInSelectLocationForm(institutionName, campusName, locationName)` fill institution/campus/location
