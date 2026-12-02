# `cypress/support/fragments/orders/modals/selectOrganizationModal.js`

Encapsulates the Select Organization modal used for vendor/donor selection in orders.
Functions:
- `verifyModalView()` asserts the modal is displayed
- `selectFromResultsList(rowNumber)` selects an organization by row index
- `findOrganization(organizationName)` searches and selects an organization
- `filterByOrganizationStatus(status)` filters results by organization status
- `selectOrganizations(organizationSearchValues, searchIndex)` selects multiple organizations
- `save()` confirms selection
- `closeModal()` closes without saving
- `verifyClosed()` asserts modal is absent
- `expandTypesAccordion()` expands the organization types accordion
- `openTypesDropdown()` opens the types multi-select dropdown
- `verifyTypesDropdownOptions(types)` asserts type options in the dropdown
- `selectOrganizationType(type)` selects an organization type filter
- `verifySelectedOrganizationType(type)` asserts a type chip is selected
- `verifyOrganizationInResultsList(organizationName)` asserts an org appears in results
- `selectOrganizationByName(organizationName)` clicks an org by name in results
- `verifyModalElements({ expandedFilters = [], collapsedFilters = [] })` assert the Organizations pane and expanded/collapsed filter accordions
