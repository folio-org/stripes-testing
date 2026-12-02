# `cypress/support/fragments/organizations/modals/confirmDeleteOrganizationModal.js`

Encapsulates the Delete organization confirmation modal.
Functions:
- `waitLoading()` waits for the modal
- `isNotDisplayed()` asserts the modal is absent
- `verifyModalView(organizationName)` asserts the modal content includes the org name
- `clickCancel()` dismisses without deleting
- `clickDeleteButton()` confirms deletion
