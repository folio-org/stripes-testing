# `cypress/support/fragments/orders/orderLines.js`

Encapsulates the Order Lines (POL) results list, filters pane, the POL creation/edit form (huge collection of fixed-scenario fill-in helpers for every order-format/fund/location/currency combination used across specs), fund distribution and location editing, donors, version history, and API helpers (very large file — 249 default-export methods, grouped by area below). Many scenario-filler names carry source typos, preserved verbatim.

Functions:

Core / search & navigation:
- `waitLoading(ms=6000)` waits for the filters and results panes
- `waitResultsListLoading()` waits for the order-line list's loading state via `MultiColumnListHelper`
- `searchByParameter(parameter, value)` selects a search index and submits a search value
- `clearSearchField()` clears the search input via raw selector
- `resetFilters()` / `resetFiltersIfActive()` click "Reset all" (unconditionally / only when enabled)
- `selectOrders()` clicks the "Orders" tab button in the filters pane
- `clickOnOrderLines()` clicks the "Order lines" tab button
- `closeThirdPane()` closes the order-details third pane via its close icon
- `closePOLEditForm()` clicks the POL edit-form's close icon
- `selectreceivedTitleName(title)` clicks a title link in the receiving-results pane
- `backToEditingOrder()` clicks "back to PO"
- `viewPO()` Actions > "View PO"
- `getSearchParamsMap(orderNumber, currentDate)` builds a Map of PO number/Keyword/Date-created search values
- `checkPoSearch(searchParamsMap, orderNumber)` iterates that map, searching and asserting results, resetting filters between

Results list / assertions:
- `selectOrderline(POlinenumber)` clicks a POL link in the results pane
- `selectOrderLineByIndex(rowIndex=0)` opens a results row by index, returns `OrderLineDetails`
- `selectOrderLineByPolNumber(poLineNumber)` searches by keyword then opens that POL, returns `OrderLineDetails`
- `verifyOrderLineInResultsList(POlinenumber)` / `verifyPOlineListIncludesLink(POlinenumber)` assert a POL link exists in results (two equivalent implementations)
- `checkOrderLineFilterInList(orderLineNumber)` asserts a POL link exists in the order-line list
- `assertOrderLineAbsent(orderLineNumber)` asserts a POL link is absent
- `checkOrderlineSearchResults({poLineNumber, title})` asserts row-0's POL-number and/or title cell content
- `assertResultsCount(expectedCount)` asserts the results-pane "N records found" subtitle
- `assertOrderLinesResults(rowsConfig)` asserts result-row cell content then the row count
- `assertTitlesInResults(titles=[])` / `verifyTitlesAbsentInResults(titles=[])` assert given titles are present/absent in results
- `assertNoFiltersApplied()` asserts the choose-a-filter message is shown
- `verifyNoResultsMessage()` / `verifyNoResultsFoundMessage()` assert the "no results" message (two variants/messages)
- `verifySearchCriteriaMessage()` asserts the "Enter search criteria to start search" subtitle
- `assertResultsActionIsDisabled(actionButtonName, expectedDisabledState=true)` opens the results Actions menu and asserts a named action's disabled state
- `sortOrderLinesBy(columnName)` sorts the results list via `MultiColumnListHelper`

