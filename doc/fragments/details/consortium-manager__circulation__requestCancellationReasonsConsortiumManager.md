# `cypress/support/fragments/consortium-manager/circulation/requestCancellationReasonsConsortiumManager.js`

Encapsulates Request Cancellation Reasons settings within Consortium Manager circulation settings. Delegates most behavior to `ConsortiaControlledVocabularyPaneset` / `ConsortiumManagerApp`.
Functions:
- `createViaApi(reason)` create a request cancellation reason via API
- `deleteViaApi(reason)` delete a request cancellation reason via API
- `waitLoading()` waits for the controlled-vocabulary pane titled "Request cancellation reasons" to load (delegates to `ConsortiaControlledVocabularyPaneset.waitLoading`)
- `choose()` navigates to "Request cancellation reasons" via `ConsortiumManagerApp.chooseSecondMenuItem` and verifies the MultiColumnList headers (Cancel reason, Description (internal), Description (public), Member libraries, Actions)
