import { CAPABILITY_TYPES, CAPABILITY_ACTIONS } from '../constants';

export default {
  // Settings capability sets
  uiAuthorizationRolesSettingsAdmin: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Authorization-Roles Settings Admin',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiAuthorizationRolesSettingsView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Authorization-Roles Settings',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiAuthorizationRolesSettingsEdit: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Authorization-Roles Settings',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiAuthorizationRolesSettingsCreate: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Authorization-Roles Settings',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiAuthorizationRolesSettingsDelete: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Authorization-Roles Settings',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiAuthorizationRolesUsersSettingsView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Authorization-Roles Users Settings',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiAuthorizationRolesUsersSettingsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Authorization-Roles Users Settings',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiAuthorizationPoliciesSettingsAdmin: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Authorization-Policies Settings Admin',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiDataExportSettingsView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Data-Export Settings',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiDataExportSettingsEdit: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Data-Export Settings',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiDeveloperSettingsUserLocaleView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Developer Settings UserLocale Execute',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiFinanceSettingsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Finance Settings',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiFinanceSettingsExchangeRateSourceManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Finance Settings Exchange Rate Source',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiInventorySettingsHoldingsSourcesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Holdings-Sources',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsClassificationTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Classification-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsInstanceNoteTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Instance-Note-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsModesOfIssuanceView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Modes-Of-Issuance',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsSubjectSourcesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Subject-Sources',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsIdentifierTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Identifier-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsNatureOfContentTermsView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Nature-Of-Content-Terms',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsLoanTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Loan-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsStatisticalCodeTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Statistical-Code-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsStatisticalCodesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Statistical-Codes',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsHoldingsNoteTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Holdings-Note-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsItemNoteTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Item-Note-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsMaterialTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Material-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsCallNumberTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Call-Number-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsElectronicAccessRelationshipsView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Electronic-Access-Relationships',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsInstanceCustomLinksView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Instance-Custom-Links',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsInstanceCustomLinksCreate: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Instance-Custom-Links',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiInventorySettingsInstanceCustomLinksEdit: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Instance-Custom-Links',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiInventorySettingsInstanceCustomLinksDelete: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Instance-Custom-Links',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiInventorySettingsContributorTypesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings Contributor-Types',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventorySettingsListView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Inventory Settings List',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiDataImportSettingsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Data-Import Settings',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiUsersSettingsPermsetsView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Users Settings Permsets',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiUsersSettingsPermsetsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Users Settings Permsets',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiUsersSettingsDepartmentsCreateEditViewEdit: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Users Settings Departments Create-Edit-View',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiUsersSettingsDepartmentsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Users Settings Departments',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiUsersSettingsUsergroupsView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Users Settings Usergroups',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiUsersSettingsUsergroupsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Users Settings Usergroups',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  moduleListsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'Module Lists',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  moduleListsRefreshView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'Module Lists Refresh',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  moduleListsExportView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'Module Lists Export',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  myProfileMainNavOrderManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Myprofile Settings Main-Nav-Order',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  settingsMyprofileEnabledView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'Settings Myprofile Enabled',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiMyprofileSettingsChangePasswordView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Myprofile Settings Change-Password',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiTenantSettingsSettingsLocaleManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Tenant-Settings Settings Locale',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiTenantSettingsSettingsAddressesManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Tenant-Settings Settings Addresses',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiConsortiaSettingsSettingsMembershipView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Consortia-Settings Settings Membership',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiConsortiaSettingsSettingsMembershipEdit: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Consortia-Settings Settings Membership',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiConsortiaSettingsSettingsNetworkOrderingView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Consortia-Settings Settings NetworkOrdering',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiConsortiaSettingsSettingsNetworkOrderingEdit: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Consortia-Settings Settings NetworkOrdering',
    action: CAPABILITY_ACTIONS.EDIT,
  },

  // Data capability sets
  capabilities: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Capabilities',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  roleCapabilitySets: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Role-Capability-Sets',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiUsersRolesView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users Roles',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiUsersRolesManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users Roles',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiUsersView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiUsersEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiUsersCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiUsersPermsEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users Perms',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiUsersLoansView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users Loans',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiUsersLoansClaimItemReturnedExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Users Loans-Claim-Item-Returned',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiUsersLoansRenew: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users Loans-Renew',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiUsersFeeFinesView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users Feesfines',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiUsersFeeFineActionManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Users Fee-Fine-Actions',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  rolesUsers: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Roles Users',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  policies: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Policies',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  users: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Users',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  userCapabilities: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'User-Capabilities',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiConsortiaSettingsConsortiumManagerView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Consortia-Settings Consortium-Manager',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiConsortiaSettingsConsortiumManagerEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Consortia-Settings Consortium-Manager',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiConsortiaSettingsConsortiaAffiliationsView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Consortia-Settings Consortia Affiliations',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiConsortiaSettingsConsortiaAffiliationsEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Consortia-Settings Consortia Affiliations',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiCheckout: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Checkout',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiCheckin: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Checkin',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiCourses: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Courses',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  consortiaSharingRolesAllItemCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Consortia Sharing-Roles-All Item',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  consortiaSharingRolesAllItemDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Consortia Sharing-Roles-All Item',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiOrganizationsView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Organizations',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiOrganizationsEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Organizations',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  organizationsSettingsManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Organizations Settings',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiOrganizationsCredsView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Organizations Creds',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiOrganizationsCredsManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Organizations Creds',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiOrganizationsDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Organizations',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiAgreementsAgreementsView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Agreements Agreements',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiFinanceFundBudgetView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Fund-Budget',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiFinanceFiscalYearView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Fiscal-Year',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiFinanceGroupView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Group',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiFinanceLedgerView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Ledger',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiFinanceFiscalYearEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Fiscal-Year',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiFinanceFundBudgetEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Fund-Budget',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiFinanceGroupEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Group',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiFinanceLedgerEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Ledger',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiFinanceFiscalYearCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Fiscal-Year',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiFinanceFundBudgetCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Fund-Budget',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiFinanceGroupCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Group',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiFinanceLedgerCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Ledger',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiFinanceFiscalYearDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Fiscal-Year',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiFinanceFundBudgetDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Fund-Budget',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiFinanceGroupDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Group',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiFinanceLedgerDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Finance Ledger',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiInvoiceInvoiceView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Invoice Invoice',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInvoiceInvoiceEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Invoice Invoice',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiInvoiceInvoiceCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Invoice Invoice',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiInvoiceInvoiceDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Invoice Invoice',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiInvoiceInvoiceApprove: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Invoice Invoice Approve',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInvoiceInvoiceCancel: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Invoice Invoice Cancel',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInvoiceInvoicePay: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Invoice Invoice Pay',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInvoiceInvoicePayDifferentFy: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Invoice Invoice Pay-Different-Fy',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInvoiceSettingsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Invoice Settings',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiInvoiceExportCsvExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Invoice Export CSV',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInvoiceBatchVoucherExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Invoice BatchVoucher',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiTagsManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Tags',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiTagsView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Tags',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventoryInstanceEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Instance',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiInventoryInstanceCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Instance',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiInventoryInstanceView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Instance',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventoryInstanceOrderCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Instance Order',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiOrdersOrdersCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Orders Orders',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiOrdersOrdersEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Orders Orders',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiOrdersOrdersView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Orders Orders',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiOrdersOrdersAcquisitionsUnitsAssign: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Orders Orders Acquisitions Units Assign',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiOrdersOrdersAcquisitionsUnitsManage: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Orders Orders Acquisitions Units Manage',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiOrdersOrderUnopenExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Orders Order Unopen',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiOrdersOrderReopenExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Orders Order Reopen',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiOrdersOrderExportCsvExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Orders Order Export CSV',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiOrdersSettingsView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Orders Settings',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiOrdersSettingsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Orders Settings',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiOrdersSettingsOrderTemplatesView: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Orders Settings Order-Templates',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiOrdersSettingsOrderTemplatesEdit: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Orders Settings Order-Templates',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiOrdersSettingsOrderTemplatesCreate: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Orders Settings Order-Templates',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiReceivingCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Receiving',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiReceivingDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Receiving',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiReceivingEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Receiving',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiReceivingView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Receiving',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiReceivingTitlesAcquisitionsUnitsAssignExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Receiving Titles Acquisitions Units Assign',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiReceivingTitlesAcquisitionsUnitsManageExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Receiving Titles Acquisitions Units Manage',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiClaimsClaimingView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Claims Claiming',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiRequestsView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Requests',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiInventoryInstanceStaffSuppressedRecordsView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Instance Staff-Suppressed-Records',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiDataExportEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Data-Export',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiDataExportView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Data-Export',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiExportManagerExportManagerView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Export-Manager Export-Manager',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiExportManagerExportManagerManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Export-Manager Export-Manager',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  dataExportManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Data-Export',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  dataExportConfigManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Data-Export Config',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  dataExportJobManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Data-Export Job',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiInventoryHoldingsCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Holdings',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiInventoryHoldingsEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Holdings',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiInventory: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiInventoryItemEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Item',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiInventoryItemCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Inventory Item',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiInventoryItemMove: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Inventory Item',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInventoryHoldingsMove: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Inventory Holdings',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiDataImport: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Data-Import',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiConsortiaDataImportCentralRecordUpdate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Consortia Data-Import Central-Record-Update',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiConsortiaInventoryUpdateOwnershipItem: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Consortia Inventory Update-Ownership Item',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiMarcAuthoritiesAuthorityRecordView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Marc-Authorities Authority-Record',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiMarcAuthoritiesAuthorityRecordEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Marc-Authorities Authority-Record',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiMarcAuthoritiesAuthorityRecordDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Marc-Authorities Authority-Record',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  uiMarcAuthoritiesAuthorityRecordCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Marc-Authorities Authority-Record',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiQuickMarcQuickMarcAuthoritiesEditorManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Quick-Marc Quick-Marc-Authorities-Editor',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiQuickMarcQuickMarcAuthoritiesEditorCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Quick-Marc Quick-Marc-Authorities-Editor',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiQuickMarcQuickMarcHoldingsEditorView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Quick-Marc Quick-Marc-Holdings-Editor',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiQuickMarcQuickMarcHoldingsEditorCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Quick-Marc Quick-Marc-Holdings-Editor',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  uiQuickMarcQuickMarcHoldingsEditorManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Quick-Marc Quick-Marc-Holdings-Editor',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiQuickMarcQuickMarcEditorView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Quick-Marc Quick-Marc-Editor',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiQuickMarcQuickMarcEditor: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Quick-Marc Quick-Marc-Editor',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiBulkEditLogsView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Bulk-Edit Logs',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiBulkEditInventoryView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Bulk-Edit Inventory',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiBulkEditInventoryEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Bulk-Edit Inventory',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  uiBulkEditUsersDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Bulk-Edit Users',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  schedulerManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Scheduler',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  baseUrlManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Base-Url Item',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  acquisitionUnitsMembershipsManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Acquisitions-Units Memberships',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  acquisitionUnitsSettingsUserAssignmentManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'Acquisition Units Settings User Assignment',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiInvoiceInvoicesAcquisitionsUnitsAssign: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Invoice Invoices Acquisitions Units Assign',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInvoiceInvoicesAcquisitionsUnitsManage: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Invoice Invoices Acquisitions Units Manage',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  circulationStorageManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Circulation-Storage',
    action: CAPABILITY_ACTIONS.MANAGE,
  },

  // Procedural capability sets
  uiExportManagerJobsDownloadAndResendExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Export-Manager Jobs DownloadAndResend',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiUsersResetPassword: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Users Reset Password',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiConsortiaSettingsConsortiumManagerShare: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Consortia-Settings Consortium-Manager Share',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  consortiaInventoryLocalSharingInstances: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'Consortia Inventory Local Sharing-Instances',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInventoryInstanceSetRecordsForDeletion: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Inventory Instance Set-Records-For-Deletion',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiBulkEditQueryExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Bulk-Edit Query',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiQuickMarcEditorDuplicate: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Quick-Marc Quick-Marc-Editor Derive',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiInventorySingleRecordImport: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Inventory Single-Record-Import',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiQuickMarcQuickMarcAuthorityRecordsLinkUnlink: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Quick-Marc Quick-Marc-Authority-Records Link-Unlink',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiUsersManualPay: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Users Manual-Pay',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiCirculationSettingsLoanPoliciesManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Circulation Settings Loan-Policies',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiCirculationSettingsOtherSettingsManage: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'UI-Circulation Settings Other-Settings',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  uiEholdingsPackageTitleSelectUnselectExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Eholdings Package-Title Select-Unselect',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  uiEholdingsAppView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Eholdings App',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiEholdingsRecordsEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Eholdings Records',
    action: CAPABILITY_ACTIONS.EDIT,
  },
};
