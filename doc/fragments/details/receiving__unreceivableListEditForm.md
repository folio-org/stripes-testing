# `cypress/support/fragments/receiving/unreceivableListEditForm.js`

Encapsulates the Unreceivable pieces list edit form (for marking pieces as expected/unreceivable).
Functions:
- `waitLoading(ms)` waits for the unreceivable-list form
- `checkButtonsConditions(fields)` asserts button conditions
- `verifyFormView({polNumber, titleName})` asserts form structure and column headers
- `expectAll({expectSaved})` selects all pieces and clicks Expect
- `clickUnreceivingItemCheckbox({rowIndex, checked})` toggles a row's checked checkbox
- `fillInCommentField({comment, rowIndex})` fills a row's comment field
- `clickCancelButton()` cancels the form
- `clickExpectButton({expectSaved})` clicks Expect and asserts the success callout
