# `cypress/support/fragments/users/automatedAndManualPatronBlocks.js`

Test data for a patron with two automated patron blocks (lost items, items charged out) and three manual patron blocks (the last one is the newest). Used by the specs that check the order and the editing of the blocks.  
Functions: `addManualPatronBlockViaApi(description, user, { borrowing = true, renewals = true, requests = true })` (creates a manual block for the chosen actions), `getTestData(testId)` (names, messages, instances and service point; `testId` is the C-id used in the names), `createViaApi(testData, { staffPermissions })` (fills `testData.patron` and `testData.staffUser`; call `cy.getAdminToken()` first and log in inside `cy.then`), `deleteViaApi(testData)` (safe when `createViaApi` stopped halfway).
