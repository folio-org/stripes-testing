# `cypress/support/fragments/inventory/modals/updateOwnershipModal.js`

Encapsulates the "Update ownership" modal used to transfer item ownership to a different tenant/location in a consortial environment.
Functions:
- selectAffiliation(affiliation)
- selectHoldings(location)
- updateHoldings(tenant, location)
- validateAbilityToCreateNewHoldings(tenant)
- validateUpdateOwnershipModalView(tenant)
- validateLocationDropdown(location)
- `updateHoldingsWithNewLocation(tenant, locationName)` select the affiliation, choose "Create new holdings for location", pick the location and click Update
