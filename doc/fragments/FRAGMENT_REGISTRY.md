# Fragment Registry

> 664 fragments — 541 generated from `FRAGMENTS_DICTIONARY.md`, 123 added from source (signatures only, no per-function descriptions).
> Load this file to find the detail file for a fragment, then load only that file.
> Detail file naming: slashes replaced with `__`. To decode: strip `.md`, replace every `__` with `/`, prepend `cypress/support/fragments/`, append `.js`.
> example: details/data_import__job_profiles__newJobProfile.md transforms to `cypress/support/fragments/data_import/job_profiles/newJobProfile.js`

## (root)

details/acqVersionHistory.md -> Encapsulates the Version History panel shared across acquisition modules (Orders, Invoices, etc.)
details/app-paths.md -> URL path builder functions for deep-linking to specific user-related pages (loans, fee/fines, etc.)
details/appContextDropdown.md -> Encapsulates the app context dropdown menu (keyboard shortcuts, inventory-specific sub-menus, etc.)
details/filtersPane.md -> Generic, reusable filter pane utilities shared across modules
details/modals.md -> Generic helpers to dismiss or interact with any modal dialog that may appear during a test run
details/multiColumnList.md -> Generic helpers for interacting with Stripes `MultiColumnList` (table) components used across all FOLIO modules
details/quickMarcEditor.md -> Encapsulates the full QuickMARC editor UI used to create and edit MARC Bibliographic, Holdings, and Authority records
details/settingsMenu.md -> Provides constants for settings section paths and helper navigation functions for the Settings sidebar
details/tagsPane.md -> Fragment for Tags pane: openTagsPane, closeTagsPane, verifyTagsCount, verifyTagsPaneElements, fillInTagName, verifyAddTagOptionDisplayed...
details/topMenu.md -> Provides URL path constants for every top-level FOLIO app and helper methods to navigate directly to those paths via `cy.visit()`
details/topMenuNavigation.md -> Encapsulates navigation between top-level FOLIO apps via the navigation bar (clicking app icons)

## agreements

details/agreements__agreementLineInformation.md -> Encapsulates the Agreement Line detail view
details/agreements__agreementLines.md -> Encapsulates the Agreement Lines list page
details/agreements__agreements.md -> Top-level Agreements list page actions and API helpers
details/agreements__agreementViewDetails.md -> Encapsulates the Agreement detail view (read pane), including all accordion sections and their interactions
details/agreements__editAgreement.md -> Encapsulates the edit Agreement form
details/agreements__modals__deleteConfirmationModal.md -> Fragment for Agreements > Modals > Delete confirmation modal: waitLoading, confirmDeleteAgreementLine
details/agreements__modals__selectEHoldingsModal.md -> Encapsulates the "Select eHoldings resource" modal used within Agreements
details/agreements__newAgreement.md -> Encapsulates the new/create Agreement form
details/agreements__newAgreementLine.md -> Encapsulates the new Agreement Line form
details/agreements__searchAndFilterAgreementLines.md -> Encapsulates search and filter actions on the Agreement Lines list
details/agreements__searchAndFilterAgreements.md -> Encapsulates search and filter actions on the Agreements list

## bulk-edit

details/bulk-edit__bulk-edit-actions.md -> Encapsulates the Bulk Edit in-app edit form (actions accordion, row management, field updates)
details/bulk-edit__bulk-edit-files.md -> File name utilities and CSV content verification helpers for bulk edit download files
details/bulk-edit__bulk-edit-logs.md -> Encapsulates the Bulk Edit Logs tab (job history, filtering, downloading log files)
details/bulk-edit__bulk-edit-search-pane.md -> Encapsulates the Bulk Edit search/identifier panel (left side pane for upload/query entry)
details/bulk-edit__query-modal.md -> Encapsulates the Query Builder modal used in Bulk Edit and Lists apps
details/bulk-edit__select-bulk-edit-profile-modal.md -> Encapsulates the "Select Bulk Edit Profile" modal
details/bulk-edit__select-consortia-location-modal.md -> Encapsulates the location selection modal for consortia (ECS multi-tenant) bulk edit
details/bulk-edit__select-location-modal.md -> Encapsulates the standard location selection modal for bulk edit

## calendar

details/calendar__calendar-e2e-test-values.md -> Static test data (current/next month calendar, normal hours) for Calendar e2e tests
details/calendar__calendar-info-pane.md -> Encapsulates the Calendar detail/info pane (read-only view of a calendar)
details/calendar__calendar.md -> API and UI helpers for creating/deleting calendar records
details/calendar__create-calendar-form.md -> Encapsulates the calendar creation/editing form
details/calendar__modal-fragments.md -> Encapsulates calendar-specific confirmation modals (deletion, purge)
details/calendar__pane-actions.md -> Encapsulates the Calendar app pane actions (navigation, sort, record actions) for both the "All calendars" list and individual cal
details/calendar__sort-table.md -> Utilities for verifying sort order of the calendars table (by date or name properties)

## check-in-actions

details/check-in-actions__checkInActions.md -> Main fragment for the Check In screen, covering barcode entry, item check-in, backdate, session management, action-menu navigation
details/check-in-actions__checkInModal.md -> Fragment for the "Confirm check in" and "Check in notes" modals, including note-row content verification by column
details/check-in-actions__checkInPane.md -> Fragment for the check-in results list pane, verifying column content, in-house-use icons, and the empty-state message
details/check-in-actions__confirmItemInModal.md -> Fragment providing confirm/cancel helpers for several item-status modals (missing, in-transit, awaiting pickup, multipiece) encoun
details/check-in-actions__selectItemModal.md -> Fragment for the "Select item" modal in the check-in flow, used when a barcode matches multiple items

## check-out-actions

details/check-out-actions__check-out-actions.md -> Main fragment for the Check Out Actions screen, covering patron and item scanning, session management, proxy/acting-patron modals,
details/check-out-actions__checkOutModal.md -> Fragment for the "Confirm check out" and "Check out notes" modals, including note-row verification and modal message assertions
details/check-out-actions__selectItemModal.md -> Fragment for the "Select item" modal in the check-out flow, with pagination controls and records-count verification
details/check-out-actions__selectUser.md -> Fragment for the "Select User" lookup modal invoked during patron identification on the check-out screen

## checkin

details/checkin__modals__awaitingPickupForARequest.md -> Modal fragment for the "Awaiting pickup for a request" check-in status dialog, supporting both standard and precise-locator intera
details/checkin__modals__checkInClaimedReturnedItem.md -> Modal fragment for the "Check in claimed returned item" dialog, offering patron-returned and library-found resolution options
details/checkin__modals__checkInDeclareLostItem.md -> Modal fragment for the "Check in declared lost item?" confirmation dialog triggered when checking in a declared-lost item
details/checkin__modals__inTransit.md -> Modal fragment for the "In Transit" check-in status dialog, verifying routing messages and the Print Slip checkbox state
details/checkin__modals__multipieceCheckIn.md -> Modal fragment for the "Confirm multipiece check in" dialog, including helpers to build item property objects and verify piece cou
details/checkin__modals__routeForDeliveryRequest.md -> Modal fragment for the "Route for delivery request" dialog that appears when a checked-in item has a delivery request

## checkout

details/checkout__checkout.md -> Fragment for the Check Out screen supporting patron lookup by barcode, item checkout via UI and API (including override), and resu
details/checkout__modals__limitCheckOut.md -> Modal fragment for the "Item not checked out" limit-exceeded error dialog shown when a patron reaches a loan-count cap
details/checkout__modals__multipieceCheckOut.md -> Modal fragment for the "Confirm multipiece check out" dialog, verifying piece/missing-piece details and confirming or cancelling t

## circulation-log

details/circulation-log__searchPane.md -> Fragment for the Circulation Log search and filter pane, supporting barcode/description/date/service-point/loan-type filters, resu
details/circulation-log__searchResults.md -> Fragment for the Circulation Log results table, handling cell link clicks, column presence checks, row action menus, and descripti

## circulation

details/circulation__circulation-rules.md -> Fragment for the Circulation > Circulation Rules CodeMirror editor, supporting policy-rule authoring, hint interaction, validation
details/circulation__editStaffClips.md -> Fragment for the Circulation > Staff Slips settings page, supporting template editing with rich-text content, token insertion via 
details/circulation__fixedDueDateSchedules.md -> Fragment for the Circulation > Fixed Due Date Schedules settings page, covering schedule creation, editing, verification, and API CRUD
details/circulation__loan-policy.md -> Fragment for the Circulation > Loan Policies settings page, with form filling for loanability/renewals/holds periods and full API 
details/circulation__lost-item-fee-policy.md -> Fragment for the Circulation > Lost Item Fee Policies settings page, with UI form interactions and API create/delete operations
details/circulation__overdue-fine-policy.md -> Encapsulates Overdue Fine Policy settings (API-only helpers)
details/circulation__request-policy.md -> Fragment for the Circulation > Request Policies settings page, supporting form-based policy creation/editing, service-point restri

## claiming

details/claiming__claiming.md -> Fragment for the Acquisitions > Claiming pane, supporting piece search/filtering by title, parameter, location, and tags, multi-ro
details/claiming__index.md -> Barrel re-export file that exposes the `Claiming` namespace from `claiming.js`

## consortium-manager

