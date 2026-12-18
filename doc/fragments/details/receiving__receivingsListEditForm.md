# `cypress/support/fragments/receiving/receivingsListEditForm.js`

Encapsulates the bulk receiving list edit form for receiving multiple pieces at once.
Functions:
- `waitLoading(ms)` waits for the receive-list form
- `checkButtonsConditions(fields)` asserts button conditions
- `verifyFormView({polNumber, titleName, orderLineLocations, rowCount})` asserts form structure and column headers
- `receiveAll({receiveSaved})` selects all pieces and clicks Receive
- `checkReceivingItemFieldValue({fieldName, fieldValue, rowIndex, strictMode})` asserts a field value in a row
- `checkReceivingItemDetails({copyNumber, barcode, receivedLocation, holdingLocation, rowIndex})` asserts multiple fields for a piece row
- `fillReceivingFields({rowIndex, checked, comment, displayOnHolding, ...textFields})` fills text fields, comment, display-on-holding checkbox, and the row's checked checkbox
- `getRowIndexByHolding(holdingName)` returns the row index whose holding matches `holdingName`
- `selectHolding({holdingName, rowIndex})` selects a holding in a row's holding dropdown
- `clickCreateNewHoldingsButton({rowIndex})` opens the "Create new holdings for location" modal, returns `SelectLocationModal`
- `clickCancelButton()` cancels the form
- `clickReceiveButton({receiveSaved})` clicks Receive and asserts the success callout
