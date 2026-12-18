# `cypress/support/fragments/bulk-edit/select-consortia-location-modal.js`

Encapsulates the location selection modal for consortia (ECS multi-tenant) bulk edit.

Functions:
- `scrollListOfResults(direction)` scroll results list
- `verifyLocationLookupModalElementsInCentralTenant()` assert modal elements in central tenant
- `expandSelectAffiliationAccordion()` expand affiliation filter
- `verifyTenantsInAffiliationDropdown(...tenants)` assert available tenants
- `selectTenantInAffiliationDropdown(tenantName)` select a tenant
- `selectLocation(locationName)` select a location
- `verifySelectLocationModalExists(isExist)` assert modal existence
- `searchLocation(locationName)` search for a location
