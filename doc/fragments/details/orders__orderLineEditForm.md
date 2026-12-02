# `cypress/support/fragments/orders/orderLineEditForm.js`

Encapsulates the POL creation/edit form — item details, PO-line/ongoing/vendor/cost/fund-distribution/location/physical-resource sections (very large file). Also exports named field maps `orderLineFields`, `physicalResourceDetailsFields`, `eResourcesDetailsFields`, `vendorDetailsFields`.
Functions:
- `waitLoading(ms)` waits for the POL form
- `checkButtonsConditions(fields=[])` asserts conditions on named form buttons (Cancel, Save & close, Save & open order, Save & keep editing, Save & create another, Show hidden fields)
- `checkFieldsConditions({fields, section})` shared helper asserting field conditions within an arbitrary field map
- `checkItemDetailsSection(fields=[])` / `checkOrderLineDetailsSection(fields=[])` / `checkOngoingOrderInformationSection(fields=[])` / `checkCostDetailsSection(fields=[])` / `checkPhysicalResourceDetailsSection(fields=[])` / `checkEResourcesDetailsSection(fields=[])` assert field conditions within their respective section via `checkFieldsConditions`
- `assertOngoingOrderSectionAbsent()` asserts the ongoing-order section is absent
- `checkCostDetailsFieldsAbsent(labels=[])` asserts given cost-details labels are absent
- `checkNotAvailableInstanceData(fields=[])` asserts conditions on the disabled Title/Publication date/Publisher/Edition fields
- `checkLocationDetailsSection({rows=[]})` when `rows` is empty, asserts the blank location/quantity fields exist

Item details:
- `clickBinderyActiveCheckbox()` / `clickSuppressInstanceFromDiscoveryCheckbox()` / `clickMustAcknowledgeReceivingNoteCheckbox()` click the respective checkboxes
- `verifySuppressInstanceFromDiscoveryInfoPopover()` / `verifyReceivingWorkflowInfoPopover(message)` open an info icon and assert its popover content
- `setUserLimit(limit)` types into the user-limit field via raw selector
- `clickTitleLookUpButton()` opens the title look-up modal, waits for and returns `SelectInstanceModal`
- `fillItemDetailsTitle({instanceTitle})` uses the title look-up to search and select an instance by title
- `clickAddProductIdButton()` clicks "Add product ID and product ID type"
- `fillProductId({productId, productIdType, index=0, clickAddButton=false, checkProductIdType=true})` fills a product-ID row, optionally clicking Add first and asserting the selected type
- `fillItemDetails(itemDetails)` fills item-detail fields from a key/value map

PO line details:
- `fillPoLineDetails(poLineDetails)` fills acquisition method, order format, create-inventory, receiving workflow, material type, e-resource material type, claiming-active/-interval from a details object
- `clickActionsButton()` opens the form's Actions menu
- `clickShowHiddenFieldsAction()` clicks "Show hidden fields"
- `checkExchangeRateError(errorMessage, shouldExist=true)` asserts/negates an exchange-rate field error via raw selector
- `verifyAutomaticExportCheckboxDisabled()` asserts the automatic-export checkbox is disabled
- `clickAutomaticExportInfoIcon()` / `verifyAutomaticExportInfoPopover()` open and assert that checkbox's info popover
- `checkSelectOptions(selectField, expectedOptions)` focuses a select and asserts its option list

Ongoing / vendor:
- `fillOngoingOrderInformation({renewalNote})` fills the renewal-note field
- `fillVendorDetails(vendorDetails)` sets the vendor account number and/or adds reference-number rows
- `selectBlankAccountNumber()` / `checkAccountNumberIsBlank()` select/assert the blank account-number option
- `checkAccountNumberWarning(shouldHaveWarning=true)` asserts/negates the inactive-account warning
- `checkAccountNumberMarkedInactive()` / `checkAccountNumberSelected(value)` assert the account-number select's current option

Cost details:
- `fillCostDetails(costDetails)` fills/clicks cost-details fields from a key/value map

