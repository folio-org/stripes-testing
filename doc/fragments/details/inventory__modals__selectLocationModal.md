# `cypress/support/fragments/inventory/modals/selectLocationModal.js`

Encapsulates the "Select locations" modal used to choose a target location when updating holdings ownership in a consortial environment.
Functions:
- search(name)
- selectLocation(action, holdingsHrid, firstMember, secondMember, locationName)
- close()
- validateSelectLocationModalView(tenant)
- validateUpdateOwnershipOfHoldings(holdingsHrid, firstMember, secondMember)
- validateSelectLocationModalExists()
- `pickLocation(locationName)` search for a location and select it in the modal list