Filters:
- `assertResetAllButtonState({disabled})` asserts the "Reset all" button's disabled state via `FiltersPaneHelper`
- `expandFilterAccordion(filterLabel)` / `clearAllFilters(filterLabel)` / `clearFilter(filterLabel)` expand/clear filters via `FiltersPaneHelper`
- `filterByDateRange(filterLabel, {from, to})` / `filterByCheckboxOptions(filterLabel, options=[])` / `filterByMultiSelectOptions(filterLabel, options=[])` generic filter actions via `FiltersPaneHelper`
- `filterByRush(options)` / `filterByFundCodes(codes=[])` / `filterByTags(tags=[])` / `filterByOrderFormats(formatLabels=[])` / `filterBySubscriptionFrom({from, to})` convenience wrappers over the generic filter actions
- `filterByCreatedBy(userName)` / `filterByUpdatedBy(userName)` expand the respective accordion, open the find-user plugin, select a user
- `removeMultiSelectChips(filterLabel, values=[])` removes chips from a multi-select filter
- `verifyDonorFilterAccordionExpanded(expanded=true)` / `expandDonorFilter()` / `verifyDonorFilterValues(values=[])` / `clickDonorLookUp()` / `filterByDonors(names=[])` donor-filter accordion state, values, and selection via `SelectDonorModal`
- `filterByVendor(vendor)` expands the vendor filter and selects via `SelectOrganizationModal`
- `verifyLinkedPackagePolFilterAccordionExpanded(expanded=true)` / `expandLinkedPackagePolFilter()` / `verifyLinkedPackagePolFilterValue(value='')` / `clickLinkedPackagePolLookUp()` linked-package-POL filter state and lookup trigger
- `assertMultiSelectFilterValues` / `assertMultiSelectFilterOptions` / `assertCheckboxFilterValues` bound `FiltersPaneHelper` builder functions (properties, not declared methods)
- `assertFundCodeFilterValues(expectedValues, options={})` / `assertFundCodeFilterOptions(expectedOptions, options={})` fund-code-specific wrappers over the bound builders
- `selectStatusInSearchOrderLine(orderStatus)` opens the receipt-status accordion and checks a named status checkbox
- `selectFilterMainLibraryLocationsPOL()` / `selectFilterFundCodeUSHISTPOL()` / `selectFilterOrderFormatPhysicalResourcePOL()` / `selectFilterVendorPOL(invoice)` / `selectFilterNoInRushPOL()` / `selectFilterOngoingPaymentStatus()` fixed-value POL filter shortcuts
- `selectLocationInFilters(locationName, options={})` / `selectMultipleLocationsInFilters(locationNames)` open the location filter's look-up and select one/many locations via `SelectLocationModal`

POL creation / edit — generic helpers:
- `addPOLine()` PO-listing Actions > "Add PO line"
- `selectPOLInOrder(index=0)` clicks a PO-listing row by index
- `editPOLInOrder()` opens the POL-details Actions menu and clicks "Edit"
- `fillPolByLinkTitle(instanceTitle)` opens title look-up and selects an instance via `SelectInstanceModal`
- `addAcquisitionMethod(method)` / `addOrderFormat(format)` / `fillPhysicalUnitPrice(price)` / `fillPhysicalUnitQuantity(quantity)` / `addCreateInventory(inventory)` / `addMaterialType(type)` individual POL-form field setters
- `addHolding(location, quantity=quantityPhysical)` clicks "Add location" then delegates to `selectLocation`
- `selectLocation(location, quantity)` opens the holdings dropdown, selects a location option, fills physical quantity
- `addPolToOrder({title, method, format, price, quantity, inventory, location, materialType}, shouldSave=true)` composes the above setters into one full POL fill, optionally saving via `savePol`
- `savePol()` saves and asserts the POL form pane is gone
- `createPOLineViaUi(instanceTitle, locationName, physicalPrice, physicalQuantity)` fills title, "Other" format, deposository method, workflow, cost, and location, then saves
- `changePhysicalUnitPrice(unitPrice)` updates the physical-price field
- `fillPOLineDetails({receiptStatus})` chooses a receipt-status option and asserts it
- `setPhysicalQuantity({quantity, index=0, changeQuantity=true})` / `setElectronicQuantity(quantity)` set and assert a location's quantity field
- `openCreateHoldingForLocation()` clicks "Add location" > "Create new holdings for location", returns `SelectLocationModal`
- `fillTitleInPOLine(title)` / `checkTitle(title)` fill / assert the POL title field
- `fillCostDetailsForElectronicOrderType(electronicPrice, quantity)` / `fillCostDetailsForPhysicalOrderType(physicalPrice, quantity)` fill electronic/physical cost fields
- `setExchangeRate(exchangeRate, {clickCheckbox=true})` / `selectCurrency(currency)` set the exchange-rate field / choose a currency
- `changePaymentStatus(paymantStatus)` chooses a payment-status option
- `claimingActiveAndSetInterval(interval)` / `claimingActive()` / `checkClaimingIntervalInPOL(claimingInterval)` toggle claiming-active and set/assert its interval
- `save()` / `submitOrderLine()` internal save helpers also exposed on the default export: click "Save & close" (with a short wait) / dismiss the "line is not unique" confirmation modal if it appears

