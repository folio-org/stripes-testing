# `cypress/support/fragments/topMenuNavigation.js`

Encapsulates navigation between top-level FOLIO apps via the navigation bar (clicking app icons).

Functions:
- `navigateToApp(appName, subSection)` click an app icon in the top nav; optionally navigate to a sub-section
- `isAbsent()` assert the navigation bar is absent
- `openAppFromDropdown(appName, subSection)` open an app from the apps dropdown/hamburger menu
- `clickToGoHomeButton()` click the home/FOLIO logo button
- `verifyNavigationItemAbsentOnTheBar(appName)` assert an app icon is not shown in the nav bar
- `verifyAppButtonShown(appName, isShown)` assert an app button is visible or hidden