details/consortium-manager__authorization-roles__compareRoles.md -> Encapsulates the Compare Roles view in Consortium Manager authorization settings
details/consortium-manager__circulation__requestCancellationReasonsConsortiumManager.md -> Encapsulates Request Cancellation Reasons settings within Consortium Manager circulation settings
details/consortium-manager__consortiaControlledVocabularyPaneset.md -> Encapsulates controlled vocabulary (CV) pane interactions within Consortium Manager settings (create, edit, delete CV entries)
details/consortium-manager__consortiumManagerApp.md -> Encapsulates the Consortium Manager main app page (app selection, navigation, member tenant switching)
details/consortium-manager__data-export__dataExportLogsConsortiumManager.md -> Fragment for Consortium manager > Data export > Data export logs consortium manager: verifySuccessExportResultCells...
details/consortium-manager__data-import__dataImportLogsConsortiumManager.md -> Fragment for Consortium manager > Data import > Data import logs consortium manager: waitLoading, verifyLogsFound, verifyDataImportPane...
details/consortium-manager__inventory__holdings-items__callNumberTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Holdings items > Call number types consortium manager
details/consortium-manager__inventory__holdings__holdingsNoteTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Holdings > Holdings note types consortium manager: createViaApi, deleteViaApi, choose
details/consortium-manager__inventory__holdings__holdingsSourcesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Holdings > Holdings sources consortium manager: createViaApi, deleteViaApi, choose
details/consortium-manager__inventory__holdings__holdingsTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Holdings > Holdings types consortium manager: createViaApi, deleteViaApi, choose
details/consortium-manager__inventory__instances-holdings-items__statisticalCodesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances holdings items > Statistical codes consortium manager: waitLoading...
details/consortium-manager__inventory__instances-holdings-items__statisticalCodeTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances holdings items > Statistical code types consortium manager: waitLoading, choose...
details/consortium-manager__inventory__instances-holdings-items__urlRelationshipConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances holdings items > URL relationship consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__alternativeTitleTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Alternative title types consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__classificationIdentifierTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Classification identifier types consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__contributorTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Contributor types consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__formatsConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Formats consortium manager: createViaApi, deleteViaApi, getFormatByNameAndTenant...
details/consortium-manager__inventory__instances__holdingsNoteTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Holdings note types consortium manager: createViaApi, deleteViaApi, choose
details/consortium-manager__inventory__instances__holdingsTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Holdings types consortium manager: createViaApi, deleteViaApi, choose
details/consortium-manager__inventory__instances__instanceNoteTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Instance note types consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__instanceStatusTypeConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Instance status type consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__modesOfIssuanceConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Modes of issuance consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__natureOfContentConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Nature of content consortium manager: getNatureOfContentByNameAndTenant...
details/consortium-manager__inventory__instances__resourceIdentifierTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Resource identifier types consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__resourceTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Resource types consortium manager: createViaApi, deleteViaApi...
details/consortium-manager__inventory__instances__subjectSourcesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Subject sources consortium manager: choose...
details/consortium-manager__inventory__instances__subjectTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Instances > Subject types consortium manager: choose...
details/consortium-manager__inventory__items__itemNoteTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Items > Item note types consortium manager: createViaApi, deleteViaApi, choose...
details/consortium-manager__inventory__items__loanTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Items > Loan types consortium manager: waitLoading, createViaApi, deleteViaApi, choose
details/consortium-manager__inventory__items__materialTypesConsortiumManager.md -> Fragment for Consortium manager > Inventory > Items > Material types consortium manager: waitLoading, createViaApi, deleteViaApi, choose
details/consortium-manager__modal__confirm-create.md -> Encapsulates the "Confirm member libraries" modal shown when creating/saving a controlled-vocabulary entry across member tenants in Consortium Manager
details/consortium-manager__modal__confirm-share.md -> Fragment for Consortium manager > Modal > Confirm share: waitLoadingConfirmShareToAll, waitLoadingConfirmShareToMemberLibraries, clickConfirm...
details/consortium-manager__modal__delete-cancel-reason.md -> Fragment for Consortium manager > Modal > Delete cancel reason: waitLoadingDeleteModal, clickCancel, clickDelete
details/consortium-manager__modal__select-members.md -> Encapsulates the "Select members" modal in Consortium Manager (choose which member tenants an action applies to)
details/consortium-manager__users__departmentsConsortiumManager.md -> Fragment for Consortium manager > Users > Departments consortium manager: createViaApi, upsertSharedViaApi, deleteViaApi, choose...
details/consortium-manager__users__patronGroupsConcortiumManager.md -> Fragment for Consortium manager > Users > Patron groups concortium manager: createViaApi, deleteViaApi, verifyGroupInTheList...
details/consortium-manager__users__patronGroupsConsortiumManager.md -> Fragment for Consortium manager > Users > Patron groups consortium manager: createViaApi, deleteViaApi, getPatronGroupByNameAndTenant...

## courses

details/courses__courses.md -> Encapsulates the Courses main list page (search, create, delete courses)
details/courses__coursesView.md -> Encapsulates the course detail view page (view/edit course metadata, manage reserves)

## dashboard

details/dashboard__dashboard.md -> Encapsulates the Dashboard main page (widget management, drag-and-drop)
details/dashboard__editWidget.md -> Encapsulates the edit-widget modal/form
details/dashboard__newWidget.md -> Encapsulates the new-widget selection form (choose widget type)
details/dashboard__widget.md -> Encapsulates a single Dashboard widget (display, actions)
details/dashboard__widgetForm.md -> Encapsulates widget configuration form fields (fill in, validate)

## data_import