Locations:
- `clickLocationLookUpButton()` opens the location look-up modal, waits for and returns `SelectLocationModal`
- `fillLocationDetails(locationDetails)` fills location/quantity fields per location row
- `searchLocationByName({name, open=true, checkOptions=true})` filters the location dropdown and optionally asserts option names
- `clickAddLocationButton()` clicks "Add location"
- `clickCreateNewHoldingsButton({index=0})` clicks "Create new holdings for location", waits for and verifies `SelectLocationModal`
- `scrollToItemDetailsSection()` scrolls the form to the item-details section via a real wheel event
- `expandLocationDropdown(index=0)` / `checkLocationDropdownOptions(expectedLocations, {exactMatch=true})` / `selectLocationFromDropdown(locationName)` open, assert, and choose from the location dropdown
- `checkIsLocationRequired(shouldHaveWarning=true)` asserts/negates the location-required error
- `checkLocationsSection(fields=[])` asserts conditions on named location sub-fields (by label/index)
- `checkReceivingRecordsMessage(isPresent=true)` asserts/negates the receiving-records informational message
- `checkLocationIsNonEditable({locationName, index=0})` asserts a location row's value, missing Selection, and disabled delete button
- `clickEditInReceivingLink()` clicks "Edit in receiving"
- `checkLocationSelected({location, index=0})` asserts a location row's selected value and delete-button presence
- `checkLocationsSectionIsEmpty()` asserts no location rows exist
- `expandHoldingsDropdown(index=0)` opens a location row's holdings dropdown
- `removeLocationByIndex(index=0)` / `clearLocationSelection(index=0)` delete a location row / clear its selection
- `checkFundRestrictionErrorToastPresent()` / `checkFundRestrictionErrorToastAbsent()` assert/negate the location-restricted-fund callout

Fund distribution:
- `scrollToFundDistributionSection()` scrolls to the fund-distribution section
- `clickAddFundDistributionButton()` clicks "Add fund distribution"
- `addFundDistribution({fund, index, amount})` adds a row and fills fund + value
- `updateFundDistribution({fund, index})` scrolls to the section and re-selects a fund on an existing row
- `deleteFundDistribution({index=0})` removes a fund-distribution row
- `filterDropDownValue({label, option, open=true, index=0})` generic dropdown filter helper
- `selectFundDistributionDropDownValue(label, option, index=0)` / `selectFundDistribution(fund, index)` / `selectExpenseClass(expenseClass, index)` open a fund-distribution dropdown, filter, and select
- `expandFundIdDropdown(index=0)` / `expandExpenseClassDropdown(index=0)` open the Fund ID / Expense class dropdown for a row
- `verifyFundInDropdown(fundName, fundCode, isPresent=true)` asserts a fund option is present/absent
- `assertFundDistributionFund({fundName, fundCode, index=0})` asserts a row's selected fund value
- `selectFundFromOpenDropdown(fundName, fundCode)` selects a fund option from an already-open dropdown
- `setFundDistributionValue(value, index)` types a fund-distribution value (supports decimals)
- `checkPercentageAmountIsEqualTo100(shouldHaveWarning=true)` asserts/negates the 100%-distribution error
- `assertFundDistributionSectionEmpty()` asserts zero fund-distribution rows
- `checkRemainingAmountToBeDistributed(remainingAmount)` asserts the remaining-amount message via `OrderStates`
- `checkFundDistributionSection(fields=[])` asserts conditions on named fund-distribution sub-fields (by label/index)
- `expandAccordion(label)` expands a named accordion
- `checkValidatorError({locationDetails})` asserts a location field's validation error message

Receipt status:
- `selectBlankReceiptStatus()` selects the blank receipt-status option

Cancel / save / close:
- `clickCancelButton(shouldModalExist=false, {waitMs=20000})` clicks Cancel, asserting the form is gone unless a confirmation modal is expected
- `assertFormClosed()` / `verifyOrderLineEditFormClosed()` assert the form is absent (two equivalent methods)
- `verifyBlankFormDisplayed()` asserts a blank/loading form with its close button
- `closeBlankForm()` clicks that close button
- `clickSaveButton({orderLineCreated=false, orderLineUpdated=true})` clicks "Save & close", optionally asserting the created/updated callout
- `clickSaveAndCloseButton()` clicks "Save & close" via a real click (re-triggers field validation)
- `cancelWithUnsavedChanges({keepEditing=false, waitMs})` cancels with unsaved changes and handles the "Are you sure?" modal
- `clickSaveAndKeepEditingButton({isSaved=true, orderLineCreated=false})` clicks "Save & keep editing", optionally asserting the created/updated callout
- `clickSaveAndOpenOrderButton({orderOpened=true, orderLineCreated=true})` clicks "Save & open order", optionally asserting the opened/created callouts
- `clickConfirmButton()` clicks "Confirm"
- `checkButtonsNotDisplayed(buttonsNotDisplayed=[])` asserts given named buttons are absent
- `checkRequiredFields(fields=[])` asserts a "Required!" error on named required fields (order format, acquisition method, expense class)
- `checkTemplateName(templateName)` assert the Template name key-value contains the name
- `fillOrderLineFields(orderLine)` fill the form sections from the order line object (item details, etc.)