POL creation — fixed scenario fillers (each fills a specific order-format/fund/location/currency combination end-to-end, then saves and calls `submitOrderLine`):
- `POLineInfodorPhysicalMaterial(orderLineTitleName)`, `POLineInfodorPhysicalMaterialForRecieve(orderLineTitleName)`, `POLineInfodorPhysicalMaterialWithLocation(orderLineTitleName, institutionId)` — physical-resource POLs with a title, with a receive-ready quantity of 1, and with an explicit location look-up (method names carry an "Infodor" typo in source)
- `POLineInfoWithReceiptNotRequiredStatus(institutionId)` / `POLineInfoWithReceiptNotRequiredStatuswithSelectLocation(locationName)` / `POLineInfoEditWithPendingReceiptStatus()` physical-resource POLs with "Receipt not required" / "Pending" receipt status
- `POLineInfodorPhysicalMaterialWithFund(orderLineTitleName, fund)` / `POLineInfodorOtherMaterialWithFund(orderLineTitleName, fund)` / `POLineInfoforElectronicResource(orderLineTitleName, fund)` physical/other/electronic POLs with a fund distribution
- `rolloverPOLineInfoforPhysicalMaterialWithFund(fund, unitPrice, quantity, value, institutionId)`, `rolloverPOLineInfoforPhysicalMaterialWithFundInPercents(...)`, `rolloverPOLineInfoForPhysicalMaterialWithFundAndExpClass(fund, expClass, unitPrice, quantity, value, institutionId)`, `rolloverPOLineInfoforPhysicalMaterialWith2Funds(firstFund, unitPrice, quantity, firstFundValue, secondFund, secondFundValueInPercentage, institutionId)`, `rolloverPOLineInfoforPhysicalMaterialWith2FundsInPercents(..., location)`, `rolloverPOLineInfoforElectronicResourceWithFund(orderLineTitleName, fund, unitPrice, quantity, value)` rollover-test POL fillers with amount/percent fund distribution variants
- `binderyActivePhysicalPOLineInfo(fund, resource, unitPrice, quantity, value, institutionId)` / `binderyIsNotActiveForElectronicPOLineInfo(fund, resource, unitPrice, quantity, value, institutionId)` fill a POL asserting the "Bindery active" checkbox's enabled/disabled state and available order-format options
- `checkBinderyActiveStatus(status)` asserts the "Bindery active" checkbox's checked state
- `fillInPOLineInfoforPEMIXWithFund(fund, unitPrice, quantity, value, institutionId)` / `fillInPOLineInfoforOtherWithFund(fund, unitPrice, quantity, value, location)` / `fillInPOLineInfoForElectronicWithFund(fund, unitPrice, quantity, value, location)` / `fillInPOLineInfoForElectronicWithThreeFunds(fund, unitPrice, quantity, value, location)` / `fillInPOLineInfoWithFund(fund)` P/E-mix, Other, and Electronic POLs with one fund distribution
- `fillInPOLineInfoViaUi(title=orderLineTitle)` fills a P/E-mix POL and asserts cost fields before saving
- `fillInPOLineInfoForExport(AUMethod)` / `fillInPOLineInfoForExportWithLocation(AUMethod, location)` / `fillInPOLineInfoForExportWithLocationAndAccountNumber(AUMethod, location, accountNumber)` / `fillInPOLineInfoForExportWithLocationForPhysicalResource(AUMethod, location, quantity)` POLs built for CSV-export scenarios with a given acquisition method
- `fillInPOLineInfoForPhysicalResourceWithPaymentNotRequired(fund, unitPrice, quantity, value, location)` physical POL with "Payment not required" status and a fund
- `fillInPOLineInfoforPhysicalMaterialWithFundAndEC(fund, unitPrice, quantity, expenseClass, value, location)` / `fillInPOLineInfoforPhysicalMaterialWithFundWithoutECAndCheckRequiredField(fund, unitPrice, quantity, value, location)` physical POL with a fund + expense class, or asserting the expense-class "Required!" error when omitted
- `fillInPOLineInfoWithLocationForPEMIXResource(accountNumber, AUMethod, institutionName, quantity)` P/E-mix POL with an account number and location
- `fillPolWithEuroCurrency(fund, unitPrice, quantity, location)` / `fillPolWithPLNCurrency(fund, unitPrice, quantity, location)` / `POLWithDifferntCurrency(fund, unitPrice, quantity, value, location, currency, currencyLogo, exchangeRate)` physical POLs in a non-default currency, with a custom exchange rate for the last (typo "Differnt" in source)
- `addReceivingNoteToItemDetailsAndSave()` fills the receiving-note textarea and saves
- `editPOLineInfoAndChangeLocation(institutionName, quantity)` deletes the existing location row, adds a new one, and saves
- `deleteButtonInOrderLineIsAbsent()` asserts the Delete action is absent from the POL Actions menu
- `editFundInPOL(fund, unitPrice, value)` edits an existing fund selection and value then saves