details/data_import__dataImport.md -> Encapsulates the Data Import main landing page (file upload, job logs management, MARC file editing utilities)
details/data_import__dataImportAPI.md -> Encapsulates API layer for data import (detects split-file mode and uploads accordingly)
details/data_import__diFailureLog.md -> Logs job statuses and record errors of uploaded Data Import files when a test fails (read-only diagnostics)
details/data_import__job_profiles__jobProfileEdit.md -> Encapsulates the Data Import job profile edit form (rename, link/unlink action & match profiles)
details/data_import__job_profiles__jobProfiles.md -> Encapsulates the Data Import job profiles list (select profile to run import, search, create, manage)
details/data_import__job_profiles__jobProfileView.md -> Encapsulates the Data Import job profile detail view (view, edit, duplicate, delete, tags, linked profiles)
details/data_import__job_profiles__modalSelectProfile.md -> Encapsulates the Select Action/Match Profiles modal shown when linking profiles to a job profile
details/data_import__job_profiles__newJobProfile.md -> Encapsulates the new Data Import job profile creation form (fill fields, link profiles via API or UI)
details/data_import__logs__deleteDataImportLogsModal.md -> Encapsulates the "Delete data import logs?" confirmation modal
details/data_import__logs__fileDetails.md -> Encapsulates the data import job log file detail page (per-record results table and summary table)
details/data_import__logs__jsonScreenView.md -> Encapsulates the JSON screen view (tabbed raw record detail viewer) opened from import log results
details/data_import__logs__logs.md -> Encapsulates the Data Import job logs list on the main landing page (open file details, check status, pagination)
details/data_import__logs__logsViewAll.md -> Encapsulates the "View all logs" full-screen data import page (search, filter by errors/date/job profile/user/single-record-import
details/data_import__matchOnVRN.md -> Encapsulates end-to-end flow for testing Data Import matching on Vendor Reference Number (VRN) creates PO lines, mapping/action/ma
details/data_import__url-params.md -> Encapsulates query string builders for filtering data import job logs via the metadata-provider API

## data-export

details/data-export__dataExportLogs.md -> Encapsulates the Data Export main landing page (Jobs pane + Logs pane, file upload area)
details/data-export__dataExportResults.md -> Encapsulates export result row verification in the data export logs list
details/data-export__dataExportViewAllLogs.md -> Encapsulates the "View all logs" full-screen data export page with search, filter, and sort capabilities
details/data-export__exportFile.md -> Encapsulates core Data Export file upload, download, and API operations
details/data-export__exportJobProfile__exportJobProfiles.md -> Encapsulates the Data Export job profiles list in settings (search, create, delete, verify)
details/data-export__exportJobProfile__exportNewJobProfile.md -> Encapsulates the new data export job profile creation form
details/data-export__exportJobProfile__singleJobProfile.md -> Encapsulates the single data export job profile detail view (view, edit, duplicate, delete, lock)
details/data-export__exportMappingProfile__deleteFieldMappingProfile.md -> Encapsulates API-only deletion of field mapping profiles
details/data-export__exportMappingProfile__exportFieldMappingProfiles.md -> Encapsulates the field mapping profiles list in Data Export settings (search, create, verify, delete)
details/data-export__exportMappingProfile__exportNewFieldMappingProfile.md -> Encapsulates the new field mapping profile creation form (FOLIO record type checkboxes, transformations)
details/data-export__exportMappingProfile__modalSelectTransformations.md -> Encapsulates the Select Transformations modal used in field mapping profile configuration
details/data-export__exportMappingProfile__singleFieldMappingProfilePane.md -> Encapsulates the single field mapping profile detail view (view, edit, duplicate, delete)
details/data-export__selectJobProfile.md -> Encapsulates the job profile selection modal shown after file upload in Data Export
details/data-export__settingsDataExport.md -> Encapsulates the Data Export settings navigation/landing page

## dcb

details/dcb__dcb.md -> Encapsulates the DCB (Digital Circuit Breaker) integration settings page

## eholdings

details/eholdings__eholdingsConstants.md -> Exports shared constant objects (`FILTER_STATUSES`, `PACKAGE_TYPES`) used across eHoldings fragments; contains no interactive functions
details/eholdings__eHoldingsNewCustomPackage.md -> Encapsulates the new custom package creation/edit form in eHoldings
details/eholdings__eHoldingsNewCustomTitle.md -> Encapsulates the new custom title creation form in eHoldings
details/eholdings__eHoldingsPackage.md -> Encapsulates the eHoldings package detail/edit view including titles sub-list, tags, notes, proxy, and custom labels
details/eholdings__eHoldingsPackages.md -> Encapsulates the eHoldings packages search results list along with full CRUD API helpers for packages
details/eholdings__eHoldingsPackagesSearch.md -> Encapsulates the eHoldings packages search filter pane (content type, selection status, tags, access status types)
details/eholdings__eHoldingsPackageView.md -> Encapsulates the eHoldings package read-only detail view including export, agreements, notes, titles table, and pagination
details/eholdings__eHoldingsProviderEdit.md -> Encapsulates the eHoldings provider edit form, including proxy changes and unsaved-changes modal handling
details/eholdings__eHoldingsProviders.md -> Encapsulates the eHoldings providers search results list and the provider detail view interactions (packages sub-list, tags, accordions)
details/eholdings__eHoldingsProvidersSearch.md -> Encapsulates the eHoldings provider search pane, supporting search by provider name and by tags
details/eholdings__eHoldingsProviderView.md -> Encapsulates the eHoldings provider detail/read-only view pane
details/eholdings__eHoldingsResourceEdit.md -> Encapsulates the eHoldings resource edit form including custom coverage, embargo, proxy, custom URL, labels, and access status type
details/eholdings__eHoldingsResourceView.md -> Encapsulates the eHoldings resource (title-in-package) detail read-only view including holding status, coverage, proxy, agreements
details/eholdings__eHoldingsSearch.md -> Encapsulates the top-level eHoldings search panel with tab switching between Providers, Titles, and Packages results
details/eholdings__eHoldingsTitle.md -> Encapsulates the eHoldings title detail view including package filtering, resource navigation, and the "Add to custom package" modal
details/eholdings__eHoldingsTitles.md -> Encapsulates the eHoldings titles search results list along with API helpers for title creation, retrieval, and deletion
details/eholdings__eHoldingsTitlesSearch.md -> Encapsulates the eHoldings titles search pane with field-based search (subject, title, ISSN/ISBN, publisher) and filter accordions
details/eholdings__eHolgingsStates.md -> Exports a shared state/message string for eHoldings export callout verification; contains no interactive functions
details/eholdings__index.md -> Barrel re-export file that re-exports all named eHoldings fragment classes; contains no functions of its own
details/eholdings__modals__exportSettingsModal.md -> Encapsulates the "Export settings" modal for configuring and triggering eHoldings CSV exports
details/eholdings__modals__filterPackagesModal.md -> Encapsulates the "Filter packages" modal used to filter titles by package name and selection status within an eHoldings title view
details/eholdings__modals__filterTitlesModal.md -> Encapsulates the "Filter titles" modal used to search titles within an eHoldings package view
details/eholdings__modals__selectAgreementModal.md -> Encapsulates the "Select agreement" modal for linking an existing ERM agreement to an eHoldings resource or package

## erm-comparison

details/erm-comparison__ermComparison.md -> Encapsulates the ERM Comparisons module landing page (paneset)

## erm-usage

details/erm-usage__ermUsage.md -> Encapsulates the ERM Usage Data Providers (eUsage) module landing page with results list and reset-filters button

## exportManager

details/exportManager__exportDetails.md -> Encapsulates the Export Manager export job detail view pane
details/exportManager__exportManagerSearchPane.md -> Encapsulates the Export Manager search-and-filter pane with job list management, all filter accordions, and job detail view interactions
details/exportManager__exports.md -> Encapsulates API-layer helpers for the Export Manager `data-export-spring/jobs` endpoints (CRUD and intercepts)
details/exportManager__index.md -> Barrel re-export file for Export Manager fragments; contains no functions of its own

## finance

details/finance__budgets__budgetDetails.md -> UI fragment for the Budget detail pane, covering financial summary assertions, allocation/transfer actions, and the "View transact
details/finance__budgets__budgets.md -> API-layer fragment for Finance Budgets, providing CRUD operations and a composite helper to build/tear down full budget+fund+ledge
details/finance__fabrics__allocationTransaction.md -> Data class representing an Allocation transaction object for use in transaction assertions
details/finance__fabrics__creditTransaction.md -> Data class representing a Credit transaction object for use in transaction assertions
details/finance__fabrics__newTransaction.md -> Factory class that instantiates the correct transaction data object (Allocation, Credit, or Pending Payment) based on a type string
details/finance__fabrics__pendingTransaction.md -> Data class representing a Pending Payment transaction object for use in transaction assertions
details/finance__financeDetails.md -> Shared mixin providing common detail-pane assertions and navigation used by FiscalYearDetails, LedgerDetails, GroupDetails, and FundDetails
details/finance__financeHelper.md -> General-purpose Finance app helper providing search, navigation, filter utilities, and request interceptors shared across all Fina
details/finance__fiscalYears__fiscalYearDetails.md -> Fragment for the Fiscal Year detail pane, providing detail verification and navigation to child records
details/finance__fiscalYears__fiscalYears.md -> Fragment for the Fiscal Year list/search page plus its CRUD API commands and UI creation/edit actions
details/finance__fiscalYears__newFiscalYear.md -> Static data class providing the default fiscal year object shape used when creating fiscal years in UI tests
details/finance__funds__fundDetails.md -> Fragment for the Fund detail pane, providing structured assertions and navigation to budget/transaction sub-panes and the edit form
details/finance__funds__fundEditForm.md -> Fragment for the Fund edit/create form, providing field-filling, donor management, section toggling, and save/cancel actions
details/finance__funds__funds.md -> Comprehensive fragment for the Fund list/search page covering UI creation, budget management, transaction viewing, allocation/tran
details/finance__funds__newFund.md -> Static data object providing the default fund shape used when creating funds in UI tests
details/finance__groups__groupDetails.md -> Fragment for the Finance Group detail pane, adding fiscal year selector interaction and group-specific detail assertions
details/finance__groups__groups.md -> Fragment for the Finance Group list/search page, covering UI creation, fund assignment, filter operations, financial summary asser
details/finance__groups__newGroup.md -> Static data object providing the default group shape used when creating groups in UI tests
details/finance__index.md -> Re-exports all public finance fragments as named exports
details/finance__ledgers__batchEditBudget.md -> Fragment for the Ledger Batch Allocations feature, covering the batch allocation modal, inline budget editing (status, allocation,
details/finance__ledgers__ledgerDetails.md -> Fragment for the Ledger detail pane, providing structured assertions and navigation to rollover, export, group/fund sub-panes, and
details/finance__ledgers__ledgerEditForm.md -> Fragment for the Ledger create/edit form, providing field filling and save actions
details/finance__ledgers__ledgerRolloverDetails.md -> Fragment for the Ledger Rollover configuration form, providing structured field-filling, encumbrance row configuration, and rollov
details/finance__ledgers__ledgerRolloverInProgress.md -> Fragment for the Ledger Rollover In-Progress pane, providing progress status assertions and error link interactions
details/finance__ledgers__ledgerRollovers.md -> Fragment for the Ledger Rollover Logs results page, providing filter panel assertions, table content checks, CSV export triggering
details/finance__ledgers__ledgers.md -> Comprehensive fragment for the Ledger list/search page, covering UI creation, rollover execution (many variant methods), CSV expor
details/finance__ledgers__newLedger.md -> Static data class providing the default ledger object shape used when creating ledgers in UI tests
details/finance__modals__addBudgetModal.md -> Fragment for the Add/Edit Budget modal (used from the Fund detail pane), providing modal verification, field filling, and save/can
details/finance__modals__addDonorsModal.md -> Fragment for the Add Donors modal used within the Fund edit form, providing search, selection, and pagination interactions
details/finance__modals__addTransferModal.md -> Fragment for the Transfer/Allocation modal (used from budget and fund detail panes), providing field-filling, swap button, confirm
details/finance__modals__exportBudgetModal.md -> Fragment for the Export Settings modal triggered from the Ledger detail pane, providing modal verification and export button interactions
details/finance__modals__selectLocationsModal.md -> Fragment for Finance > Modals > Select locations modal: assertModalElements, assertAffiliationOptions, assertSelectedAffiliation...
details/finance__modals__unpaidInvoiceListModal.md -> Fragment for the Unpaid Invoice List modal that appears during ledger rollover when unpaid invoices are detected
details/finance__states.md -> Constants module exporting callout message strings and API error codes used across Finance fragment assertions
details/finance__transactions__index.md -> Re-export barrel for the transactions sub-module
details/finance__transactions__transactionDetails.md -> Fragment for the Transaction detail pane, providing field-level assertions, voided-amount indicator checks, and encumbrance API re
details/finance__transactions__transactions.md -> Fragment for the Finance Transactions list page, providing filtering, list assertions, pagination, sorting, and CRUD API commands 
details/finance__transfer__constants.md -> Constants module exporting the `TRANSFER_ACTIONS` object with transfer action label strings
details/finance__transfer__transfers.md -> API-layer fragment for Finance Transfers, providing default object construction and Okapi REST CRUD commands

## inventory

details/inventory__createPageTypeRequest.md -> Encapsulates the page-request creation flow launched from the Inventory item detail view, covering requester lookup, fulfillment, 
details/inventory__fastAddNewRecord.md -> Encapsulates the "New fast add record" form in Inventory for quickly creating a minimal instance + holdings + item record
details/inventory__filterItems.md -> Encapsulates the item-status filter panel and related item-list interactions in the Inventory search results pane
details/inventory__holdings__inventoryHoldings.md -> API-level helpers and UI accordion utilities for managing holdings records in Inventory, including CRUD operations via Okapi
details/inventory__holdingsMove__defaultInstanceHoldingItem.md -> Static data object providing default bodies for creating instance types, holdings sources, instances, holdings, material types, an
details/inventory__holdingsMove__inventoryInstancesMovement.md -> Encapsulates the two-pane holdings/item movement UI in Inventory, used for moving holdings or items between instances
details/inventory__holdingsRecordEdit.md -> Encapsulates the Holdings Record Edit form in Inventory, covering all fields: location, call number, notes, electronic access, tag
details/inventory__holdingsRecordView.md -> Encapsulates the Holdings Record View pane in Inventory, covering all display fields, electronic access, notes, receiving history,
details/inventory__index.md -> Re-exports the main Inventory fragment classes for convenient named imports by test files
details/inventory__instanceRecordEdit.md -> Encapsulates the Instance Record Edit form in Inventory for editing FOLIO and MARC-source instance records, covering all metadata 
details/inventory__instanceRecordView.md -> Encapsulates the Instance Record View detail pane in Inventory, providing comprehensive field verification, holdings/item navigati
details/inventory__instanceStates.md -> Provides regex patterns for success callout messages after saving instances, holdings, and items
details/inventory__inventoryActions.md -> Encapsulates the Actions menu in the Inventory results pane, covering import, re-import, export, and file-name/content verification helpers
details/inventory__inventoryEditMarcRecord.md -> Encapsulates the quickMARC editor pane for editing MARC bibliographic records from Inventory, supporting field-level add, delete, 
details/inventory__inventoryHotkeys.md -> Stores the keyboard shortcut key sequences used in the Inventory application for use in test automation
details/inventory__inventoryInstance.md -> The central Inventory instance detail fragment providing full UI interactions including holdings/item management, MARC linking, ta
details/inventory__inventoryInstances.md -> The main Inventory results pane fragment providing search, filtering, result selection, instance creation/import/export via UI and
details/inventory__inventoryKeyboardShortcuts.md -> Encapsulates interactions with the Inventory keyboard shortcuts modal and the application context dropdown menu
details/inventory__inventoryModals.md -> Encapsulates a generic selection modal (e.g., selected records) used in Inventory
details/inventory__inventoryNewHoldings.md -> Encapsulates the New Holdings form used to create a holdings record from the Inventory instance detail view
details/inventory__inventoryNewInstance.md -> Encapsulates the New Instance form in Inventory for creating FOLIO-source instance records with all supported field types
details/inventory__inventorySearchAndFilter.md -> Encapsulates the full Search & Filter pane in Inventory, covering all search modes (instances/holdings/items/browse), facet filter
details/inventory__inventorySteps.md -> Provides reusable composite steps for the Inventory MARC editor pane, including adding MARC holdings records and checking optimist
details/inventory__inventoryViewSource.md -> Encapsulates the MARC source view pane in Inventory, providing field content verification, row-level checks, linked-authority icon
details/inventory__item.md -> Utility factory for creating a minimal new item object with a random barcode and Available status
details/inventory__item__inventoryItems.md -> API-level helpers and UI actions for managing item records in Inventory, including CRUD via Okapi, status changes, and bound-with 
details/inventory__item__itemRecordEdit.md -> Encapsulates the Item Record Edit form in Inventory, covering barcode, notes, call number, statistical codes, location, electronic
details/inventory__item__itemRecordNew.md -> Encapsulates the new Item Record form (add item to holdings), including statistical code management, notes, electronic access, cal
details/inventory__item__itemRecordView.md -> Encapsulates the Item Record View detail pane in Inventory, providing all field assertions, note checks, circulation history, tag 
details/inventory__markItemAsMissing.md -> Encapsulates the "Mark as Missing" item action flow in Inventory, including API helpers for creating test items with various statu
details/inventory__markItemAsWithdrawn.md -> Encapsulates the "Mark as Withdrawn" item action in the Inventory item detail pane, including confirmation modal interactions
details/inventory__modals__confirmDeleteItemModal.md -> Encapsulates the "Confirm delete item" modal displayed before permanently deleting an item record
details/inventory__modals__inventoryInstanceSelectInstanceModal.md -> Encapsulates the "Select instance" plugin modal used to search for and select an existing instance record (e
details/inventory__modals__linkedToLocalAuthoritiesModal.md -> Encapsulates the "Linked to local authorities" warning modal shown when sharing an instance that has fields linked to local author
details/inventory__modals__newOrderModal.md -> Encapsulates the "Create order" modal launched from an Inventory instance to create a new purchase order
details/inventory__modals__selectLocationModal.md -> Encapsulates the "Select locations" modal used to choose a target location when updating holdings ownership in a consortial environment
details/inventory__modals__setRecordForDeletionModal.md -> Encapsulates the "Are you sure you want to set this record for deletion?" confirmation modal shown before marking a MARC instance 
details/inventory__modals__updateOwnershipModal.md -> Encapsulates the "Update ownership" modal used to transfer item ownership to a different tenant/location in a consortial environment
details/inventory__newInctanceHoldingsItem.md -> Helper fragment for creating a full instance—holdings—item stack via the FOLIO API using pre-defined default data objects
details/inventory__reImportModal.md -> Encapsulates the "Re-import" modal used to overlay an existing Inventory instance record from an external source
details/inventory__search__browseCallNumber.md -> Encapsulates the Browse inventory pane for call-number browse, including result verification, pagination, Shared accordion filteri
details/inventory__search__browseClassifications.md -> Encapsulates the Browse inventory pane for classification-number browse, including result verification, pagination, and API polling helpers
details/inventory__search__browseContributors.md -> Encapsulates the Browse inventory pane for contributor browse, including name-type filtering, result verification, authority icon 
details/inventory__search__browseSubjects.md -> Encapsulates the Browse inventory pane for subject browse, including subject-source/type filtering, authority icon checks, paginat
details/inventory__search__classificationBrowseCapture.md -> Fragment for Inventory > Search > Classification browse capture: register, getItems, getClickedId, setClickedId, getClickedTitle...
details/inventory__singleRecordImportModal.md -> Encapsulates the "Single record import" modal used to import a new instance from an external source such as OCLC or LoC
details/inventory__versionHistorySection.md -> Encapsulates the Version History side pane in Inventory, providing access to version cards, change modals, source links, and load-

## invoices

details/invoices__index.md -> Barrel re-export file that re-exports all main invoice fragment classes for use elsewhere in the test suite
details/invoices__invoiceEditForm.md -> Encapsulates the Invoice edit/create form in the FOLIO Invoices UI, including vendor selection, field population, and form submission
details/invoices__invoiceLineDetails.md -> Encapsulates the Invoice Line detail pane in the FOLIO Invoices UI, including fund distributions, related invoice lines, receiving
details/invoices__invoiceLineEditForm.md -> Encapsulates the Invoice Line edit/create form in the FOLIO Invoices UI, covering POL lookup, fund distributions, expense classes,
details/invoices__invoiceNewForm.md -> Encapsulates the "New Invoice" creation form in the FOLIO Invoices UI including vendor lookup and adjustment fields
details/invoices__invoices.md -> Main fragment for the FOLIO Invoices list and detail UI, providing API helpers, UI creation flows, search/filter interactions, and
details/invoices__invoiceStates.md -> Exports string constants for invoice-related callout/error messages and a few parameterized message-builder functions
details/invoices__invoiceStorageSettings.md -> Provides API-level helpers for reading and managing invoice storage settings via Okapi
details/invoices__invoiceView.md -> Encapsulates the Invoice detail pane in the FOLIO Invoices UI, covering invoice lines, fund distributions, adjustments, actions, a
details/invoices__modal__approveInvoiceModal.md -> Encapsulates the "Approve / Approve & pay invoice" confirmation modal in the FOLIO Invoices UI
details/invoices__modal__cancelInvoiceModal.md -> Encapsulates the "Cancel invoice" confirmation modal in the FOLIO Invoices UI
details/invoices__modal__confirmManualExportModal.md -> Encapsulates the "Run manual export" confirmation modal in the FOLIO voucher-export workflow
details/invoices__modal__deleteInvoiceLineModal.md -> Encapsulates the "Delete invoice line?" confirmation modal in the FOLIO Invoices UI
details/invoices__modal__differentCurrencyConfirmationModal.md -> Encapsulates the currency-mismatch "Confirmation" modal shown when adding POLs in a different currency to an invoice
details/invoices__modal__duplicateInvoiceModal.md -> Encapsulates the "Duplicate invoice?" confirmation modal in the FOLIO Invoices UI
details/invoices__modal__exportResultsCSVModal.md -> Encapsulates the "Export settings" modal for exporting invoices and invoice lines to CSV in the FOLIO Invoices UI
details/invoices__modal__payInvoiceModal.md -> Encapsulates the "Pay invoice" confirmation modal in the FOLIO Invoices UI
details/invoices__modal__selectOrderLinesModal.md -> Encapsulates the "Select order lines" plugin modal used when linking POLs to invoice lines, including search, filters, and multi-select
details/invoices__modal__selectUser.md -> Encapsulates the "Select User" lookup modal used when filtering invoices by the created-by user
details/invoices__modal__updatePOLinePaymentStatusModal.md -> Encapsulates the "Update order status" modal that appears when cancelling or approving/paying an invoice against a prior fiscal year
details/invoices__newBatchGroup.md -> Provides a default batch-group data fixture for use in invoice settings tests
details/invoices__newInvoice.md -> Provides a default invoice data fixture (using DateTools and FinanceHelper) for use in invoice tests
details/invoices__newInvoiceLine.md -> Provides a default invoice-line data fixture for use in invoice tests
details/invoices__settingsInvoices.md -> Encapsulates the FOLIO Invoices settings pages: Approvals, Adjustments, Batch groups, Batch group configuration, and Voucher number
details/invoices__vendorAddress.md -> Provides a default vendor address data fixture for use in invoice tests
details/invoices__voucherExportForm.md -> Encapsulates the Voucher Export pane in FOLIO Invoices settings, covering batch-group selection, manual export, table verification
details/invoices__vouchers.md -> Provides API-level helpers for reading and deleting vouchers and voucher lines via Okapi
details/invoices__voucherView.md -> Fragment for Invoices > Voucher view: waitLoading, checkVoucherDetails, checkVoucherLineColumnItem, checkVoucherLinesTableContent...

## licenses

details/licenses__licenses.md -> Encapsulates the FOLIO Licenses list pane, supporting license creation, search result verification, and record selection
details/licenses__modal__assign-unassign-licenses.md -> Encapsulates the "Select license" lookup modal used when assigning or unassigning licenses in the FOLIO ERM / Agreements UI
details/licenses__newLicense.md -> Encapsulates the "New License" creation form in the FOLIO Licenses UI, including API creation and notes-section helpers
details/licenses__searchAndFilterLicenses.md -> Encapsulates the search and filter pane for the FOLIO Licenses list view

## linked-data

details/linked-data__advancedSearch.md -> Advanced-search form in the Linked Data (Mareld) editor
details/linked-data__assignAuthorityHubModal.md -> Modal for assigning an authority hub record in the Linked Data editor (no exported functions data/modal object only)
details/linked-data__closeResourceModal.md -> "Close resource" confirmation modal in the Linked Data editor
details/linked-data__comparisonForm.md -> Instance-comparison form for choosing between Work and Instance records in Linked Data
details/linked-data__editHubPage.md -> Edit-hub page for creating/updating a Linked Data hub record
details/linked-data__editResource.md -> Edit-resource page for editing a Linked Data work or instance record
details/linked-data__hubSearchResults.md -> Search-results list in the Linked Data Hub (Mareld) search pane
details/linked-data__instanceProfileModal.md -> Instance-profile selection modal in the Linked Data editor
details/linked-data__localHubPreview.md -> Preview pane for a local (non-shared) Linked Data hub record
details/linked-data__manageProfileSettings.md -> Settings page for managing Linked Data field-profile configurations
details/linked-data__marigold.md -> Main Linked Data (Mareld) app-level orchestration helpers navigation and test-data creation
details/linked-data__newHubPage.md -> New-hub creation page in the Linked Data editor (no exported functions skeleton/placeholder)
details/linked-data__newInstance.md -> New-instance form in the Linked Data editor
details/linked-data__previewHubPage.md -> Preview page for a Linked Data hub record before saving
details/linked-data__previewResource.md -> Preview pane for a Linked Data resource before confirming an edit
details/linked-data__searchAndFilter.md -> Search and filter pane for the Linked Data (Mareld) module results list
details/linked-data__uncontrolledAuthModal.md -> Modal for handling uncontrolled authority values in the Linked Data editor
details/linked-data__unsavedChangesModal.md -> "Unsaved changes" warning modal in the Linked Data editor
details/linked-data__viewMarc.md -> MARC view panel displayed within the Linked Data editor for a record
details/linked-data__work.md -> Linked Data Work record interactions and API helpers
details/linked-data__workProfileModal.md -> Work-profile selection modal in the Linked Data editor

## lists

details/lists__lists-file.md -> CSV file verification helpers for exported list files in the Lists app
details/lists__lists.md -> Lists app full list management including query builder, filters, export, and API helpers
details/lists__marc-authority-position-records.md -> MARC authority records for Leader and 008 byte-position queries: import, headings, cleanup, narrowing condition
details/lists__marc-position-records.md -> MARC records for Leader and 006/007/008 byte-position queries: import, titles, cleanup, narrowing condition

## loans

details/loans__changeDueDateForm.md -> Encapsulates the "Change due date" modal in the FOLIO Users / Loans UI, allowing date/time input and verification of loan rows and alerts
details/loans__loansPage.md -> Encapsulates the Loan Details pane in the FOLIO Users UI, covering claim-returned, declare-lost, due-date changes, export to CSV, 
details/loans__renewals.md -> Encapsulates the loan renewal flow in the FOLIO Users / Loans UI, including the renewal confirmation modal, override modal, and pa

## local-kbAdmin

details/local-kbAdmin__localKbAdmin.md -> Encapsulates the Local KB admin landing page in the FOLIO ERM / eHoldings UI

## locate

details/locate__locate-search-results.md -> Encapsulates the search results page of the FOLIO Locate (item-locator) app
details/locate__locate-search.md -> Encapsulates the home/search page of the FOLIO Locate (item-locator) app, including option selection, keyword search, and page-ele

## login

details/login__forgotPasswordOrUsername.md -> Forgot-password and forgot-username form verification helpers
details/login__login.md -> Login page welcome screen with forgot-password / forgot-username links
details/login__resetPassword.md -> Fragment for Login > Reset password: getLinkFromEmailBody, openLinkFromEmail, waitLoadingChoosePassword, fillNewPassword, clickSetPassword...

## marcAuthority

details/marcAuthority__authorityHotkeys.md -> Keyboard shortcut constants and `pressHotKey(hotKey)` helper for MARC Authority (and quickMARC) keyboard navigation
details/marcAuthority__marcAuthorities.md -> MARC Authority search and results list the main search/browse pane with full filter, export, and API helpers
details/marcAuthority__marcAuthoritiesBrowseSearch.md -> Browse-search controls in the MARC Authority filter pane (minimal wrapper)
details/marcAuthority__marcAuthoritiesDelete.md -> Delete confirmation flow for a MARC Authority record
details/marcAuthority__marcAuthoritiesSearch.md -> Search/filter pane for MARC Authorities including references filter, date filters, and search options
details/marcAuthority__marcAuthority.md -> MARC Authority detail / MARC view pane viewing and editing a single authority record via QuickMARC
details/marcAuthority__MarcAuthorityBrowse.md -> Browse mode for MARC Authorities headings/references browse pane with option selection and result verification

## notes

details/notes__existingNoteEdit.md -> Encapsulates the note edit form (class-based static methods)
details/notes__existingNoteView.md -> Encapsulates the existing note view (read-only) pane
details/notes__modal__assign-unassign-notes.md -> Encapsulates the Assign/Unassign notes modal used to link notes to records
details/notes__modal__deleteConfirmationModal.md -> Encapsulates the Delete note confirmation modal
details/notes__newNote.md -> Encapsulates the New Note creation form in the Notes app
details/notes__noteAssignedAccordion.md -> Encapsulates the "Assigned" accordion of the note create/view/edit form (referred Request record, links, assignments count)
details/notes__notes.md -> API helpers and metadata assertion utilities for Notes
details/notes__notesEholdings.md -> Encapsulates the Notes accordion in eHoldings resource views

## oa

details/oa__oaNewPublicationRequest.md -> Encapsulates the OA New Publication Request form entry point
details/oa__oaSearchAndFilter.md -> Encapsulates the OA search and filter pane

## oai-pmh

details/oai-pmh__oaiPmh.md -> Encapsulates OAI-PMH API request helpers and XML response verifiers
details/oai-pmh__oaiPmhEdge.md -> Encapsulates OAI-PMH Edge URL construction and request helpers

## orders

details/orders__acqLocationsFieldArray.md -> Encapsulates the acquisition locations field array component within POL forms
details/orders__basicOrderLine.md -> Default order line (POL) data factory
details/orders__check-in__checkIn.md -> API helpers for order check-in operations (receiving pieces at the order level)
details/orders__enchancedOrderLine.md -> Enhanced order line data factory with optional extra fields
details/orders__index.md -> Barrel re-export file for Orders (13 re-exports)
details/orders__modals__areYouSureModal.md -> Encapsulates the "Are you sure?" unsaved-changes guard modal
details/orders__modals__cancelConfirmationModal.md -> Encapsulates the Cancel order line confirmation modal
details/orders__modals__changeInstanceModal.md -> Encapsulates the Change instance/title connection modal in POL edit
details/orders__modals__closeConfirmationModal.md -> Encapsulates the Close purchase order confirmation modal
details/orders__modals__createInvoiceModal.md -> Encapsulates the Create invoice from order confirmation modal
details/orders__modals__deleteHoldingsModal.md -> Fragment for Orders > Modals > Delete holdings modal: verifyModalView, clickKeepHoldingsButton, clickDeleteHoldingsButton
details/orders__modals__duplicateConfirmationModal.md -> Encapsulates the Duplicate order confirmation modal
details/orders__modals__exportSettingsModal.md -> Encapsulates the Export settings modal for selecting PO/POL fields to export as CSV
details/orders__modals__openConfirmationModal.md -> Encapsulates the Open purchase order confirmation modal
details/orders__modals__possibleDuplicateOrderLineModal.md -> Fragment for Orders > Modals > Possible duplicate order line modal: verifyModalView, clickSubmitButton
details/orders__modals__selectDonorModal.md -> Encapsulates the Donor organization selection modal for POL donor assignment
details/orders__modals__selectInstanceModal.md -> Encapsulates the large Select inventory instance modal (used in title look-up for POL) with search, filter, and multi-select
details/orders__modals__selectLocationModal.md -> Encapsulates the Location selection modal used in POL forms
details/orders__modals__selectOrganizationModal.md -> Encapsulates the Select Organization modal used for vendor/donor selection in orders
details/orders__modals__unopenConfirmationModal.md -> Encapsulates the Unopen purchase order confirmation modal
details/orders__modals__updateExpenseClassModal.md -> Fragment for Orders > Modals > Update expense class modal: verifyModalView, clickConfirmButton
details/orders__modals__updateReceivingWorkflowModal.md -> Encapsulates the Update receiving workflow confirmation modal
details/orders__multiYearPaymentTerms.md -> Encapsulates the Multi-year payment terms accordion in order forms
details/orders__newOrder.md -> Default order data factories for creating purchase orders
details/orders__orderDetails.md -> Encapsulates the Order details view pane
details/orders__orderEditForm.md -> Encapsulates the Order creation and edit form
details/orders__orderLineDetails.md -> Encapsulates the Order Line (POL) details view pane (very large file)
details/orders__orderLineEditForm.md -> Encapsulates the POL creation and edit form
details/orders__orderLines.md -> Encapsulates the Order Lines list, search, filter, and POL creation UI (2992 lines)
details/orders__orders.md -> Encapsulates the main Orders list, search, and filter pane
details/orders__ordersExport.md -> Complex helper that creates full sets of test data for orders export tests
details/orders__ordersHelper.md -> Date verification and HTTP request interceptor helpers for orders
details/orders__orderStates.md -> String constants for order-related callout messages and error codes
details/orders__orderStorageSettings.md -> API helpers for reading and updating order storage settings
details/orders__orderVersionHistory.md -> Encapsulates the Order version history side pane
details/orders__pieces__newPiece.md -> Default piece data factory for order pieces
details/orders__pieces__pieces.md -> API helpers for managing order pieces (receiving pieces)
details/orders__routingLists__newRoutingList.md -> Encapsulates the Routing List creation form for POLs
details/orders__routingLists__routingListDetails.md -> Encapsulates the Routing List details view pane
details/orders__routingLists__routingListEditForm.md -> Encapsulates the Routing List edit form

## organizations

details/organizations__index.md -> Barrel re-export file for Organizations (4 re-exports)
details/organizations__integrations__integrationEditForm.md -> Encapsulates the integration configuration edit/create form
details/organizations__integrations__integrations.md -> Integration configuration data factory and API helpers for EDI/FTP integrations
details/organizations__integrations__integrationStates.md -> String constants for integration-related messages
details/organizations__integrations__integrationViewForm.md -> Encapsulates the integration view (read-only) pane
details/organizations__modals__confirmDeleteOrganizationModal.md -> Encapsulates the Delete organization confirmation modal
details/organizations__newOrganization.md -> Default organization data factories
details/organizations__organizationDetails.md -> Encapsulates the Organization details view pane
details/organizations__organizations.md -> Encapsulates the main Organizations app with full CRUD, search, filter, integrations, contacts, interfaces, and banking informatio
details/organizations__organizationsSearchAndFilter.md -> Encapsulates the Organizations search and filter pane
details/organizations__versionHistorySection.md -> Encapsulates the version history side panel for organizations

## reading-room

details/reading-room__readingRoom.md -> Encapsulates the Reading Room access control page for managing patron access

## receiving

details/receiving__addNewPieceModal.md -> Encapsulates the legacy Add new piece modal
details/receiving__bindPiecesForm.md -> Encapsulates the Bind pieces form used to bind multiple pieces into a single item
details/receiving__index.md -> Barrel re-export file for Receiving (6 re-exports)
details/receiving__modals__delayClaimModal.md -> Fragment for Receiving > Modals > Delay claim modal: waitLoading, verifyModalView, fillDelayToDate, clearDelayToDate, checkDelayToDateIsEmpty...
details/receiving__modals__deleteHoldingsModaReceivinglFullScreen.md -> Encapsulates the Delete Holdings confirmation modal in the Receiving full-screen view
details/receiving__modals__deletePieceModal.md -> Encapsulates the Delete piece confirmation modal (handles inventory-connected piece variants)
details/receiving__modals__editPieceModal.md -> Encapsulates the Edit piece modal/pane with all piece fields, holding selection, and action buttons
details/receiving__modals__exportSettingsModal.md -> Encapsulates the Export settings modal in Receiving for exporting titles and pieces as CSV
details/receiving__modals__orderClosedModal.md -> Encapsulates the Order Closed confirmation modal shown when receiving a piece for a closed order
details/receiving__modals__receivingNoteModal.md -> Fragment for Receiving > Modals > Receiving note modal: verifyModalView, clickContinueButton
details/receiving__modals__sendClaimModal.md -> Fragment for Receiving > Modals > Send claim modal: waitLoading, verifyModalView, fillClaimExpiryDate, clearClaimExpiryDate...
details/receiving__pieceForm.md -> Encapsulates the Add/Edit piece form pane (minimal wrapper)
details/receiving__receiving.md -> Encapsulates the main Receiving app list, search, filter, and receiving workflow
details/receiving__receivingDetails.md -> Encapsulates the Receiving title details pane showing expected, received, and unreceivable pieces
details/receiving__receivingEditForm.md -> Encapsulates the Receiving title edit form (item details and line details sections)
details/receiving__receivingsListEditForm.md -> Encapsulates the bulk receiving list edit form for receiving multiple pieces at once
details/receiving__receivingStates.md -> String constants and template functions for receiving-related callout messages
details/receiving__unreceivableListEditForm.md -> Encapsulates the Unreceivable pieces list edit form (for marking pieces as expected/unreceivable)

## requests

details/requests__edit-request.md -> Encapsulates the Edit Request form for modifying existing requests
details/requests__move-request.md -> Encapsulates the Move request modal (Select item modal for moving a request to another item)
details/requests__newRequest.md -> Encapsulates the New Request form for creating patron holds, pages, and recalls
details/requests__requestDetail.md -> Encapsulates the Request details view pane
details/requests__requests.md -> Encapsulates the main Requests app with list, search, filter, and full API-level request creation workflow
details/requests__requestsSearchResultsPane.md -> Encapsulates the Requests search results pane header and Actions menu column visibility options
details/requests__selectInstanceModal.md -> Encapsulates the Select Instance modal in the Requests app (for TLR instance lookup)
details/requests__selectUser.md -> Encapsulates the Select User modal used when assigning a requester in the Requests app

## serials

details/serials__serials.md -> Encapsulates the Serials module main page

## settings

details/settings__acquisitionUnits__acquisitionUnits.md -> Fragment for Settings > Acquisition units > Acquisition units: waitLoading, newAcquisitionUnit, fillInInfo, fillInAUInfo, assignUser...
details/settings__acquisitionUnits__index.md -> Barrel re-export file for Settings > Acquisition units (1 re-exports)
details/settings__agreements__displaySettings.md -> API helper for ERM Agreements app settings
details/settings__agreements__index.md -> Re-exports `AgreementsDisplaySettings`
details/settings__authorization-policies__authorizationPolicies.md -> Authorization policies settings page list, search, view, verify
details/settings__authorization-roles__authorizationRoles.md -> Authorization roles CRUD, capability/capability-set assignment, user assignment, sharing across consortium
details/settings__bulk-edit__areYouSureModal.md -> "Are you sure?" modal for unsaved bulk-edit settings changes
details/settings__bulk-edit__bulkEditPane.md -> Bulk Edit settings navigation pane
details/settings__bulk-edit__bulkEditProfileFactory.md -> Fragment for Settings > Bulk edit > Bulk edit profile factory: findAndReplace, findAndRemove, replaceWith, clearField, removeAll, removeSome...
details/settings__bulk-edit__deleteProfileModal.md -> Delete profile confirmation modal
details/settings__bulk-edit__profileForm__bulkEditProfileForm.md -> Base bulk-edit profile form (shared across record types)
details/settings__bulk-edit__profileForm__holdingsBulkEditProfileForm.md -> Holdings bulk-edit profile form
details/settings__bulk-edit__profileForm__instancesBulkEditProfileForm.md -> Fragment for Settings > Bulk edit > Profile form > Instances bulk edit profile form: waitLoading, waitLoadingMarcProfile...
details/settings__bulk-edit__profileForm__itemsBulkEditProfileForm.md -> Fragment for Settings > Bulk edit > Profile form > Items bulk edit profile form: waitLoading, verifyNewProfilePaneAbsent, selectItemStatus...
details/settings__bulk-edit__profileForm__usersBulkEditProfileForm.md -> Users bulk-edit profile form
details/settings__bulk-edit__profilePane__bulkEditProfilesPane.md -> Base profiles list pane
details/settings__bulk-edit__profilePane__holdingsBulkEditProfilesPane.md -> Holdings profiles list pane
details/settings__bulk-edit__profilePane__instancesBulkEditProfilesPane.md -> Instances profiles list pane
details/settings__bulk-edit__profilePane__itemsBulkEditProfilesPane.md -> Items profiles list pane
details/settings__bulk-edit__profilePane__usersBulkEditProfilesPane.md -> Users profiles list pane
details/settings__bulk-edit__profileView__bulkEditProfileView.md -> Base profile detail view
details/settings__bulk-edit__profileView__holdingsBulkEditProfileView.md -> Holdings profile view
details/settings__bulk-edit__profileView__instancesBulkEditProfileView.md -> Instances (MARC) profile view
details/settings__bulk-edit__profileView__itemsBulkEditProfileView.md -> Items profile view
details/settings__bulk-edit__profileView__usersBulkEditProfileView.md -> Users profile view
details/settings__calendar__library-hours__library-hours.md -> Fragment for Settings > Calendar > Library hours > Library hours: openCalendarEvents, createCalendarEvent, openEditCalendarPage...
details/settings__circulation__baseCirculationPane.md -> Base circulation settings pane navigation
details/settings__circulation__cancellationReason.md -> Request cancellation reasons settings
details/settings__circulation__fee-fine__overdueFinePolicies.md -> Overdue fine policies settings
details/settings__circulation__loanAnonymization.md -> Loan anonymization settings
details/settings__circulation__otherSettings.md -> Circulation "Other settings" (checkout timeouts, patron IDs, custom fields)
details/settings__circulation__patron-notices__newNoticePolicy.md -> Patron notice policy form and list management
details/settings__circulation__patron-notices__newNoticePolicyTemplate.md -> Patron notice template create/edit/view form
details/settings__circulation__patron-notices__noticePolicies.md -> API helper for patron notice policies
details/settings__circulation__patron-notices__noticeTemplates.md -> Patron notice templates preview and API helpers
details/settings__circulation__staffSlips__staffSlip.md -> Staff slip detail view and editing
details/settings__circulation__staffSlips__staffSlips.md -> Staff slips list navigation
details/settings__circulation__titleLevelRequests.md -> Title-level requests settings
details/settings__configs.md -> API helper for `/configurations/entries` and `/settings/entries`
details/settings__consortium-manager__consortium-manager.md -> Consortium Manager settings membership, tenant editing, affiliation switching
details/settings__consortium-manager__index.md -> Barrel re-export file for Settings > Consortium manager (1 re-exports)
details/settings__dataImport__actionProfiles__actionProfileEdit.md -> Action profile edit form
details/settings__dataImport__actionProfiles__actionProfileEditForm.md -> Action profile create/edit form (new approach)
details/settings__dataImport__actionProfiles__actionProfiles.md -> Action profiles list search, create, delete via API and UI
details/settings__dataImport__actionProfiles__actionProfileView.md -> Action profile detail view
details/settings__dataImport__actionProfiles__modals__confirmChanges.md -> Confirm changes modal for action profile link modification
details/settings__dataImport__actionProfiles__modals__confirmDelete.md -> Confirm delete modal for action profiles
details/settings__dataImport__actionProfiles__modals__confirmRemoval.md -> Confirm removal modal
details/settings__dataImport__actionProfiles__modals__exceptionDelete.md -> Exception modal shown when action profile cannot be deleted
details/settings__dataImport__actionProfiles__newActionProfile.md -> Fragment for Settings > Data import > Action profiles > New action profile: fill, fillName, chooseRecordType, chooseAction...
details/settings__dataImport__fieldMappingProfile__fieldMappingProfileEditForm.md -> Field mapping profile edit form
details/settings__dataImport__fieldMappingProfile__fieldMappingProfiles.md -> Field mapping profiles list search, create, delete
details/settings__dataImport__fieldMappingProfile__fieldMappingProfileView.md -> Field mapping profile detail view
details/settings__dataImport__fieldMappingProfile__mappingDetails.md -> Mapping details accordion within field mapping profiles
details/settings__dataImport__fieldMappingProfile__newFieldMappingProfile.md -> New field mapping profile form create/edit for all record types (MARC bib, instance, holdings, item, etc
details/settings__dataImport__fileExtensions__fileExtensions.md -> File extensions settings list
details/settings__dataImport__fileExtensions__fileExtensionView.md -> File extension detail view
details/settings__dataImport__fileExtensions__newFileExtension.md -> New file extension form
details/settings__dataImport__index.md -> Re-exports all data import settings fragments
details/settings__dataImport__jobProfiles__jobProfileEditForm.md -> Job profile create/edit form fill name/description, link action/match profiles, save, cancel, verify
details/settings__dataImport__jobProfiles__jobProfiles.md -> Job profiles list search, create, delete
details/settings__dataImport__marcFieldProtection.md -> MARC field protection settings create, edit, delete
details/settings__dataImport__matchProfiles__matchProfileEditForm.md -> Match profile edit form
details/settings__dataImport__matchProfiles__matchProfiles.md -> Match profiles list search, create, delete
details/settings__dataImport__matchProfiles__matchProfileView.md -> Match profile detail view
details/settings__dataImport__matchProfiles__modals__confirmDelete.md -> Confirm delete modal for match profiles
details/settings__dataImport__matchProfiles__modals__exceptionDelete.md -> Exception modal when match profile cannot be deleted
details/settings__dataImport__matchProfiles__newMatchProfile.md -> New match profile form
details/settings__dataImport__modals__selectProfileModal.md -> Select profile modal (used when linking profiles)
details/settings__dataImport__notifications.md -> Success/failure notification message regex constants (no functions constants only)
details/settings__dataImport__resultsPane.md -> Data Import settings results pane (shared by profiles lists)
details/settings__dataImport__settingsDataImport.md -> Data Import settings pane navigation
details/settings__developer__developerPane.md -> Developer settings pane navigation
details/settings__developer__session-locale__temporarySessionLocale.md -> Temporary session locale settings
details/settings__developer__user-locate__temporaryUserLocale.md -> Temporary user locale override form
details/settings__eholdings__accessStatusTypes.md -> eHoldings access status types settings
details/settings__eholdings__assignedUsers.md -> eHoldings KB assigned users management
details/settings__eholdings__credentials.md -> eHoldings KB credentials management
details/settings__eholdings__index.md -> Barrel re-export file for Settings > Eholdings (2 re-exports)
details/settings__export-manager__index.md -> Barrel re-export file for Settings > Export manager (2 re-exports)
details/settings__export-manager__jobs.md -> Export Manager job deletion intervals settings
details/settings__export-manager__settings.md -> Export Manager settings navigation
details/settings__finance__expenseClasses.md -> API helper for expense classes
details/settings__finance__fundTypes.md -> API helper for fund types
details/settings__finance__index.md -> Barrel re-export file for Settings > Finance (2 re-exports)
details/settings__finance__newExpenseClass.md -> Create expense class via API (helper with default data)
details/settings__finance__settingsFinance.md -> Finance settings expense classes, fund types, export fund/expense class codes
details/settings__inventory__classification-types__classificationTypes.md -> Classification types API helper
details/settings__inventory__holdings__holdingsNoteTypes.md -> Holdings note types settings create, delete, verify consortium/local types
details/settings__inventory__holdings__holdingsSources.md -> Holdings sources settings create, delete, verify consortium/local sources
details/settings__inventory__holdings__holdingsTypes.md -> Fragment for Settings > Inventory > Holdings > Holdings types: createViaApi, deleteViaApi, getViaApi, waitLoading...
details/settings__inventory__index.md -> Barrel re-export file for Settings > Inventory (2 re-exports)
details/settings__inventory__instance-holdings-item__displaySettings.md -> Fragment for Settings > Inventory > Instance holdings item > Display settings: waitloading, verifySelectedDefaultSortOption...
details/settings__inventory__instance-holdings-item__fastAdd.md -> Fragment for Settings > Inventory > Instance holdings item > Fast add: changeDefaultInstanceStatus, changeDefaultInstanceStatusViaApi
details/settings__inventory__instance-holdings-item__hridHandling.md -> HRID handling settings
details/settings__inventory__instance-holdings-item__statisticalCodes.md -> Fragment for Settings > Inventory > Instance holdings item > Statistical codes: waitLoading, createViaApi, deleteViaApi...
details/settings__inventory__instance-holdings-item__statisticalCodeTypes.md -> Fragment for Settings > Inventory > Instance holdings item > Statistical code types: createViaApi, deleteViaApi...
details/settings__inventory__instance-holdings-item__urlRelationship.md -> Fragment for Settings > Inventory > Instance holdings item > URL relationship: getViaApi, createViaApi, deleteViaApi...
details/settings__inventory__instance-note-types__instanceNoteTypes.md -> Instance note types API helper
details/settings__inventory__instances__alternativeTitleTypes.md -> Fragment for Settings > Inventory > Instances > Alternative title types: createViaApi, deleteViaApi...
details/settings__inventory__instances__callNumberBrowse.md -> Fragment for Settings > Inventory > Instances > Call number browse: getTargetRowByName, validateCallNumberBrowsePaneOpened...
details/settings__inventory__instances__callNumberTypes.md -> Fragment for Settings > Inventory > Instances > Call number types: getTargetRowByName, openCallNumberBrowse, clickEditButtonForItem...
details/settings__inventory__instances__classificationBrowse.md -> Fragment for Settings > Inventory > Instances > Classification browse: openClassificationBrowse, getTargetRowWithClassificationName...
details/settings__inventory__instances__classificationIdentifierTypes.md -> Fragment for Settings > Inventory > Instances > Classification identifier types: verifyConsortiumClassificationIdentifierTypesInTheList...
details/settings__inventory__instances__contributorTypes.md -> Fragment for Settings > Inventory > Instances > Contributor types: createViaApi, deleteViaApi, getViaApi, waitLoading...
details/settings__inventory__instances__formats.md -> Fragment for Settings > Inventory > Instances > Formats: createViaApi, deleteViaApi, getViaApi, waitLoading, verifyConsortiumFormatsInTheList...
details/settings__inventory__instances__instanceNoteTypes.md -> Fragment for Settings > Inventory > Instances > Instance note types: createViaApi, deleteViaApi, verifyConsortiumInstanceNoteTypesInTheList...
details/settings__inventory__instances__instanceStatusTypes__instanceStatusTypes.md -> Fragment for Settings > Inventory > Instances > Instance status types > Instance status types: getViaApi, deleteViaApi, waitLoading...
details/settings__inventory__instances__instanceStatusTypes__newInstanceStatusType.md -> Fragment for Settings > Inventory > Instances > Instance status types > New instance status type: createViaApi
details/settings__inventory__instances__modesOfIssuance.md -> Fragment for Settings > Inventory > Instances > Modes of issuance: createViaApi, deleteViaApi, verifyConsortiumModesOfIssuancesInTheList...
details/settings__inventory__instances__natureOfContent.md -> Fragment for Settings > Inventory > Instances > Nature of content: getViaApi, getFirstViaApi, createViaApi, deleteViaApi...
details/settings__inventory__instances__resourceIdentifierTypes.md -> Fragment for Settings > Inventory > Instances > Resource identifier types: createViaApi, deleteViaApi...
details/settings__inventory__instances__resourceTypes.md -> Fragment for Settings > Inventory > Instances > Resource types: createViaApi, deleteViaApi, getViaApi, waitLoading...
details/settings__inventory__instances__subjectSources.md -> Fragment for Settings > Inventory > Instances > Subject sources: createViaApi, deleteViaApi, getSubjectSourcesViaApi, waitLoading...
details/settings__inventory__instances__subjectTypes.md -> Fragment for Settings > Inventory > Instances > Subject types: createViaApi, deleteViaApi, getSubjectTypesViaApi, waitLoading...
details/settings__inventory__integrations__editTargetProfile.md -> Fragment for Settings > Inventory > Integrations > Edit target profile: fillName, fillAuthentication, save, verifyTargetProfileFormOpened
details/settings__inventory__integrations__newTargetProfile.md -> Fragment for Settings > Inventory > Integrations > New target profile: save, fillName, addJobProfileForImportCreate...
details/settings__inventory__integrations__viewTargetProfile.md -> Fragment for Settings > Inventory > Integrations > View target profile: edit, getAuthentication, verifyTargetProfileForm
details/settings__inventory__integrations__z39.50TargetProfiles.md -> Fragment for Settings > Inventory > Integrations > Z39.50 target profiles: changeOclcWorldCatToDefaultViaApi, changeOclcWorldCatValueViaApi...
details/settings__inventory__items__itemNoteTypes.md -> Fragment for Settings > Inventory > Items > Item note types: createItemNoteTypeViaApi, deleteItemNoteTypeViaApi...
details/settings__inventory__items__loanTypes.md -> Fragment for Settings > Inventory > Items > Loan types: waitLoading, verifyLoanTypesOption, verifyLoanTypeExists, createLoanTypesViaApi...
details/settings__inventory__items__materialTypes.md -> Material types (items context) create, delete, verify consortium/local types
details/settings__inventory__materialTypes.md -> Material types settings create, edit, delete, verify
details/settings__inventory__modalDeleteMaterialType.md -> Confirm delete material type modal
details/settings__inventory__settingsInventory.md -> Fragment for Settings > Inventory > Settings inventory: waitLoading, selectSettingsTab, goToSettingsInventory...
details/settings__inventory__versionHistory.md -> Inventory version history settings
details/settings__invoices__adjustments.md -> Preset invoice adjustments settings create, view, edit, delete
details/settings__invoices__approvals.md -> Invoice approvals settings
details/settings__invoices__batchGroupConfigurations.md -> Batch group export configurations and credentials API helper
details/settings__invoices__batchGroups.md -> Batch groups API helper
details/settings__invoices__index.md -> Barrel re-export file for Settings > Invoices (4 re-exports)
details/settings__marc-authority__manageAuthorityFiles.md -> Manage authority files settings create, edit, delete, verify default files
details/settings__my-profile__change-password.md -> Change password settings form
details/settings__my-profile__language-and-localization.md -> Language and localization settings
details/settings__my-profile__locale-across-apps.md -> Fragment for Settings > My profile > Locale across apps: openMyProfileLanguageAndLocalization, openTenantLanguageAndLocalization...
details/settings__my-profile__my-profile.md -> My Profile settings navigation
details/settings__notes__modals__confirmDelete.md -> Confirm delete note type modal
details/settings__notes__noteTypes.md -> Note types settings create, edit, delete, verify
details/settings__oai-pmh__behavior.md -> OAI-PMH Behavior settings tab
details/settings__oai-pmh__general.md -> Fragment for Settings > OAI PMH > General: verifyGeneralPane, verifySaveButton, verifyWarningBanner, verifyGeneralPaneWhenDisabled...
details/settings__oai-pmh__index.md -> Barrel re-export file for Settings > OAI PMH (5 re-exports)
details/settings__oai-pmh__logs.md -> Fragment for Settings > OAI PMH > Logs: waitLoading, verifyLogsPane, verifyLogsTableColumns, downloadErrorLog, verifyErrorLogExists...
details/settings__oai-pmh__oaipmhPane.md -> OAI-PMH settings pane navigation
details/settings__oai-pmh__technical.md -> Fragment for Settings > OAI PMH > Technical: verifyTechnicalPane, verifySaveButton, verifyWarningBanner, verifyTechnicalPaneWhenDisabled...
details/settings__orders__acquisitionMethods.md -> Acquisition methods settings create, edit, delete
details/settings__orders__approvals.md -> Orders approval settings API helpers
details/settings__orders__closingPurchaseOrderReasons.md -> Closing purchase order reasons settings
details/settings__orders__index.md -> Barrel re-export file for Settings > Orders (7 re-exports)
details/settings__orders__inventoryInteractions.md -> Orders inventory interactions settings API helpers
details/settings__orders__listConfiguration.md -> Orders list configuration (PO line limit configuration, body/preview editor)
details/settings__orders__newPrefixSuffix.md -> Order prefixes and suffixes settings
details/settings__orders__openOrder.md -> Open order settings API helpers
details/settings__orders__orderLinesLimit.md -> PO lines limit settings
details/settings__orders__orderTemplateCategories.md -> Fragment for Settings > Orders > Order template categories: getDefaultOrderTemplateCategory, createOrderTemplateCategoryViaApi...
details/settings__orders__orderTemplateForm.md -> Fragment for Settings > Orders > Order template form: waitLoading, checkOrderTemplateFormContent, assertPolOngoingOrderSectionAbsent...
details/settings__orders__orderTemplates.md -> Fragment for Settings > Orders > Order templates: waitLoading, clickNewOrderTemplateButton, fillTemplateInformationWithAcquisitionMethod...
details/settings__orders__routingAddress.md -> Fragment for Settings > Orders > Routing address: waitLoading, selectAddressType, checkAddressTypeOption, save, closeWhitoutSaving...
details/settings__orders__settingOrdersNavigationMenu.md -> Fragment for Settings > Orders > Setting orders navigation menu: selectApprovals, selectClosingPurchaseOrderReasons, selectOrderTemplates...
details/settings__orders__settingsOrders.md -> Fragment for Settings > Orders > Settings orders: waitLoadingOrderSettings, waitLoadingEditPONumber, waitLoadingOpeningPurchaseOrders...
details/settings__organizations__bankingInformation.md -> Banking information enabled/disabled setting API helper
details/settings__organizations__settingsOrganizations.md -> Organizations settings categories, types, account types, banking information UI
details/settings__remote-storage__accessionTables.md -> Remote storage accession tables settings
details/settings__remote-storage__configurations.md -> Remote storage configurations create by provider type (DematicEMS, DematicStagingDirector, CaiaSoft), verify fields
details/settings__remote-storage__index.md -> Barrel re-export file for Settings > Remote storage (3 re-exports)
details/settings__remote-storage__madals__deleteRemoteStorageModal.md -> Fragment for Settings > Remote storage > Madals > Delete remote storage modal: verifyModalView, cancelModal, confirm
details/settings__remote-storage__mappings.md -> Remote storage location mappings API helper
details/settings__remote-storage__remoteStorage.md -> Remote Storage settings navigation
details/settings__settingsPane.md -> Fragment for Settings > Settings pane: waitLoading, waitSettingsPaneLoading, checkSettingsNavPaneFocused, checkAppSettingsNavPaneFocused...
details/settings__softwareVersions__software-versions.md -> Software versions settings display and verify module versions
details/settings__tags__tags-general.md -> Tags general settings (enable/disable)
details/settings__tenant__addressesConfig.md -> Fragment for Settings > Tenant > Addresses config: getAddressesViaApi, createAddressViaApi, updateAddressViaApi, deleteAddressViaApi
details/settings__tenant__baseTenantPane.md -> Fragment for Settings > Tenant > Base tenant pane: openLibrariesTabFromSettingsList, openCampusesTabFromSettingsList, checkNoActionButtons...
details/settings__tenant__general__addresses.md -> Fragment for Settings > Tenant > General > Addresses: waitLoading, clickNewButton, fillInAddressName, fillInAddressDetails, saveNewAddress...
details/settings__tenant__general__index.md -> Barrel re-export file for Settings > Tenant > General (4 re-exports)
details/settings__tenant__general__localization.md -> Fragment for Settings > Tenant > General > Localization: waitLoading, checkPaneContent, checkLockIcons, changeLocalLanguage...
details/settings__tenant__general__preferredPlugins.md -> Fragment for Settings > Tenant > General > Preferred plugins: waitLoading, verifyPaneContent, verifyReadOnlyPaneContent...
details/settings__tenant__general__readingRoom.md -> Fragment for Settings > Tenant > General > Reading room: loadReadingRoomRecord, createReadingRoomViaApi, deleteReadingRoomViaApi, create, edit...
details/settings__tenant__index.md -> Barrel re-export file for Settings > Tenant (5 re-exports)
details/settings__tenant__location-setup__campuses.md -> Campuses location setup settings
details/settings__tenant__location-setup__index.md -> Barrel re-export file for Settings > Tenant > Location setup (4 re-exports)
details/settings__tenant__location-setup__institutions.md -> Institutions location setup settings
details/settings__tenant__location-setup__libraries.md -> Libraries location setup settings
details/settings__tenant__location-setup__locations.md -> Locations setup settings UI navigation, create, edit, delete, API CRUD
details/settings__tenant__locations__createLocations.md -> Fragment for Settings > Tenant > Locations > Create locations: verifyNewFormIsOpen, fillFolioName, fillCode, fillDiscoveryDisplayName...
details/settings__tenant__locations__locationDetails.md -> Location detail view
details/settings__tenant__locations__locationEditForm.md -> Location edit form
details/settings__tenant__locations__newLocation.md -> Fragment for Settings > Tenant > Locations > New location: createViaApi, deleteInstitutionCampusLibraryLocationViaApi, deleteViaApi
details/settings__tenant__modals__deleteModal.md -> Fragment for Settings > Tenant > Modals > Delete modal: cancel, confirm, verifyModalView, closeModalByEsc
details/settings__tenant__modals__exceptionModal.md -> Exception modal for tenant operations
details/settings__tenant__servicePoints__newServicePoint.md -> New service point default data helpers
details/settings__tenant__servicePoints__selectServicePointModal.md -> Select service point modal
details/settings__tenant__servicePoints__servicePoints.md -> Service points full CRUD, lookup, assign to users
details/settings__tenant__servicePoints__switchServicePoint.md -> Switch active service point
details/settings__tenant__tenantPane.md -> Fragment for Settings > Tenant > Tenant pane: waitLoading, selectTenant, verifyIconInTenantOption, goToTenantTab, verifyLocationSetupItems...
details/settings__users__comment-required.md -> Fee/fine comment required settings
details/settings__users__condition.md -> Single patron block condition form (class)
details/settings__users__conditions.md -> Patron block conditions list
details/settings__users__customFields.md -> User custom fields settings (create, edit, delete, verify, reorder, permissions)
details/settings__users__departments.md -> User departments settings
details/settings__users__limits.md -> Patron block limits settings
details/settings__users__manualCharges.md -> Fragment for Settings > Users > Manual charges: waitLoading, createViaApi, deleteViaApi, selectOwner, selectOwnerByName, checkSelectedOwner...
details/settings__users__patronBlockTemplates.md -> Patron block templates settings
details/settings__users__patronGroups.md -> Fragment for Settings > Users > Patron groups: waitLoading, create, clickEditButtonForGroup, clickTrashButtonForGroup, clickModalDeleteButton...
details/settings__users__paymentMethods.md -> Payment methods settings
details/settings__users__permissionSets.md -> Fragment for Settings > Users > Permission sets: waitLoading, chooseFromList, addPermissions, createNewPermissionSet, checkPermissionSet...
details/settings__users__refundReasons.md -> Fragment for Settings > Users > Refund reasons: getDefaultNewRefundReason, createViaApi, deleteViaApi, clickAddNewButton, clickSaveButton...
details/settings__users__settingsUsers.md -> Users settings navigation
details/settings__users__transferAccounts.md -> Transfer accounts API helper
details/settings__users__transferCriteria.md -> Transfer configuration (fee/fine) settings
details/settings__users__usersOwners.md -> Fragment for Settings > Users > Users owners: trySave, waitLoading, getDefaultNewOwner, startNewLineAdding, getUsedServicePoints, saveOwner...
details/settings__users__usersSettingsGeneral.md -> General users settings (patron groups, etc.)
details/settings__users__waiveReasons.md -> Waive reasons settings create, edit, delete, verify

## sudoc

details/sudoc__sudoc.md -> Encapsulates the SuDoc (Superintendent of Documents) classification number display/browse module

## users

details/users__addNewStaffInfo.md -> Add new staff information form
details/users__automatedAndManualPatronBlocks.md -> Test data for a patron with two automated and three manual patron blocks (API setup and teardown)
details/users__billActualCostModal.md -> Bill actual cost modal (for lost items)
details/users__cancelFeeFine.md -> Cancel fee/fine modal
details/users__doNotBillModal.md -> "Do not bill" modal for lost items
details/users__feeFineDetails.md -> Fee/fine detail view
details/users__feeFines.md -> Fee/fine management for a user
details/users__financialTransactionDetailReportModal.md -> Financial transaction detail report modal
details/users__loans__confirmClaimReturnedModal.md -> Confirm claim-returned status change modal
details/users__loans__confirmItemStatusModal.md -> Generic confirm item status change modal
details/users__loans__overrideAndRenewModal.md -> Override & renew modal override renewal restrictions and set a new due date
details/users__loans__renewConfirmationModal.md -> Bulk renewal confirmation modal review and confirm bulk renewals
details/users__loans__userLoans.md -> User loans history pane manage open/closed loans with all loan-level actions
details/users__lostItemsRequiringActualCostPage.md -> Lost items requiring actual cost page
details/users__modal__selectUser.md -> "Select User" plugin modal search and pick a user from a search dialog
details/users__newFeeFine.md -> New fee/fine form
details/users__patronBlocks.md -> Patron blocks section on user card
details/users__patronPreRegistrationRecords.md -> Patron pre-registration records
details/users__payFeeFine.md -> Pay fee/fine modal
details/users__profileInfo.md -> User profile information section
details/users__profilePicture.md -> User profile picture
details/users__refundFeeFine.md -> Refund fee/fine modal
details/users__transferFeeFine.md -> Transfer fee/fine modal
details/users__userAllFeesFines.md -> User's all fees/fines consolidated view
details/users__userCharge.md -> User charge form
details/users__userDefaultObjects__defaultUser.md -> Static default user data objects for test setup (API and UI patron templates)
details/users__userDefaultObjects__loanDetails.md -> Loan details pane per-loan action history with declare lost, claim returned, and fee/fine creation
details/users__userDefaultObjects__loans.md -> User loans list (simple) check loan statuses and initiate declare-lost flow
details/users__userDefaultObjects__newUser.md -> Helper for creating a user record with fixed default params via API
details/users__userEdit.md -> User edit form
details/users__users.md -> Users list and main user management helpers
details/users__usersCard.md -> User profile card/overview pane
details/users__usersSearchPane.md -> Users search pane
details/users__usersSearchResultsPane.md -> Users search results pane
details/users__waiveFeeFineModal.md -> Waive fee/fine modal
details/users__waiveFeeFineWarningModal.md -> Warning modal for waive fee/fine
