# `cypress/support/fragments/organizations/newOrganization.js`

Default organization data factories.
Functions:
- `getDefaultOrganization({id, isDonor, isVendor, accounts, claimingInterval})` returns a default org payload
- `createViaApi(organizationProperties)` POST creates an org via Okapi
Constants:
- `defaultUiOrganizations` default org form data for UI creation
- `specialOrganization` org with special characters in the name
- `defaultContact` default contact person object
- `defaultInterface` default interface object