Fund distribution:
- `addFundToPOL(fund, value)` / `addSecondFundToPOLWithPersentrageValue(fund, value)` add a first/second fund-distribution row and save (typo "Persentrage" in source)
- `addFundToPOLWithoutSave(indexOfPreviusFund, fund, value, amountType=false)` / `addFundToPolInPercentsWithoutSave(fund, fundValue)` add a fund row without saving, as amount or percent
- `add2NewFundsToPol(firstFund, firstFundValue, secondFund, secondFundValueInPercentage)` / `addTwoFundsToPOLinPercent(fund, firstPercentValue, firstExpenseClass, secondExpenseClass, secondPercentValue)` add two fund-distribution rows and save
- `changeFundInPOL(fund)` / `changeFundInPOLWithoutSaveInPercents(indexOfPreviusFund, fund, value)` re-select an existing row's fund, with/without saving
- `changePercentsValueInFundDistribution(value)` sets a percent-type fund-distribution value
- `changeExpenseClassInPOLWithoutSave(indexOfPreviousExpenseClass, expenseClass)` re-selects an existing row's expense class
- `fillFundInPOLWithoutExpenseClass(fund)` selects a fund then clicks the expense-class field to trigger its required-field validation
- `deleteFundInPOL()` removes the fund row, saves, submits
- `deleteFundInPOLwithoutSave(index=0)` / `deleteFundsInPOL()` remove a fund row by index / remove the first fund row, via raw selector, without saving
- `clickAddFundDistributionButton()` clicks "Add fund distribution"
- `checkFundInPOL(fund)` asserts a fund link exists in the fund-distribution table
- `checkFundAndExpenseClassPopulated(fundInformation)` asserts fund/expense-class/value/amount cells in row 0
- `checkCurrencyInPOL()` asserts a "$" link exists in the fund-distribution table
- `selectFund(fundName)` clicks a fund link, stripping its `target` attribute first
- `selectCurrentEncumbrance(currentEncumbrance)` clicks a current-encumbrance link in the fund-distribution table
- `openPageCurrentEncumbranceInFund(fund, linkText)` / `openPageCurrentEncumbrance(fundText)` click an encumbrance link within a fund's row, via raw selector
- `checkCurrentEncumbranceIsBlank()` asserts the current-encumbrance cell shows no value or `$0.00`
- `checkLocationRestrictedErrorMessage()` asserts the "Location-restricted fund applied to invalid location" callout

