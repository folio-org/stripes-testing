# `cypress/support/fragments/organizations/organizationDetails.js`

Encapsulates the Organization details view pane.
Functions:
- `waitLoading(ms)` waits for the org details pane
- `organizationDetailsSectionIsAbsent()` asserts the details pane is not shown
- `addIntegration()` opens the add integration form
- `selectIntegration(integrationName)` selects an integration by name
- `checkOrganizationDetails(information)` asserts key/value fields in org details
