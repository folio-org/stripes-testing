# `cypress/support/fragments/settings/dataImport/jobProfiles/jobProfiles.js`

Job profiles settings pane: search, create, and delete job profiles (inherits the shared results-pane helpers from `resultsPane.js`).  
Functions: `waitLoading()`, `expandActionsDropdown()`, `searchByName(name)`, `checkResultsPaneIsEmpty({isEmpty=true})`, `clearSearchField()`, `createNewJobProfile()`, `getJobProfilesViaApi(searchParams)`, `createJobProfileViaApi(jobProfile)`, `deleteJobProfileViaApi(profileId, ignoreErrors=true)`, `deleteJobProfileByNameViaApi(profileName)`, `verifyProfilesIsSortedInAlphabeticalOrder()`.
