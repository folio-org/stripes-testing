# `cypress/support/fragments/settings/users/usersSettingsGeneral.js`

Generic "controlled vocabulary" settings pane helpers for the Users settings section (e.g. patron groups): verify a row's content, verify new/edit/delete buttons are hidden for read-only users, and verify nav list options.

Functions: `checkEntityInTable({name, description, ownerName})`, `checkEditDeleteNewButtonsNotDisplayed()`, `checkUserSectionOptionExists(option)`, `checkUserSectionOptionAbsent(option)`.
