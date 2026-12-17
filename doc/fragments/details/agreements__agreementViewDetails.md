# `cypress/support/fragments/agreements/agreementViewDetails.js`

Encapsulates the Agreement detail view (read pane), including all accordion sections and their interactions.

Functions:
- `addNewNote()` click the "New" note button
- `deleteAgreementLine()` open agreement lines accordion, select first line, delete it, then delete the parent agreement (two-step confirmation flow distinct from `deletionOfAgreementLine`)
- `waitLoading()` wait for agreement detail view to load
- `waitLoadingWithExistingNote(title)` wait for agreement with specific note
- `gotoEdit()` click Edit in the actions menu
- `delete()` delete the agreement
- `clickCancelButton()` cancel the current action
- `openNotesSection()` / `expandNotesSection()` / `openInternalContactsSection()` / `openAgreementLineSection()` / `openOrganizationsSection()` / `openSupplementaryDocumentsSection()` / `openAgreementLinesSection()` expand accordion sections
- `createNote(specialNote, noteType)` create a note from the Notes section
- `clickOnNoteRecord()` / `clickOnNoteRecordByTitle(title)` / `clickOnNewButton()` / `clickOnAssignUnassignButton()` note interactions
- `checkNotesCount(notesCount)` / `verifyNotesCount(itemCount)` / `verifyNotesIsEmpty()` / `verifyNoteInList(noteTitle)` / `clickNoteInList(noteTitle)` notes assertions
- `verifyNoteShowMoreLink(specialNoteDetails)` / `verifyShortedNoteDetails(specialShortNoteDetails)` / `openNoteView(specialNote)` note detail view
- `clickAgreementLineRecordByTitle(title)` navigate to an agreement line
- `verifyAgreementLinesCount(itemCount)` / `verifyAgreementLinePresented(name)` agreement lines assertions
- `verifyOrganizationsCount(itemCount)` / `verifyInternalContactsCount(itemCount)` / `verifySupplementaryDocumentsCount(itemCount)` section counts
- `verifyOrganizationCardIsShown(organizationName)` assert org card is visible
- `specialNotePresented(noteTitle)` assert specific note exists
- `selectCurrentStatusInPackages()` / `selectPackageFromList(row)` / `addPackageToBusket()` / `openBusket()` / `createNewAgreementInBusket()` eHoldings basket workflow
- `newAgreementLine(orderLineNumber)` / `clickActionsForAgreementLines()` / `clickNewAgreementLine()` / `openAgreementLineFilter()` agreement line creation
- `agreementListClick(agreementName)` click an agreement in a list
- `openEHoldingsPackageFromAgreementLine(name, rowNumber)` navigate to eHoldings package
- `verifySpecialNotesRow({title, details, type})` / `verifyInternalContactsRow({username, email})` / `verifySupplementaryDocumentsRow({name, category, note, location, url})` / `verifySpecialAgreementLineRow({description})` / `verifyOrganizationsAccordion(exists)` row content assertions
- `verifyAgreementDetails(defaultAgreement)` / `verifyAgreementDetailsIsDisplayedByTitle(agreementTitle)` agreement field assertions
- `verifyLastUpdatedDate()` assert last updated date is visible/recent
- `deletionOfAgreementLine({openAccordion})` delete an agreement line
- `openLinkFromSupplementaryDocument(documentName)` / `downloadFileFromSupplementaryDocument(documentName)` supplementary document actions
- `assertAgreementLinesList(rows)` assert agreement lines table content
