# `cypress/support/fragments/bulk-edit/select-bulk-edit-profile-modal.js`

Encapsulates the "Select Bulk Edit Profile" modal.

Functions:
- `waitLoading(recordType)` wait for modal to appear
- `verifyProfilesFoundText()` / `verifyProfileNumberMatchesNumberInSettings(type)` count verification
- `verifyAllModalElements()` assert modal structure
- `selectProfile(profileName)` select a profile by name
- `closeModal()` close the modal
- `verifyProfileInTable(name, description, userObject)` assert a profile row
- `verifyProfileAbsentInTable(profileName)` assert profile is not in table
- `verifyProfilesSortedByName(sortOrder)` / `verifyProfilesSortedByUpdatedBy(sortOrder)` / `verifyProfilesSortedByUpdatedDate(sortOrder)` sort assertions
- `changeSortOrderByName()` / `changeSortOrderByUpdatedDate()` / `changeSortOrderByUpdatedBy()` sort actions
- `searchProfile(profileName)` search for a profile
- `verifyModalClosed(recordType)` assert modal is closed