Locations:
- `addLocationToPOLWithoutSave({index=0, location, physicalQuantity, electronicQuantity})` selects a location row's value and optionally fills its physical/electronic quantity, without saving
- `deleteLocationsInPOL(index=0)` removes a location row via raw selector
- `checkPhysicalQuantityInLocation(quantity)` / `checkElectronicQuantityInLocation(quantity)` assert the number of rendered physical/electronic quantity cells in the location section
- `checkQuantityPhysical(quantity)` / `checkQuantityElectronic(quantity)` assert the Cost-details accordion's quantity fields
- `verifyFieldWarningMessage()` asserts the locations-quantity mismatch warning and that the POL form pane is still open

Instance / inventory / package titles:
- `clickInstanceTitleLookup()` / `clickTitleLookUp()` open the title look-up trigger (two implementations; the second also waits for `SelectInstanceModal`)
- `selectRandomInstanceInTitleLookUP(instanceName, rowNumber=0)` / `selectInstanceInSelectInstanceModal(instanceName, rowNumber=0)` search the open instance modal and select a row (near-duplicate implementations)
- `checkConnectedInstance()` asserts a "Connected" link exists
- `fillInInvalidDataForPublicationDate()` fills "Invalid date" into the publication-date field
- `clickNotConnectionInfoButton()` clicks the item-details info icon
- `verifyRemoveInstanceConnectionModal(instanceTitle)` asserts the "Remove instance connection" modal's header/message/buttons
- `removeInstanceConnectionModal()` / `cancelRemoveInstanceConnectionModal()` confirm / cancel that modal
- `changeInstanceConnectionInActions()` Actions > "Change instance connection"
- `openInstance()` / `openInstanceInPOL(instanceTitle)` click the item-details Title link (raw selector / by link text)
- `openPageConnectedInstance()` clicks the "Connected" link via raw selector, stripping `target`
- `openLinkedInstance()` expands the "Linked instance" accordion and clicks its inventory link
- `preparePOLToPackage(titleName)` checks "isPackage" and fills the title field
- `submitMoveInChangeTitleModal()` / `submitCreateNewInChangeTitleModal(holdingsButton)` submit the "Change title" modal choosing Move / Create new (+ a Delete-Holdings confirmation), asserting the success callout
- `selectInstanceInPackageTitles(instanceTitle)` clicks a linked-instance link
- `expandPackageTitles()` expands the linked-instances accordion
- `varifyAddingInstanceTPackageTitle(instanceTitle, polNumber)` asserts the "title added to PO line" callout and the linked-instances link (typo in method name)
- `verifyPackageTitleExists(instanceTitle)` asserts a linked-instance link exists

Donors:
- `openDonorInformationSection()` expands the donors-information accordion
- `checkAddDonorButtomisActive()` asserts the "add donor" plugin button is enabled (typo "Buttom" in source)
- `addDonor(donorName)` / `addDonorAndCancel(donorName)` search and select a donor in the Add-donors modal, saving or closing without saving
- `deleteDonor(donorName)` removes a donor row via raw selector
- `checkEmptyDonorList()` asserts the donors-information empty-list message
- `checkDonorInformation(donors, {...})` / `checkDonorIsAbsent(donor)` assert donor name cells present/absent

