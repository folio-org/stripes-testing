# `cypress/support/fragments/organizations/organizationsSearchAndFilter.js`

Encapsulates the Organizations search and filter pane.
Functions:
- `waitLoading()` waits for the search/filter pane
- `checkSearchAndFilterPaneExists()` asserts the pane is visible
- `searchByParameters(parameter, value)` performs a search
- `filterByIsDonor(isDonor)` filters by donor flag
- `filterByIsVendor(isVendor)` filters by vendor flag
- `filterByOrganizationStatus(status)` filters by org status
- `verifySearchAndFilterPane()` asserts pane structure
- `openCreatedByAccordion()` expands the Created by accordion
- `openUpdatedByAccordion()` expands the Updated by accordion
- `openDateUpdatedAccordion()` expands the Date updated accordion
- `resetFiltersIfActive()` resets all active filters
- `filterByCreator(userName)` filters by the creator username
- `filterByUpdater(userName)` filters by the updater username
- `filterByDateUpdated(startDate, endDate)` filters by date updated range
- `filterByCountry(country)` filters by country
- `filterByLanguage(language)` filters by language
- `filterByPaymentMethod(paymentMethod)` filters by payment method
