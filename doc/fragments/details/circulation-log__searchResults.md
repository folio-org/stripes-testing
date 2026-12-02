# `cypress/support/fragments/circulation-log/searchResults.js`

Fragment for the Circulation Log results table, handling cell link clicks, column presence checks, row action menus, and description due-date drift assertions.
Functions:
- clickOnCell(content, row)
- checkTableWithoutLinks()
- checkTableWithoutColumns(columns)
- chooseActionByRow(rowIndex, actionName)
- verifyActionIconBorder(rowIndex)
- checkDescriptionDueDateWithinDrift(rowIndex, expectedDescriptionDueDate, allowedDriftMinutes)
- verifyDescriptionContains(rowIndex, ...substrings)
- getBilledDate(rowIndex)