Receiving / actions / version history:
- `receiveOrderLinesViaActions()` / `receiveOrderLineViaActions()` open the POL Actions menu and click "Receive" (two equivalent implementations)
- `openReceiving()` same, via the pane-header Actions button
- `cancelPOL()` Actions > Cancel > "Cancel order line"
- `cancelEditingPOL()` closes the new-line dialog
- `confirmCancelingPOLChanges()` confirms the cancel-editing-confirmation modal
- `deleteOrderLine({poLineNumber, checkDeleteSuccessMessage=false})` Actions > Delete, optionally asserting the `Delete <poLineNumber>?` modal and the deleted callout
- `checkCalloutMessageInEditedPOL(orderNumber, numberOfPOL)` asserts the "successfully updated" callout
- `addContributorToPOL()` adds a contributor via "Add contributor"
- `addNewNote()` adds a note via the notes-section create button
- `saveOrderLine()` asserts Save & close is enabled, saves, and submits
- `openVersionHistory()` opens the version-history pane, asserting listing/invoices/notes panes are hidden
- `checkVersionHistoryCard(date, textInformation)` asserts a version-history card's text
- `assertVersionHistoryCard({index=0, changedFields=[], eventDate, source})` / `verifyVersionsCount(count)` / `selectVersionHistoryCard(date)` / `closeVersionHistory()` delegate to `AcqVersionHistory` for the `'order-line'` entity type

Assertions on created POL / item details:
- `checkExistingPOLInOrderLinesList(POL)` asserts a POL cell exists in the results pane
- `checkCreatedPOLineResource(orderLineTitleName, recourceName, fund)` / `checkCreatedPOLineOtherResource(orderLineTitleName, fund)` / `checkCreatedPOLinePhysicalResource(orderLineTitleName, fund)` / `checkCreatedPOLineElectronicResource(orderLineTitleName, fund)` assert item-details/PO-line/fund fields for a created POL, with format-specific wrappers delegating to the first
- `checkPOLReceiptStatus(receiptStatus)` / `checkPOLReceivingWorkflow(receivingWorkflow)` assert those PO-line-info fields
- `checkCreateInventory()` asserts "Create inventory" in both physical and e-resource sections
- `checkCreatedInventoryInPhysicalRecourceDetails(value)` / `checkCreatedInventoryInElectronicRecourceDetails(value)` / `checkCreatedInventoryInOtherRecourceDetails(value)` assert "Create inventory" per resource-details accordion
- `checkPaymentStatusInPOL(paymentStatus)` asserts the Payment-status field
- `verifyOrderFieldContent(orderData)` asserts one named field's value
- `checkIsOrderCreatedWithDataFromImportedFile(orderData)` asserts a large set of item/cost/location/fund/contributor/product-ID fields against an imported-order data object
- `verifyProductIdentifier({productId, qualifier, productIdType}, rowIndex=0)` asserts product-ID-table cells for a row
- `verifyTextAbsentInItemDetails(text)` asserts given text is absent from the item-details section
- `verifyPOLDetailsIsOpened()` asserts the POL details pane header exists
- `verifyOrderTitle(title)` / `verifyOrderTitlePOL(title)` assert the Title field / pane-header text includes `title`
- `getAssignedPOLNumber()` returns the "POL number" key-value's text
- `checkErrorToastMessage(message)` asserts an error callout containing `message`

CSV / downloads:
- `checkDownloadedFile({fileName, expectedFields, content})` reads the latest (or named) downloaded CSV, asserts its headers include the expected export fields, and optionally asserts row content matches `content`

API:
- `getOrderLineViaApi(searchParams)` GET `orders/order-lines`, returns `poLines`
- `getOrderLineByIdViaApi(orderLineId)` GET one order line
- `createOrderLineViaApi(orderLine)` POST `orders/order-lines`
- `updateOrderLineViaApi(orderLine)` PUT updates an order line
- `deleteOrderLineViaApi(orderLineId, failOnStatusCode)` DELETE removes an order line
- `addPackageTitleViaApi({title, poLineId, instanceId})` POST `orders/titles`
- `assertFilterAccordions(labels = [])` assert filter accordions via FiltersPane helper
- `verifyPackageTitlesAccordionExists()` assert the linked instances (package titles) accordion exists
- `verifyPackageTitlesCount(count)` assert the package titles list row count

