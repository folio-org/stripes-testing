# `cypress/support/fragments/linked-data/hubSearchResults.js`

Search-results list in the Linked Data Hub (Mareld) search pane.
Functions:
- `waitLoading()`
- `verifyNoSearchResults()`
- `verifyEnterSearchCriteriaMessage()`
- `verifyNumberOfFoundRecords(number)`
- `verifyResourceCalloutMessage(state)`
- `clickImportEditButton()`
- `verifyLoCSearchResultsByTitle({ title, source, actionButton='Import/Edit' })`
- `verifySearchResultsByTitle({ creator, title, language, source })`
- `clickEditButtonByTitle(title)`
- `openPreviewByTitle(hubID)`
