# `cypress/support/fragments/orders/modals/selectDonorModal.js`

Encapsulates the Donor organization selection modal for POL donor assignment.
Functions:
- `waitLoading()` waits for the modal
- `selectDonors(names)` selects donors by name from the list
- `submitSelectedDonors()` confirms donor selection
- `assertSelectedDonors(count)` asserts the count of selected donors
- `assertModalClosed()` asserts the modal is no longer visible
- `assertDonorsListIncludes(names, options)` asserts specific donors appear in the list
