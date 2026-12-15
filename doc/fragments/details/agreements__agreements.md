# `cypress/support/fragments/agreements/agreements.js`

Top-level Agreements list page actions and API helpers.

Functions:
- `waitLoading()` wait for list rows or "no results" message, and that the Agreements nav tab is active
- `defaultAgreement` default agreement payload object (active status, current fiscal-year start date)
- `defaultAgreementWithOrg({organizationId, organizationName})` build agreement payload with a linked organization/role
- `agreementWithLinkedUser(userId)` build agreement payload with a linked contact user
- `create(specialAgreement)` open Actions > New, fill and save a new agreement
- `createAndCheckFields(specialAgreement)` same as `create`, but also checks select-field options first
- `editAgreement()` open edit form for current agreement
- `deleteAgreement()` delete the current agreement (confirms twice)
- `switchToLocalKBSearch()` toggle local KB search mode
- `selectRecord(agreementTitle)` click an agreement row by title
- `agreementNotVisible(agreementTitle)` assert an agreement row is absent
- `checkAgreementPresented(name)` search by name and assert the row is present
- `checkControllingLicenseDisplayed()` assert controlling license section is visible
- `checkSwitchToLocalKbDisplayed()` assert local KB search link is visible (xpath, locale-independent)
- `addOrganization(organization)` link an organization + role to the agreement via search modal
- `createViaApi(agreement = defaultAgreement)` POST `erm/sas`
- `deleteViaApi(agreementId)` DELETE `erm/sas/:agreementId`
- `getIdViaApi(searchParams)` GET `erm/sas`, return first result's id
- `getLocalKBPackages(searchParams)` GET `erm/packages`
