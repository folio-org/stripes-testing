import { NavListItem } from '../../../interactors';
import { APPLICATION_NAMES } from '../constants';

export default {
  // direct paths to folio apps to use in cy.visit() into initial steps of our scenarios
  // TODO: add separated scenarios related with SettingsMenu implementation
  acquisitionUnitsPath: 'settings/acquisition-units',
  agreementsPath: 'settings/erm',
  calendarPath: 'settings/calendar',
  calendarLibraryHoursPath: 'settings/calendar/library-hours',
  // Circulation
  circulationRulesPath: 'settings/circulation/rules',
  circulationOtherSettingsPath: 'settings/circulation/checkout',
  circulationStaffSlipsPath: 'settings/circulation/staffslips',
  circulationFixedDueDateSchedulesPath: 'settings/circulation/fixed-due-date-schedules',
  circulationLoanHistoryPath: 'settings/circulation/loan-anonymization',
  circulationLoanPoliciesPath: 'settings/circulation/loan-policies',
  circulationOverdueFinePoliciesPath: 'settings/circulation/fine-policies',
  circulationLostItemFeePolicyPath: 'settings/circulation/lost-item-fee-policy',
  circulationPatronNoticePoliciesPath: 'settings/circulation/notice-policies',
  circulationPatronNoticeTemplatesPath: 'settings/circulation/patron-notices',
  circulationRequestCancellationReasonsPath: 'settings/circulation/cancellation-reasons',
  circulationRequestPoliciesPath: 'settings/circulation/request-policies',
  circulationTitleLevelRequestsPath: 'settings/circulation/title-level-requests',
  circulationPrintHoldRequestsPath: 'settings/circulation/print-hold-requests',
  circulationViewPrintDetailsPath: 'settings/circulation/view-print-details',
  consortiumManagerPath: 'settings/consortia-settings',
  coursesPath: 'settings/cr',
  dashboardPath: 'settings/dashboard',
  dataExportPath: 'settings/data-export',
  dataImportSettingsPath: 'settings/data-import',
  developerPath: 'settings/developer',
  eHoldingsPath: 'settings/eholdings',
  ermComparisonsPath: 'settings/comparisons-erm',
  innReachPath: 'settings/innreach',
  // Finance
  fundTypesPath: 'settings/finance/fund-types',
  expenseClassesPath: 'settings/finance/expense-classes',
  exportFundPath: 'settings/finance/export-fund',
  // Inventory
  inventoryPath: 'settings/inventory',
  classificationTypes: 'settings/inventory/classificationTypes',
  itemNoteTypesPath: '/settings/inventory/itemNoteTypes',
  loanTypesPath: '/settings/inventory/loantypes',
  materialTypePath: '/settings/inventory/materialtypes',
  targetProfilesPath: 'settings/inventory/targetProfiles',
  urlRelationshipPath: 'settings/inventory/URLrelationship',
  instanceStatusTypesPath: 'settings/inventory/instanceStatusTypes',
  modesOfIssuancePath: 'settings/inventory/modesOfIssuance',
  statisticalCodeTypes: 'settings/inventory/statisticalCodeTypes',
  statisticalCodesPath: 'settings/inventory/StatisticalCodeSettings',
  hridHandlingPath: 'settings/inventory/hridHandling',
  loantypesPath: 'settings/inventory/loantypes',
  alternativeTitleTypes: 'settings/inventory/alternativeTitleTypes',
  resourceIdentifierTypes: 'settings/inventory/identifierTypes',
  natureOfContent: 'settings/inventory/natureOfContentTerms',
  instanceNoteTypes: 'settings/inventory/instanceNoteTypes',
  holdingsNoteTypesPath: 'settings/inventory/holdingsNoteTypes',
  holdingsTypes: 'settings/inventory/holdingsTypes',
  formats: 'settings/inventory/formats',
  // Invoice
  invoiceApprovalsPath: 'settings/invoice/approvals',
  invoiceAdjustmentsPath: 'settings/invoice/adjustments',
  invoiceBatchGroupsPath: 'settings/invoice/batch-groups',
  invoiceBGConfigPath: 'settings/invoice/batch-group-configuration',
  invoiceVoucherPath: 'settings/invoice/voucher-number',

  licensesPath: 'settings/licenses',
  localKbAdminPath: 'settings/local-kb-admin',
  myProfilePath: 'settings/myprofile',
  notesPath: 'settings/notes',
  oaiPmhPath: 'settings/oai-pmh',
  openAccessPath: 'settings/oa',
  ordersPath: 'settings/orders',
  organizationsPath: 'settings/organizations',
  remoteStoragePath: 'settings/remote-storage',
  remoteStorageConfigurationPath: '/settings/remote-storage/configurations',
  remoteStorageAccTablesPath: '/settings/remote-storage/accession-tables',
  tagsPath: 'settings/tags',
  tenantPath: 'settings/tenant-settings',
  tenantLibrariesPath: 'settings/tenant-settings/location-libraries',
  tenantLocationsPath: 'settings/tenant-settings/location-locations',
  tenantCampusesPath: 'settings/tenant-settings/location-campuses',
  tenantInstitutionsPath: 'settings/tenant-settings/location-institutions',
  // Orders
  approvalsPath: 'settings/orders/approvals',
  acquisitionMethodsPath: 'settings/orders/acquisition-methods',
  ordersOrderTemplatesPath: 'settings/orders/order-templates',
  ordersPONumberEditPath: 'settings/orders/po-number',
  ordersOpeningPurchaseOrdersPath: 'settings/orders/open-order',
  ordersPurchaseOrderLinesLimit: 'settings/orders/polines-limit',
  ordersPrefixes: 'settings/orders/prefixes',
  ordersSuffixes: 'settings/orders/suffixes',
  ordersInventoryInteractionsDefaultsPath: 'settings/orders/create-inventory',
  ordersInstanceStatusPath: 'settings/orders/instance-status',
  ordersInstanceTypePath: 'settings/orders/instance-type',
  ordersLoanTypePath: 'settings/orders/loan-type',
  ordersRoutingAddressPath: 'settings/orders/routing-address',
  ordersListConfigurationPath: 'settings/orders/list-configuration',
  ordersClosingPurchaseOrderReasonsPath: 'settings/orders/closing-reasons',
  ordersTemplateCategoriesPath: 'settings/orders/order-template-categories',
  // Users
  patronGroups: 'settings/users/groups',
  addressTypes: 'settings/users/addresstypes',
  departments: 'settings/users/departments',
  permissionSets: 'settings/users/perms',
  usersOwnersPath: 'settings/users/owners',
  usersPath: 'settings/users',
  manualCharges: 'settings/users/feefinestable',
  paymentsPath: 'settings/users/payments',
  refundReasons: 'settings/users/refunds',
  commentRequired: 'settings/users/comments',
  transferAccounts: 'settings/users/transfers',
  conditionsPath: 'settings/users/conditions',
  limitsPath: 'settings/users/limits',
  waiveReasons: 'settings/users/waivereasons',
  patronBlockTemplates: 'settings/users/manual-block-templates',
  usersTransferCriteria: '/settings/users/transfer-criteria',
  customFieldsPath: 'settings/users/custom-fields',
  numberGeneratorOptionsPath: 'settings/users/number-generator-options',
  // Data Import
  mappingProfilePath: 'settings/data-import/mapping-profiles',
  actionProfilePath: 'settings/data-import/action-profiles',
  matchProfilePath: 'settings/data-import/match-profiles',
  jobProfilePath: 'settings/data-import/job-profiles',
  marcFieldProtectionPath: 'settings/data-import/marc-field-protection',
  fileExtensionsPath: 'settings/data-import/file-extensions',
  // Data export
  exportMappingProfilePath: 'settings/data-export/mapping-profiles',
  exportJobProfilePath: 'settings/data-export/job-profiles',
  // Organizations
  organizationCategoryPath: 'settings/organizations/category',
  // Tags
  tagsGeneralPath: 'settings/tags/general',
  // Software versions
  softwareVersionsPath: 'settings/about',
  // Mosaic integration settings
  mosaicSettingsConfigPath: 'settings/mosaic-settings/configuration-options',
  // Session locale path
  sessionLocalePath: 'settings/developer/locale',
  // Export manager settings
  exportManagerPath: 'settings/export-manager',
  exportManagerJobsPath: 'settings/export-manager/jobs',

  selectOrders() {
    cy.do(NavListItem('Orders').click());
  },

  selectUsers() {
    cy.do(NavListItem(APPLICATION_NAMES.USERS).click());
  },

  selectMenuOption(option) {
    cy.do(NavListItem(option).click());
  },

  verifyConsortiumManagerOptionAbsent() {
    cy.expect(NavListItem('Acquisition units').exists());
    cy.expect(NavListItem('Consortium manager').absent());
  },
};
