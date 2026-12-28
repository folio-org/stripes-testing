import { HTML, including } from '@interactors/html';
import {
  Button,
  DropdownMenu,
  MultiColumnList,
  MultiColumnListRow,
  MultiColumnListCell,
  MultiColumnListHeader,
  MultiSelect,
  MultiSelectOption,
  MultiSelectMenu,
  RepeatableFieldItem,
  Select,
  Selection,
  SelectionList,
  Spinner,
  TextField,
  Checkbox,
  Calendar,
  Pane,
  or,
  not,
} from '../../../../interactors';
import { pluralize } from '../../utils/stringTools';

const buildQueryModal = Pane('Build query');
const buildQueryButton = Button('Build query');
const testQueryButton = buildQueryModal.find(Button('Test query'));
const cancelButton = buildQueryModal.find(Button('Cancel'));
const runQueryButton = buildQueryModal.find(Button(or('Run query', 'Run query & save')));
const runQueryAndSave = buildQueryModal.find(Button('Run query & save'));
const xButton = buildQueryModal.find(Button({ ariaLabel: 'Close ' }));
const previewTable = buildQueryModal.find(MultiColumnList({ id: 'results-viewer-table' }));
const resultsTableSelector = '#results-viewer-table';
const columnCheckbox = '[data-test-checkbox]';
const buildQueryFormTableSelector = `[role="dialog"][aria-label="Build query"] ${resultsTableSelector}`;
const getResultsTableSelector = (inBuildQueryForm) => {
  return inBuildQueryForm ? buildQueryFormTableSelector : resultsTableSelector;
};
const plusButton = Button({ icon: 'plus-sign' });
const trashButton = Button({ icon: 'trash' });
const showColumnsButton = buildQueryModal.find(Button('Show columns'));
const valueSelection = Selection({ dataTestId: including('data-input-select-') });
const fieldSelection = Selection({ id: including('field-option-') });
const showColumnsSearchField = TextField({ placeholder: 'Search fields' });
const marcTextField = (part, row) => TextField({ testid: `marc-${part}-${row}` });
const valueTextField = (row) => TextField({ testid: `input-value-${row}` });

const booleanValues = ['AND'];

// Embedded table headers mapping for different table types
export const embeddedTableHeadersMap = {
  electronicAccess: [
    'URL relationship',
    'URI',
    'Link text',
    'Material specified',
    'URL public note',
  ],
  notes: ['Note type', 'Note', 'Staff only'],
  publications: ['Publisher', 'Publisher role', 'Place of publication', 'Publication date'],
  statements: ['Statement', 'Statement public note', 'Statement staff note'],
  statementsForSupplements: [
    'Statement for supplement',
    'Statement for supplement public note',
    'Statement for supplement staff note',
  ],
  statementsForIndexes: [
    'Statement for indexes',
    'Statement for indexes public note',
    'Statement for indexes staff note',
  ],
  receivingHistory: ['Public display', 'Enumeration', 'Chronology'],
  contributors: ['Name', 'Name type', 'Type', 'Type, free text', 'Primary'],
  alternativeTitles: ['Alternative title', 'Alternative title type'],
  subjects: ['Subject headings', 'Subject source', 'Subject type'],
  identifiers: ['Type', 'Identifier'],
  classifications: ['Classification identifier type', 'Classification'],
  polFundDistribution: [
    'Code',
    'Encumbrance UUID',
    'Fund',
    'Expense class',
    'Distribution type',
    'Value',
  ],
  // Multi-year payment terms are rendered as a nested table in every supported
  // PO-line-based Lists entity. Keep this order aligned with the UI table headers.
  polPaymentTerms: ['Fiscal year', 'Code', 'Fund', 'Expense class', 'Distribution type', 'Value'],
  polLocations: ['Name', 'Code', 'Quantity electronic', 'Quantity physical'],
  userAddress: [
    'City',
    'Region',
    'Country',
    'Postal code',
    'Line 1',
    'Type',
    'Primary address',
    'Line 2',
  ],
  organizationAddresses: [
    'Address line 1',
    'Address line 2',
    'City',
    'State/region',
    'Zip code',
    'Country',
    'Categories',
  ],
  organizationUrls: ['URL', 'Description', 'Categories', 'Notes'],
  organizationAccounts: [
    'Name',
    'Account number',
    'Description',
    'Accounting code',
    'Payment method',
    'Status',
    'Contact info',
    'Library code',
    'Library EDI code',
    'Notes',
    'Acquisition unit names',
  ],
  organizationEmails: ['Email', 'Description', 'Categories'],
  organizationPhoneNumbers: ['Phone number', 'Categories', 'Type'],
  additionalCallNumbers: ['Call number', 'Prefix', 'Suffix', 'Type'],
};

export const embeddedFields = {
  receivingHistory: ['Public display', 'Enumeration', 'Chronology'],
  contributors: [
    'Contributor name',
    'Contributor name type',
    'Contributor type',
    'Contributor type, free text',
    'Primary',
  ],
  alternativeTitles: ['Alternative title', 'Alternative title type'],
  subjects: ['Subject headings', 'Subject source', 'Subject type'],
  identifiers: ['Identifier', 'Identifier type'],
  classifications: ['Classification', 'Classification identifier type'],
};

export const extractValuesForTableType = (tableType, dataObj) => {
  switch (tableType) {
    case 'electronicAccess':
      return [
        dataObj.relationship,
        dataObj.uri,
        dataObj.linkText,
        dataObj.materialsSpecification,
        dataObj.publicNote,
      ];
    case 'notes':
      return [dataObj.noteType, dataObj.note, dataObj.staffOnly];
    case 'statements':
    case 'statementsForSupplements':
    case 'statementsForIndexes':
      return [dataObj.statement, dataObj.note, dataObj.staffNote];
    case 'receivingHistory':
      return [dataObj.publicDisplay, dataObj.enumeration, dataObj.chronology];
    case 'contributors':
      return [
        dataObj.name,
        dataObj.contributorNameType,
        dataObj.contributorType,
        dataObj.contributorTypeFreeText,
        dataObj.primary,
      ];
    case 'alternativeTitles':
      return [dataObj.alternativeTitle, dataObj.alternativeTitleType];
    case 'subjects':
      return [dataObj.subjectHeadings, dataObj.subjectSource, dataObj.subjectType];
    case 'publications':
      return [dataObj.publisher, dataObj.role, dataObj.place, dataObj.dateOfPublication];
    case 'identifiers':
      return [dataObj.identifierType, dataObj.identifier];
    case 'classifications':
      return [dataObj.classificationIdentifierType, dataObj.classification];
    case 'polFundDistribution':
      return [
        dataObj.code,
        dataObj.encumbranceUUID,
        dataObj.fund,
        dataObj.expenseClass,
        dataObj.distributionType,
        dataObj.value,
      ];
    case 'polPaymentTerms':
      return [
        dataObj.fiscalYear,
        dataObj.code,
        dataObj.fund,
        dataObj.expenseClass,
        dataObj.distributionType,
        dataObj.value,
      ];
    case 'userAddress':
      return [
        dataObj.city,
        dataObj.region,
        dataObj.country,
        dataObj.postalCode,
        dataObj.line1,
        dataObj.type,
        dataObj.primaryAddress,
        dataObj.line2,
      ];
    case 'organizationAddresses':
      return [
        dataObj.addressLine1,
        dataObj.addressLine2,
        dataObj.city,
        dataObj.stateRegion,
        dataObj.zipCode,
        dataObj.country,
        dataObj.categories,
      ];
    case 'additionalCallNumbers':
      return [dataObj.callNumber, dataObj.prefix, dataObj.suffix, dataObj.type];
    case 'polLocations':
      return [dataObj.name, dataObj.code, dataObj.quantityElectronic, dataObj.quantityPhysical];
    case 'organizationUrls':
      return [dataObj.url, dataObj.description, dataObj.categories, dataObj.notes];
    case 'organizationAccounts':
      return [
        dataObj.name,
        dataObj.accountNumber,
        dataObj.description,
        dataObj.accountingCode,
        dataObj.paymentMethod,
        dataObj.status,
        dataObj.contactInfo,
        dataObj.libraryCode,
        dataObj.libraryEdiCode,
        dataObj.notes,
        dataObj.acquisitionUnitNames,
      ];
    case 'organizationEmails':
      return [dataObj.email, dataObj.description, dataObj.categories];
    case 'organizationPhoneNumbers':
      return [dataObj.phoneNumber, dataObj.categories, dataObj.type];
    default:
      throw new Error(`Unknown table type: ${tableType}`);
  }
};

export const holdingsFieldValues = {
  holdingsAdminNotes: 'Holdings — Administrative notes',
  instanceUuid: 'Holdings — Instance UUID',
  tenantId: 'Holdings — Tenant ID',
  holdingsHrid: 'Holdings — HRID',
  holdingsUuid: 'Holdings — UUID',
  recordVersion: 'Holdings — Record version',
  formerIds: 'Holdings — Former identifiers',
  callNumber: 'Holdings — Call number',
  callNumberPrefix: 'Holdings — Call number prefix',
  copyNumber: 'Holdings — Copy number',
  updatedDate: 'Holdings — Updated date',
  permanentLocation: 'Holdings permanent location — Name',
  temporaryLocation: 'Holdings temporary location — Name',
  effectiveLocationName: 'Holdings effective location — Name',
  effectiveLibraryName: 'Holdings effective library — Name',
  notes: 'Holdings — Notes — Note',
  notesNoteType: 'Holdings — Notes — Note type',
  notesStaffOnly: 'Holdings — Notes — Staff only',
  statementsStatement: 'Holdings — Statements — Statement',
  statementsPublicNote: 'Holdings — Statements — Statement public note',
  statementsStaffNote: 'Holdings — Statements — Statement staff note',
  statementsForSupplementsStatement:
    'Holdings — Statements for supplements — Statement for supplement',
  statementsForSupplementsPublicNote:
    'Holdings — Statements for supplements — Statement for supplement public note',
  statementsForSupplementsStaffNote:
    'Holdings — Statements for supplements — Statement for supplement staff note',
  statementsForIndexesStatement: 'Holdings — Statements for indexes — Statement for indexes',
  statementsForIndexesPublicNote:
    'Holdings — Statements for indexes — Statement for indexes public note',
  statementsForIndexesStaffNote:
    'Holdings — Statements for indexes — Statement for indexes staff note',
  suppressFromDiscovery: 'Holdings — Suppress from discovery',
  statisticalCodeNames: 'Holdings — Statistical codes',
  statisticalCodeUuids: 'Holdings — Statistical code UUIDs',
  electronicAccessLinkText: 'Holdings — Electronic access — Link text',
  electronicAccessMaterialSpecified: 'Holdings — Electronic access — Material specified',
  electronicAccessURI: 'Holdings — Electronic access — URI',
  electronicAccessURLPublicNote: 'Holdings — Electronic access — URL public note',
  electronicAccessURLRelationship: 'Holdings — Electronic access — URL relationship',
  receivingHistoryChronology: 'Holdings — Receiving history — Chronology',
  receivingHistoryEnumeration: 'Holdings — Receiving history — Enumeration',
  receivingHistoryPublicDisplay: 'Holdings — Receiving history — Public display',
  holdingsStatisticalCodeUuids: 'Holdings — Statistical code UUIDs',
  holdingsStatisticalCodeNames: 'Holdings — Statistical codes',
  holdingsTags: 'Holdings — Tags',
  affiliationName: 'Holdings — Affiliation name',
  holdingsAdditionalCallNumbersCallNumber:
    'Holdings — Holdings additional call numbers — Call number',
  holdingsAdditionalCallNumbersPrefix: 'Holdings — Holdings additional call numbers — Prefix',
  holdingsAdditionalCallNumbersSuffix: 'Holdings — Holdings additional call numbers — Suffix',
  holdingsAdditionalCallNumbersType: 'Holdings — Holdings additional call numbers — Type',
  holdingsTypeType: 'Holdings type — Type',
  holdingsTypeUuid: 'Holdings type — Type UUID',
};
export const instanceFieldValues = {
  administrativeNotes: 'Instance — Administrative notes',
  affiliationName: 'Instance — Affiliation name',
  instanceId: 'Instance — Instance UUID',
  instanceTenantId: 'Instance — Tenant ID',
  instanceHrid: 'Instance — Instance HRID',
  indexTitle: 'Instance — Index title',
  instanceResourceTitle: 'Instance — Resource title',
  resourceType: 'Instance — Resource type',
  instanceSource: 'Instance — Source',
  instanceSourceUri: 'Instance — Instance source URI',
  instanceStatusCode: 'Instance status — Code',
  instanceStatusTerm: 'Instance status — Term',
  staffSuppress: 'Instance — Staff suppress',
  suppressFromDiscovery: 'Instance — Suppress from discovery',
  flagForDeletion: 'Instance — Flag for deletion',
  previouslyHeld: 'Instance — Previously held',
  recordVersion: 'Instance — Record version',
  createdDate: 'Instance — Created date',
  updatedDate: 'Instance — Updated date',
  catalogedDate: 'Instance — Cataloged date',
  date1: 'Instance — Date 1',
  date2: 'Instance — Date 2',
  instanceDateTypeName: 'Instance date type — Name',
  statisticalCodeNames: 'Instance — Statistical codes',
  statisticalCodeUuids: 'Instance — Statistical code UUIDs',
  languages: 'Instance — Languages',
  formatNames: 'Instance — Format names',
  modeOfIssuance: 'Instance — Mode of issuance',
  noteType: 'Instance — Notes — Note type',
  note: 'Instance — Notes — Note',
  noteStaffOnly: 'Instance — Notes — Staff only',
  publicationsPublisher: 'Instance — Publications — Publisher',
  publicationsRole: 'Instance — Publications — Publisher role',
  publicationsPlace: 'Instance — Publications — Place of publication',
  publicationsDate: 'Instance — Publications — Publication date',
  contributorName: 'Instance — Contributors — Name',
  contributorNameType: 'Instance — Contributors — Name type',
  contributorType: 'Instance — Contributors — Type',
  contributorTypeFreeText: 'Instance — Contributors — Type, free text',
  contributorPrimary: 'Instance — Contributors — Primary',
  contributors: 'Instance — Contributors',
  publicationRange: 'Instance — Publication range',
  publicationFrequency: 'Instance — Publication frequency',
  natureOfContent: 'Instance — Nature of content',
  editions: 'Instance — Editions',
  physicalDescriptions: 'Instance — Physical descriptions',
  alternativeTitles: 'Instance — Alternative titles',
  alternativeTitlesAlternativeTitle: 'Instance — Alternative titles — Alternative title',
  alternativeTitlesAlternativeTitleType: 'Instance — Alternative titles — Alternative title type',
  subjectsSubjectHeadings: 'Instance — Subjects — Subject headings',
  subjectsSubjectSource: 'Instance — Subjects — Subject source',
  subjectsSubjectType: 'Instance — Subjects — Subject type',
  identifiersIdentifier: 'Instance — Identifiers — Identifier',
  identifiersIdentifierType: 'Instance — Identifiers — Identifier type',
  classificationsClassification: 'Instance — Classifications — Classification',
  classificationsClassificationIdentifierType:
    'Instance — Classifications — Classification identifier type',
  electronicAccessLinkText: 'Instance — Electronic access — Link text',
  electronicAccessMaterialSpecified: 'Instance — Electronic access — Material specified',
  electronicAccessURI: 'Instance — Electronic access — URI',
  electronicAccessURLPublicNote: 'Instance — Electronic access — URL public note',
  electronicAccessURLRelationship: 'Instance — Electronic access — URL relationship',
  tags: 'Instance — Tags',
  series: 'Instance — Series',
  marcBibliographicMarcJsonb: 'MARC bibliographic — MARC jsonb',
  marcBibliographicState: 'MARC bibliographic — State',
  instanceShared: 'Instance — Shared',
};
export const itemFieldValues = {
  instanceId: 'Instance — Instance UUID',
  instanceHrid: 'Instance — Instance HRID',
  instanceTitle: 'Instance — Resource title',
  instanceLanguages: 'Instance — Languages',
  itemAccessionNumber: 'Item — Accession number',
  itemBarcode: 'Item — Barcode',
  itemCheckOutNotesNote: 'Item — Check out notes — Note',
  itemCheckOutNotesStaffOnly: 'Item — Check out notes — Staff only',
  itemCheckInNotesNote: 'Item — Check in notes — Note',
  itemCheckInNotesStaffOnly: 'Item — Check in notes — Staff only',
  itemCreatedDate: 'Item — Created date',
  itemStatus: 'Item — Status',
  itemHrid: 'Item — Item HRID',
  itemUuid: 'Item — Item UUID',
  itemEffectiveLibraryCode: 'Item effective library — Code',
  itemEffectiveLibraryName: 'Item effective library — Name',
  holdingsId: 'Holdings — UUID',
  holdingsHrid: 'Holdings — HRID',
  temporaryLocation: 'Item temporary location — Name',
  itemDiscoverySuppress: 'Item — Suppress from discovery',
  materialTypeName: 'Material type — Name',
  itemAdministrativeNotes: 'Item — Administrative notes',
  itemNotesNoteType: 'Item — Notes — Note type',
  itemNotesNote: 'Item — Notes — Note',
  itemNotesStaffOnly: 'Item — Notes — Staff only',
  electronicAccessLinkText: 'Item — Electronic access — Link text',
  electronicAccessMaterialSpecified: 'Item — Electronic access — Material specified',
  electronicAccessURI: 'Item — Electronic access — URI',
  electronicAccessURLPublicNote: 'Item — Electronic access — URL public note',
  electronicAccessURLRelationship: 'Item — Electronic access — URL relationship',
  yearCaption: 'Item — Year, caption',
  itemStatisticalCodeNames: 'Item — Statistical codes',
  itemTags: 'Item — Tags',
  itemFormerIdentifiers: 'Item — Former identifiers',
  affiliationName: 'Item — Affiliation name',
  instanceShared: 'Instance — Shared',
  statisticalCodeNames: 'Item — Statistical codes',
  itemAdditionalCallNumbersCallNumber: 'Item — Item additional call numbers — Call number',
  itemAdditionalCallNumbersPrefix: 'Item — Item additional call numbers — Prefix',
  itemAdditionalCallNumbersSuffix: 'Item — Item additional call numbers — Suffix',
  itemAdditionalCallNumbersType: 'Item — Item additional call numbers — Type',
  itemSortOrder: 'Item — Sort order',
  lastCheckInServicePointName: 'Last check in service point — Name',
  lastCheckInServicePointCode: 'Last check in service point — Code',
  lastCheckInServicePointDiscoveryDisplayName:
    'Last check in service point — Discovery display name',
  lastCheckInServicePointPickupLocation: 'Last check in service point — Pickup location',
  destinationServicePointName: 'Destination service point — Name',
  destinationServicePointCode: 'Destination service point — Code',
  destinationServicePointDiscoveryDisplayName: 'Destination service point — Discovery display name',
};
export const usersFieldValues = {
  expirationDate: 'User — Expiration date',
  externalSystemId: 'User — External system ID',
  firstName: 'User — First name',
  lastName: 'User — Last name',
  middleName: 'User — Middle name',
  patronGroup: 'Patron group — Name',
  preferredContactType: 'User — Preferred contact type',
  userActive: 'User — Active',
  userBarcode: 'User — Barcode',
  userDepartmentNames: 'User — Department names',
  userCreatedDate: 'User — User created date',
  userUpdatedDate: 'User — User updated date',
  userId: 'User — User UUID',
  userName: 'User — Username',
  userType: 'User — Type',
  userEmail: 'User — Email',
  userMobilePhone: 'User — Mobile phone',
  userAddress: 'User — Address',
  userAddressRegion: 'User — Address — Region',
  userAddressType: 'User — Address — Type',
  userAddressPostalCode: 'User — Address — Postal code',
  userAddressCity: 'User — Address — City',
  userAddressLine1: 'User — Address — Line 1',
  userAddressLine2: 'User — Address — Line 2',
  userAddressCountry: 'User — Address — Country',
  userAddressPrimaryAddress: 'User — Address — Primary address',
};
export const transactionFieldValues = {
  encumbranceAmountCredited: 'Transaction — Encumbrance amount credited',
  fromFundName: 'From fund — Name',
};
export const organizationFieldValues = {
  code: 'Organization — Code',
  name: 'Organization — Name',
  uuid: 'Organization — UUID',
  typeNames: 'Organization — Type names',
};
export const purchaseOrderLinesFieldValues = {
  poNumber: 'PO — PO number',
  poType: 'PO — Order type',
  paymentStatus: 'POL — Payment status',
  createdAt: 'POL — Created at',
  title: 'POL — Title or package',
  uuid: 'POL — UUID',
  costCurrency: 'POL — Cost currency',
  costPOLEstimatedPrice: 'POL — Cost PO line estimated price',
  locationsCode: 'POL — Locations — Code',
  vendorOrgEdiType: 'Vendor org — EDI vendor type',
  vendorOrgName: 'Vendor org — Name',
  acquisitionUnitNames: 'PO — Acquisition unit names',
  fundDistributionCode: 'POL — Fund distribution — Code',
  fundDistributionDistributionType: 'POL — Fund distribution — Distribution type',
  fundDistributionEncumbranceUUID: 'POL — Fund distribution — Encumbrance UUID',
  fundDistributionExpenseClass: 'POL — Fund distribution — Expense class',
  fundDistributionFund: 'POL — Fund distribution — Fund',
};
export const dateTimeOperators = [
  'Select operator',
  'equals',
  'not equal to',
  'greater than',
  'less than',
  'greater than or equal to',
  'less than or equal to',
  'is null/empty',
];
export const stringStoresUuidButMillionOperators = [
  'Select operator',
  'equals',
  'in',
  'not in',
  'is null/empty',
];
export const enumOperators = [
  'Select operator',
  'equals',
  'not equal to',
  'in',
  'not in',
  'is null/empty',
];
export const booleanOperators = ['Select operator', 'equals', 'not equal to', 'is null/empty'];
export const booleanOperatorsInRepeatableFields = ['Select operator', 'equals', 'is null/empty'];

export const QUERY_OPERATIONS = {
  PLACEHOLDER: 'Select operator',
  EQUAL: 'equals',
  NOT_EQUAL: 'not equal to',
  IN: 'in',
  NOT_IN: 'not in',
  IS_NULL: 'is null/empty',
  CONTAINS: 'contains',
  CONTAINS_ANY: 'contains any',
  START_WITH: 'starts with',
  GREATER_THAN: 'greater than',
  LESS_THAN: 'less than',
  GREATER_THAN_OR_EQUAL_TO: 'greater than or equal to',
  LESS_THAN_OR_EQUAL_TO: 'less than or equal to',
};

export const STRING_OPERATORS = {
  PLACEHOLDER: 'Select operator',
  EQUAL: 'equals',
  NOT_EQUAL: 'not equal to',
  CONTAINS: 'contains',
  START_WITH: 'starts with',
  IS_NULL: 'is null/empty',
};

export const STRING_STORES_UUID_OPERATORS = {
  PLACEHOLDER: 'Select operator',
  EQUAL: 'equals',
  NOT_EQUAL: 'not equal to',
  IN: 'in',
  NOT_IN: 'not in',
  IS_NULL: 'is null/empty',
};

// Operators of a range of MARC byte positions
export const MARC_POSITION_RANGE_OPERATORS = {
  PLACEHOLDER: 'Select operator',
  EQUAL: 'equals',
  NOT_EQUAL: 'not equal to',
  IN: 'in',
  NOT_IN: 'not in',
  CONTAINS: 'contains',
  START_WITH: 'starts with',
  IS_NULL: 'is null/empty',
};

export default {
  exists() {
    cy.expect(buildQueryModal.exists());
  },

  absent() {
    cy.expect(buildQueryModal.absent());
  },

  verify(firstline = true) {
    this.exists();
    this.testQueryDisabled();
    this.cancelDisabled(false);
    this.runQueryDisabled();
    this.xButttonDisabled(false);
    this.verifyModalContent(firstline);
  },

  verifyBuildQueryInFullScreenMode() {
    cy.get('[class^="LayerRoot"]')
      .should('have.css', 'top', '0px')
      .and('have.css', 'left', '0px')
      .and('have.css', 'width', '1920px')
      .and('have.css', 'height', '1024px');
  },

  verifyModalContent(firstline) {
    cy.get('[class^="headline"]').contains('Query');
    cy.get('[class^="queryArea"]').should('exist');
    cy.get('[class^="col-sm-4"][class*="headerCell"]').should('have.text', 'Field');
    cy.get('[class^="col-sm-1"][class*="headerCell"]').should('have.text', 'Actions');
    this.verifyEmptyField();
    cy.get('[class^="col-sm-1-"] [icon="plus-sign"]:not([disabled])');
    cy.get(`[class^="col-sm-1-"] [icon="trash"]${firstline ? '[disabled]' : ':not([disabled])'}`);
  },

  verifyEmptyField(row = 0) {
    cy.get(
      `[data-testid="row-${row}"] [class^="col-sm-4"] [class^="selectionControl"] [class^="singleValue"]`,
    ).should('have.text', 'Select field');
  },

  verifyEmptyOperator(row = 0) {
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-2"]`).children().should('not.exist');
  },

  verifyEmptyValue(row = 0) {
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-4"]`).eq(1).children().should('not.exist');
  },

  verifyFieldsSortedAlphabetically() {
    this.clickSelectFieldButton();
    cy.get('[class^=selectionListRoot] [role="listbox"] [role="option"]')
      .children()
      .then((optionsText) => {
        const textArray = optionsText.get().map((el) => el.innerText);
        const sortedArray = [...textArray].sort((a, b) => a - b);
        expect(sortedArray).to.eql(textArray);
      });
  },

  verifySubsetOfFieldsSortedAlphabetically(expectedAlphabeticalOptions) {
    this.clickSelectFieldButton();
    cy.get('[class^=selectionListRoot] [role="listbox"] [role="option"]')
      .children()
      .then((optionsText) => {
        const actualOptionsArray = optionsText.get().map((el) => el.innerText);

        // Find the indices of expected options in the actual array
        const foundIndices = expectedAlphabeticalOptions.map((option) => {
          const index = actualOptionsArray.indexOf(option);
          if (index === -1) {
            throw new Error(`Expected option "${option}" not found in actual options`);
          }
          return index;
        });

        // Verify that the indices are consecutive (each index should be previous index + 1)
        for (let i = 1; i < foundIndices.length; i++) {
          if (foundIndices[i] !== foundIndices[i - 1] + 1) {
            throw new Error(
              `Options "${expectedAlphabeticalOptions[i]}" are not consecutive in alphabetical order.`,
            );
          }
        }
      });
  },

  selectField(selection, row = 0) {
    cy.do(RepeatableFieldItem({ index: row }).find(fieldSelection).choose(selection));
    cy.wait(1000);
  },

  clickSelectFieldButton(row = 0) {
    cy.wait(300);
    cy.do(RepeatableFieldItem({ index: row }).find(fieldSelection).find(Button()).click());
  },

  typeInAndSelectField(string, row = 0) {
    cy.wait(1000);
    cy.do([
      RepeatableFieldItem({ index: row }).find(Selection()).open(),
      RepeatableFieldItem({ index: row }).find(Selection()).filter(string),
    ]);
    cy.do(RepeatableFieldItem({ index: row }).find(Selection()).chooseWithoutVerification(string));
    cy.wait(500);
  },

  filterFieldSelectionList(string, row = 0) {
    const targetField = RepeatableFieldItem({ index: row });

    cy.do([targetField.find(Selection()).open(), targetField.find(Selection()).filter(string)]);
  },

  verifyFilteredFieldOptions(searchText, expectedOptions, row = 0) {
    this.filterFieldSelectionList(searchText, row);
    expectedOptions.forEach((option) => {
      cy.expect(SelectionList().has({ optionList: including(option) }));
    });
    this.closeOpenedSelection();
  },

  verifyFilterOptionsListInputInFocus() {
    cy.get('input[aria-label=" options filter"]').should('be.focused');
  },

  verifyFieldOptionAbsentInTheList() {
    cy.expect(SelectionList().has({ optionList: ['-List is empty-'] }));
    this.closeOpenedSelection();
  },

  verifySelectedField(selection, row = 0) {
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-4"] [id^="selected-field-option-"]`).should(
      'have.text',
      selection,
    );
  },

  verifyOperatorColumn() {
    cy.get('[class^="col-sm-2"][class*="headerCell"]').should('have.text', 'Operator');
    cy.get(
      '[class^="col-sm-2"] [class^="selectControl"] option:contains("Select operator"):disabled',
    );
  },

  selectOperator(selection, row = 0) {
    cy.wait(1000);
    cy.do(
      RepeatableFieldItem({ index: row })
        .find(Select({ dataTestID: including('operator-option') }))
        .choose(selection),
    );
    cy.wait(1000);
  },

  verifySelectedOperator(selection, row = 0) {
    cy.expect(
      RepeatableFieldItem({ index: row })
        .find(Select({ dataTestID: including('operator-option') }))
        .has({ checkedOptionText: selection }),
    );
  },

  verifyRowDoesNotContain(content, row = 0) {
    cy.get(`[data-testid="row-${row}"]`).should('not.contain.text', content);
  },

  verifyOperatorsList(operators, row = 0) {
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-2"] [class^="selectControl"] option`).then(
      (options) => {
        const textArray = options.get().map((el) => el.label);
        const expectedOperators = Object.values(operators);
        expect(textArray).to.eql(
          expectedOperators,
          `Expected operators list to match for row ${row}.\nExpected: [${expectedOperators.join(', ')}]\nActual: [${textArray.join(', ')}]`,
        );
      },
    );
  },

  verifyQueryAreaContent(content) {
    cy.get('[class^="queryArea"]').should('have.text', content);
  },

  getQueryAreaContent() {
    return cy.get('[class^="queryArea"]').invoke('text');
  },

  verifyQueryAreaDoesNotContain(content) {
    cy.get('[class^="queryArea"]').should(($queryArea) => {
      expect($queryArea.text().toLowerCase()).not.to.include(content.toLowerCase());
    });
  },

  verifyQueryTextboxReadOnly() {
    cy.get('[class^="queryArea"]').should('exist');
    cy.get('[class^="queryArea"] input').should('not.exist');
  },

  verifyQueryTextboxResizable() {
    cy.get('[class^="queryArea"]').should('have.css', 'resize', 'vertical');
  },

  verifyValueColumn() {
    cy.get('[class^="col-sm-4"][class*="headerCell"]').contains('Value');
  },

  closeOpenedSelection() {
    cy.do(buildQueryModal.click());
    cy.expect(SelectionList().absent());
  },

  verifyOptionsInValueSelect(expectedOptions, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(valueSelection);
    cy.do(targetSelection.open());
    cy.expect(SelectionList().has({ optionList: expectedOptions }));
    this.closeOpenedSelection();
  },

  verifyOptionsInValueSelectWhenUnsorted(expectedOption, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(valueSelection);
    cy.do(targetSelection.open());

    cy.then(() => {
      return SelectionList({ placeholder: 'Filter options list' }).optionList();
    }).then((options) => {
      const sortedExpectedOptions = expectedOption.sort();

      expect(options).to.deep.equal(sortedExpectedOptions);
    });
    this.closeOpenedSelection();
  },

  verifyValueSelectContainsOptions(expectedOptions, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(valueSelection);
    cy.do(targetSelection.open());
    cy.then(() => SelectionList().optionList()).then((actualOptions) => {
      expectedOptions.forEach((option) => {
        expect(actualOptions, `Value dropdown options for row ${row}`).to.include(option);
      });
    });
    this.closeOpenedSelection();
  },

  verifyFilteredOptionsInValueSelect(searchText, expectedOptions, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(valueSelection);
    cy.do(targetSelection.open());
    cy.do(SelectionList().filter(searchText));
    cy.expect(SelectionList().has({ optionList: expectedOptions }));
    this.closeOpenedSelection();
  },

  verifyFieldSearchDoesNotFilterAvailableOptions(searchText, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(fieldSelection);
    cy.do(targetSelection.open());
    // Capture the complete field list before entering symbol search text.
    cy.then(() => SelectionList().optionList()).then((allFieldOptionsBeforeSearch) => {
      cy.do(SelectionList().filter(searchText));
      cy.expect(SelectionList().has({ optionList: allFieldOptionsBeforeSearch }));
    });
    this.closeOpenedSelection();
  },

  verifyAllAvailableFieldOptions(expectedFields, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(fieldSelection);
    cy.do(targetSelection.open());
    expectedFields.forEach((field) => {
      cy.expect(SelectionList().has({ optionList: including(field) }));
    });
    this.closeOpenedSelection();
  },

  verifyAvailableFieldOptionsBySearch(expectedFields, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(fieldSelection);

    expectedFields.forEach((field) => {
      // Large FQM field lists are virtualized, so an unfiltered optionList only contains
      // the rows currently mounted in the dropdown. Searching mounts the relevant option.
      cy.do([targetSelection.open(), targetSelection.filter(field)]);
      cy.expect(SelectionList().has({ optionList: including(field) }));
      cy.do(targetSelection.filter(''));
      this.closeOpenedSelection();
    });
  },

  verifyFieldOptionAbsent(expectedFields, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(fieldSelection);
    cy.do(targetSelection.open());
    expectedFields.forEach((field) => {
      cy.expect(SelectionList().has({ optionList: not(including(field)) }));
    });
    this.closeOpenedSelection();
  },

  verifyFieldOptionExists(expectedFields, row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(fieldSelection);
    cy.do(targetSelection.open());
    expectedFields.forEach((field) => {
      cy.expect(SelectionList().has({ optionList: including(field) }));
    });
    this.closeOpenedSelection();
  },

  pickDate(date, row = 0) {
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-4"] [placeholder="MM/DD/YYYY"]`).should(
      'exist',
    );
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-4"] [icon="calendar"]`).should('exist');
    cy.do(RepeatableFieldItem({ index: row }).find(TextField()).fillIn(date));
  },

  verifyDatePlaceholder(row = 0) {
    cy.expect([
      RepeatableFieldItem({ index: row })
        .find(TextField({ placeholder: 'MM/DD/YYYY' }))
        .exists(),
    ]);
  },

  openCalendar(row = 0) {
    cy.do(
      RepeatableFieldItem({ index: row })
        .find(Button({ icon: 'calendar' }))
        .click(),
    );
  },

  verifyCalendarOpenedDate(date) {
    // date is expected to be in format MM/DD/YYYY, e.g. 12/31/2024
    const [month, day, year] = date.split('/');
    const monthName = new Date(year, month - 1).toLocaleString('en-US', { month: 'long' });

    cy.expect(Calendar().has({ day, month: monthName, year }));
  },

  selectDayFromCalendar(date) {
    // date is expected to be in format MM/DD/YYYY, e.g. 12/31/2024
    cy.get(`[data-test-date="${date}"]`).click();
  },

  verifySelectedDateInCalendar(date, row = 0) {
    cy.expect(
      RepeatableFieldItem({ index: row })
        .find(TextField({ placeholder: 'MM/DD/YYYY' }))
        .has({ value: date }),
    );
  },

  populateFiled(filedType, value) {
    switch (filedType) {
      case 'input':
        this.fillInValueTextfield(value);
        break;
      case 'select':
        this.chooseValueSelect(value);
        break;
      default:
        cy.log('No such type');
        break;
    }
  },

  fillInValueTextfield(text, row = 0) {
    cy.do(RepeatableFieldItem({ index: row }).find(TextField()).fillIn(text));
  },

  verifyTextFieldValue(expectedValue, row = 0) {
    cy.expect(RepeatableFieldItem({ index: row }).find(TextField()).has({ value: expectedValue }));
  },

  chooseValueSelect(choice, row = 0) {
    cy.do(RepeatableFieldItem({ index: row }).find(valueSelection).choose(choice));
    cy.wait(1000);
  },

  /**
   * Selects one value from a searchable, potentially virtualized value list.
   *
   * @param {string} choice Exact displayed option to select.
   * @param {number} [row=0] Zero-based query-condition row containing the value control.
   */
  chooseValueSelectBySearch(choice, row = 0) {
    // Selection.open() crashes in Cypress 12 for this asynchronously rendered value
    // control. Limit the DOM workaround to opening it; use interactors for the list.
    cy.get(`[data-testid="row-${row}"] [data-testid^="data-input-select-"] button`).click();
    cy.then(() => cy.do(SelectionList().filter(choice)));
    cy.then(() => cy.do(SelectionList().select(choice)));
    cy.wait(1000);
  },

  verifySelectedValue(expectedValue, row = 0) {
    cy.expect(
      RepeatableFieldItem({ index: row }).find(valueSelection).has({ singleValue: expectedValue }),
    );
  },

  verifySearchableFilterExists(row = 0) {
    const targetSelection = RepeatableFieldItem({ index: row }).find(valueSelection);
    cy.do(targetSelection.open());
    cy.expect(SelectionList({ placeholder: 'Filter options list' }).exists());
    this.closeOpenedSelection();
  },

  selectDuplicateOptionByText(value, row = 0, optionIndex = 0) {
    // Open the dropdown if not already open - target the Value column button
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-4"]`)
      .eq(1)
      .find('[class^="selectionControl"] button')
      .first()
      .then(($button) => {
        const isOpen = $button.attr('aria-expanded') === 'true';
        if (!isOpen) {
          cy.wrap($button).click();
          cy.wait(500);
        }
      });

    // Find all options matching the value text and click the one at the specified index
    cy.get('[class^="selectionListRoot"][id*="container-selection"]').within(() => {
      cy.get('li[role="option"]').then(($options) => {
        const matchingOptions = [];
        $options.each((index, option) => {
          const optionText = Cypress.$(option).find('[data-test-selection-option-segment]').text();
          if (optionText === value) {
            matchingOptions.push(index);
          }
        });

        if (matchingOptions.length === 0) {
          throw new Error(`No option found with value: "${value}"`);
        }

        if (optionIndex >= matchingOptions.length) {
          throw new Error(
            `Option index ${optionIndex} is out of bounds. Found ${matchingOptions.length} option(s) with value "${value}"`,
          );
        }

        const targetIndex = matchingOptions[optionIndex];
        cy.get('li[role="option"]').eq(targetIndex).click();
      });
    });

    cy.wait(1000);
  },

  fillInValueMultiselect(text, row = 0, { exactMatch = false } = {}) {
    cy.do([RepeatableFieldItem({ index: row }).find(MultiSelect()).fillIn(text)]);
    cy.wait(2000);
    if (exactMatch) {
      cy.do([MultiSelectOption(text).click()]);
    } else {
      cy.do([MultiSelectOption(including(text)).click()]);
    }
    cy.do(buildQueryModal.click());
  },

  chooseFromValueMultiselect(text, row = 0, { exactMatch = false } = {}) {
    cy.do([RepeatableFieldItem({ index: row }).find(MultiSelect()).toggle()]);
    if (exactMatch) {
      cy.do([MultiSelectOption(text).click(), buildQueryModal.click()]);
    } else {
      cy.do([MultiSelectOption(including(text)).click(), buildQueryModal.click()]);
    }
    cy.wait(1000);
  },

  verifyValueMultiselectMenuIncludesOption(expectedOption, row = 0) {
    cy.do([RepeatableFieldItem({ index: row }).find(MultiSelect()).toggle()]);
    cy.then(() => MultiSelectMenu().optionList()).then((options) => {
      const hasMatch = options.some((option) => {
        return option.includes(expectedOption);
      });

      // eslint-disable-next-line no-unused-expressions
      expect(
        hasMatch,
        `Expected to find option containing "${expectedOption}". Available options: [${options.join(', ')}]`,
      ).to.be.true;
    });
    cy.do([RepeatableFieldItem({ index: row }).find(MultiSelect()).toggle()]);
  },

  verifExactListOfOptionsInMultiselectMenu(arrayOfExpectedOptions, row = 0) {
    cy.do([RepeatableFieldItem({ index: row }).find(MultiSelect()).toggle()]);
    cy.then(() => MultiSelectMenu().optionList()).then((actualOptions) => {
      const sortedActualOptions = [...actualOptions].sort();
      const sortedExpectedOptions = [...arrayOfExpectedOptions].sort();
      expect(
        sortedActualOptions,
        `Expected options to match: [${sortedExpectedOptions.join(', ')}]`,
      ).to.deep.equal(sortedExpectedOptions);
    });
    cy.do([RepeatableFieldItem({ index: row }).find(MultiSelect()).toggle()]);
  },

  verifySelectedMultiselectValue(expectedValue, row = 0) {
    const selected = Array.isArray(expectedValue) ? expectedValue : [expectedValue];

    cy.expect(RepeatableFieldItem({ index: row }).find(MultiSelect()).has({ selected }));
  },

  selectAllMatchingFromMultiselect(text, row = 0) {
    cy.do([RepeatableFieldItem({ index: row }).find(MultiSelect()).toggle()]);
    cy.wait(1500);

    const clickNext = () => {
      cy.get('body').then(($body) => {
        const $unselected = $body.find(
          '[role="listbox"]:visible [role="option"][aria-selected="false"]',
        );

        let found = false;
        $unselected.each((i, el) => {
          if (!found && Cypress.$(el).text().trim().includes(text)) {
            found = true;
            cy.wrap(el).click();
            cy.wait(1000);
            clickNext();
            return false; // break the loop
          }
          return true; // continue the loop
        });
      });
    };

    clickNext();
    cy.wait(500);
    cy.do(buildQueryModal.click());
    cy.wait(1000);
  },

  removeValueFromMultiselect(text) {
    cy.get(`[id^="${text}-0_multiselect_selected_label"]`)
      .siblings('[icon="times"]')
      .focus()
      .click();
  },

  selectValueFromSelect(selection, row = 0) {
    cy.do(
      RepeatableFieldItem({ index: row })
        .find(
          Selection({
            dataTestId: or(
              'data-input-select-boolType',
              'data-input-select-booleanType',
              including('data-input-select-single'),
            ),
          }),
        )
        .choose(selection),
    );
  },

  cancelDisabled(disabled = true) {
    cy.expect(cancelButton.has({ disabled }));
  },

  clickCancel() {
    cy.do(cancelButton.click());
  },

  testQueryDisabled(disabled = true) {
    cy.expect(testQueryButton.has({ disabled }));
  },

  runQueryDisabled(disabled = true) {
    cy.expect(runQueryButton.has({ disabled }));
  },

  xButttonDisabled(disabled = true) {
    cy.expect(xButton.has({ disabled }));
  },

  clickXButtton() {
    cy.do(xButton.click());
  },

  addNewRow(row = 0) {
    cy.do(RepeatableFieldItem({ index: row }).find(plusButton).click());
  },

  verifyBooleanColumn(row = 1) {
    cy.get('[class^="col-sm-1"][class*="headerCell"]').contains('Boolean');
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-1"] [class^="selectControl"]`)
      .find('option')
      .should('have.length', 1)
      .and('have.text', ...booleanValues);
  },

  verifyBooleanColumnAbsent() {
    cy.get('[class^="col-sm-1"][class*="headerCell"]').should('not.contain.text', 'Boolean');
  },

  verifyValueInBooleanColumn(value, row = 1) {
    cy.get(`[data-testid="row-${row}"] [class^="col-sm-1"] [class^="selectControl"]`).should(
      'contain.text',
      value,
    );
  },

  verifyPlusAndTrashButtonsDisabled(row = 0, plusDisabled = true, trashDisabled = true) {
    cy.expect([
      RepeatableFieldItem({ index: row }).find(plusButton).has({ disabled: plusDisabled }),
      RepeatableFieldItem({ index: row }).find(trashButton).has({ disabled: trashDisabled }),
    ]);
  },

  clickGarbage(row = 1) {
    cy.do(RepeatableFieldItem({ index: row }).find(trashButton).click());
  },

  clickTestQuery() {
    cy.wait(1000);
    cy.do(testQueryButton.click());
    cy.expect([HTML('Executing test query...').exists(), Spinner().exists()]);
    this.runQueryDisabled();
    this.cancelDisabled(false);
  },

  testQuery() {
    cy.do(testQueryButton.click());
    cy.expect([HTML('Executing test query...').exists(), Spinner().exists()]);
  },

  waitForQueryTestToFinish() {
    cy.contains(/^Query returns/, { timeout: 60000 }).should('be.visible');
    this.runQueryDisabled(false);
  },

  verifyPreviewOfRecordsMatched() {
    cy.expect([MultiColumnList().exists(), showColumnsButton.exists()]);
    this.testQueryDisabled(false);
    this.cancelDisabled(false);
    this.runQueryDisabled(false);
    cy.contains('h3', /^Query returns/).then(($element) => {
      cy.wrap($element)
        .invoke('text')
        .then((text) => {
          const numberMatches = text.match(/[\d,]+/g);
          const [totalRecordsStr, previewRecordsStr] = numberMatches;
          const previewRecords = Number(previewRecordsStr.replace(/,/g, ''));
          const previewLabel = `Previewing the first ${Math.min(previewRecords, 100)} ${pluralize(previewRecords, 'record')}.`;
          expect(
            text.startsWith(
              `Query returns ${totalRecordsStr} ${pluralize(previewRecords, 'record')}.`,
            ),
          ).to.equal(true);
          expect(previewLabel).to.equal(
            `Previewing the first ${Math.min(previewRecords, 100)} ${pluralize(previewRecords, 'record')}.`,
          );
        });
    });
  },

  verifyNumberOfRowsInPreviewTable(expectedNumberOfRows) {
    cy.expect(buildQueryModal.find(MultiColumnList()).has({ rowCount: expectedNumberOfRows }));
  },

  verifyPreviewTableContainsRowWithValuesInOrder(expectedText) {
    cy.get('[id="results-viewer-table"] [data-row-index]').then(($rows) => {
      const rowTexts = $rows.toArray().map((row) => row.innerText.trim());
      const found = rowTexts.some((text) => text === expectedText.trim());
      // eslint-disable-next-line no-unused-expressions
      expect(found, `Expected a row with exact text: "${expectedText}"`).to.be.true;
    });
  },

  verifyAllPreviewRowsContain(expectedText) {
    cy.get('[id="results-viewer-table"] [data-row-index]').should(($rows) => {
      expect($rows.length, 'preview rows').to.be.greaterThan(0);
      [...$rows].forEach((row) => expect(row.innerText).to.contain(expectedText));
    });
  },

  /**
   * Verifies how many preview rows belong to one test entity.
   *
   * This is useful for non-unique query conditions in shared tenants, where unrelated
   * records may also match but the current run must still contribute an exact row count.
   *
   * @param {string} expectedText Run-specific text present in each target row.
   * @param {number} expectedCount Exact number of matching preview rows.
   */
  verifyPreviewRowsWithContentCount(expectedText, expectedCount) {
    const scrollableSelector = 'div[aria-label="Build query"] div[class^="mclScrollable"]';
    const rowSelector = '[id="results-viewer-table"] [data-row-index]';

    cy.get(scrollableSelector).then(($scrollable) => {
      const element = $scrollable[0];
      const maxTop = Math.max(element.scrollHeight - element.clientHeight, 0);
      const verticalStep = Math.max(Math.floor(element.clientHeight * 0.8), 1);
      const topPositions = [];
      const matchingRowIndexes = new Set();

      for (let top = 0; top < maxTop; top += verticalStep) topPositions.push(top);
      topPositions.push(maxTop);

      const inspectPosition = (index) => {
        if (index >= topPositions.length) {
          expect(
            [...matchingRowIndexes],
            `preview rows containing "${expectedText}"`,
          ).to.have.length(expectedCount);
          return undefined;
        }

        return cy
          .wrap($scrollable, { log: false })
          .scrollTo('left', topPositions[index], {
            duration: 0,
            ensureScrollable: false,
            log: false,
          })
          .wait(100, { log: false })
          .then(() => {
            Cypress.$(rowSelector).each((_, row) => {
              if (row.innerText.includes(expectedText)) {
                matchingRowIndexes.add(row.getAttribute('data-row-index'));
              }
            });
            return inspectPosition(index + 1);
          });
      };

      return inspectPosition(0);
    });
  },

  verifyRecordWithContent(content) {
    cy.expect(buildQueryModal.find(MultiColumnListCell({ content })).exists());
  },

  /**
   * Finds content anywhere in the virtualized query-preview grid.
   *
   * Use this for wide or tall composite record types whose off-screen cells are
   * removed from the DOM. Ordinary previews should use {@link verifyRecordWithContent}.
   *
   * @param {string} content Cell content to locate.
   */
  verifyRecordWithContentAcrossPreviewTable(content) {
    const scrollableSelector = 'div[aria-label="Build query"] div[class^="mclScrollable"]';
    const tableSelector = 'div[aria-label="Build query"] [id="results-viewer-table"]';

    cy.get(scrollableSelector).then(($scrollable) => {
      const element = $scrollable[0];
      const maxLeft = Math.max(element.scrollWidth - element.clientWidth, 0);
      const maxTop = Math.max(element.scrollHeight - element.clientHeight, 0);
      const horizontalStep = Math.max(Math.floor(element.clientWidth * 0.8), 1);
      const leftPositions = [];

      for (let left = 0; left < maxLeft; left += horizontalStep) leftPositions.push(left);
      leftPositions.push(maxLeft);

      // The preview renders only a small vertical window. Searching its top and bottom
      // is sufficient for the bounded query previews used by Lists (at most ten rows).
      const topPositions = maxTop > 0 ? [0, maxTop] : [0];
      const positions = topPositions.flatMap((top) => leftPositions.map((left) => ({ left, top })));

      const searchPosition = (index) => {
        if (index >= positions.length) {
          throw new Error(`Could not find preview-table content: "${content}"`);
        }

        const { left, top } = positions[index];
        return cy
          .wrap($scrollable, { log: false })
          .scrollTo(left, top, { duration: 0, ensureScrollable: false, log: false })
          .wait(100, { log: false })
          .then(() => {
            if (Cypress.$(tableSelector).text().includes(content)) return undefined;
            return searchPosition(index + 1);
          });
      };

      return searchPosition(0);
    });
  },

  verifyQueryReturnsNoResults() {
    cy.expect([
      HTML('Query returns no records.').exists(),
      HTML('The list contains no items').exists(),
    ]);
  },

  verifyValueMultiselectContainsValuesFromPreviewTableColumn(
    columnName,
    row = 0,
    closeDropdownAfterVerification = false,
  ) {
    const valuesFromPreviewTableColumn = [];
    const emptyCellPlaceholder = '-';

    cy.do(previewTable.scrollHeaderIntoView(columnName));
    cy.expect(previewTable.find(MultiColumnListHeader(columnName)).exists());
    cy.then(() => previewTable.rowCount()).then((rowCount) => {
      cy.wrap([...Array(rowCount).keys()])
        .each((rowIndex) => {
          return cy.do(
            previewTable
              .find(MultiColumnListRow({ indexRow: `row-${rowIndex}` }))
              .find(MultiColumnListCell({ column: columnName }))
              .perform((element) => {
                const value = element.textContent.trim();
                // Empty cells in the preview table are rendered as "-", but the value dropdown
                // contains only real values.
                if (value && value !== emptyCellPlaceholder) {
                  valuesFromPreviewTableColumn.push(value);
                }
              }),
          );
        })
        .then(() => {
          const uniqueValues = [...new Set(valuesFromPreviewTableColumn)];
          const valueMultiSelect = RepeatableFieldItem({ index: row }).find(MultiSelect());

          expect(
            uniqueValues,
            `Values from preview table column ${columnName}`,
          ).to.have.length.greaterThan(0);
          cy.do(valueMultiSelect.open());
          cy.wrap(uniqueValues).each((value) => {
            cy.do(valueMultiSelect.fillIn(value));
            cy.expect(MultiSelectOption(including(value)).exists());
          });
          if (closeDropdownAfterVerification) cy.do(buildQueryModal.click());
        });
    });
  },

  clickRunQueryAndSave() {
    cy.wait(1000);
    cy.do(runQueryAndSave.click());
    cy.wait(3000);
  },

  runQueryAndSaveDisabled(disabled = true) {
    cy.expect(runQueryAndSave.has({ disabled }));
  },

  clickRunQuery() {
    cy.do(runQueryButton.click());
  },

  clickOrganizationLookup(row = 0) {
    cy.do(RepeatableFieldItem({ index: row }).find(Button('Organization look-up')).click());
  },

  verifyClosed() {
    cy.do(buildQueryModal.absent());
  },

  buildQueryButtonDisabled(disabled = true) {
    cy.do(buildQueryButton.has({ disabled }));
  },

  waitForQueryCompleted(allias, maxRetries = 60) {
    let retries = 0;

    function checkResponse() {
      return cy.wait(allias, { timeout: 20000 }).then((interception) => {
        if (interception.response.body.totalRecords === 0) {
          retries++;
          if (retries > maxRetries) {
            throw new Error(
              'Exceeded maximum retry attempts waiting for totalRecords to not equal 0',
            );
          }
          cy.wait(1000);
          checkResponse();
        }
      });
    }
    checkResponse();
  },

  verifyNumberOfMatchedRecords(numberOfMatchedRecords) {
    cy.wait(4000);
    cy.contains('h3', /^Query returns/).then(($element) => {
      cy.wrap($element)
        .invoke('text')
        .then((text) => {
          if (numberOfMatchedRecords) {
            const recordText = pluralize(numberOfMatchedRecords, 'record');
            const previewCount = numberOfMatchedRecords > 100 ? 100 : numberOfMatchedRecords;
            const previewText = pluralize(previewCount, 'record');

            expect(text).to.equal(
              `Query returns ${numberOfMatchedRecords} ${recordText}. Previewing the first ${previewCount} ${previewText}:`,
            );
          } else {
            expect(text).to.equal('Query returns no records.');
            cy.get('[class^="emptyMessage--"]').should('have.text', 'The list contains no items');
          }
        });
    });
  },

  getNumberOfMatchedRecords() {
    return cy.contains('h3', /^Query returns/).then(($element) => {
      const text = $element.text();
      const numberMatches = text.match(/[\d,]+/g);
      if (numberMatches && numberMatches.length > 0) {
        const count = Number(numberMatches[0].replace(/,/g, ''));
        return cy.wrap(count);
      }
      return cy.wrap(0);
    });
  },

  verifyMatchedRecordsByIdentifier(identifier, columnName, value) {
    cy.then(() => buildQueryModal.find(MultiColumnListCell(identifier)).row()).then((index) => {
      cy.expect(
        buildQueryModal
          .find(MultiColumnListRow({ indexRow: `row-${index}` }))
          .find(MultiColumnListCell({ column: columnName, content: value }))
          .exists(),
      );
    });
  },

  verifyMatchedRecordsIncludesByIdentifier(identifier, columnName, value) {
    cy.then(() => buildQueryModal.find(MultiColumnListCell(identifier)).row()).then((index) => {
      cy.expect(
        buildQueryModal
          .find(MultiColumnListRow({ indexRow: `row-${index}` }))
          .find(MultiColumnListCell({ column: columnName, content: including(value) }))
          .exists(),
      );
    });
  },

  verifyMatchedRecordInMultipleColumnsByIdentifier(identifier, columnHeaderAndValues) {
    cy.then(() => buildQueryModal.find(MultiColumnListCell(identifier)).row()).then((index) => {
      columnHeaderAndValues.forEach((pair) => {
        cy.expect(
          buildQueryModal
            .find(MultiColumnListRow({ indexRow: `row-${index}` }))
            .find(MultiColumnListCell({ column: pair.header, content: pair.value }))
            .exists(),
        );
      });
    });
  },

  verifyRecordWithIdentifierAbsentInResultTable(identifier, timeout = 2000) {
    cy.wait(timeout);
    cy.expect(buildQueryModal.find(MultiColumnListCell(identifier)).absent());
  },

  verifyResultsTableAbsent() {
    cy.expect(buildQueryModal.find(MultiColumnList({ id: 'results-viewer-table' })).absent());
  },

  /**
   * Verifies the headers and rows of an embedded table in a query-preview record.
   *
   * @param {string} tableType Key from {@link embeddedTableHeadersMap}.
   * @param {string|number} identifier Visible cell value identifying the record, or a zero-based
   *   preview row index when the identifier column is unmounted by horizontal virtualization.
   * @param {object|object[]} expectedData Complete embedded-table row or rows to verify.
   * @param {number} [tableIndex=0] Embedded-table index when a record contains multiple tables.
   */
  verifyEmbeddedTableInQueryModal(
    tableType,
    identifier,
    expectedData, // Can be a single object or array of objects
    tableIndex = 0, // Can be used to specify which table to check if there are multiple embeded tables in the same row (default is 0, the first table)
  ) {
    const headers = embeddedTableHeadersMap[tableType];
    if (!headers) {
      throw new Error(
        `Unknown table type: ${tableType}. Available types: ${Object.keys(embeddedTableHeadersMap).join(', ')}`,
      );
    }

    // Normalize input to always be an array
    const dataToVerify = Array.isArray(expectedData) ? expectedData : [expectedData];

    const verifyRow = (rowIndex) => {
      // Find the DynamicTable specifically within this row
      cy.get(`div[aria-label="Build query"] [data-row-index="row-${rowIndex}"]`).within(() => {
        // Verify table headers
        cy.get('[class^="DynamicTable-"]')
          .eq(tableIndex)
          .find('tr')
          .eq(0)
          .then((headerRow) => {
            const headerCells = headerRow.find('th');

            headers.forEach((header, index) => {
              cy.wrap(headerCells.eq(index)).should('have.text', header);
            });
          });

        // Verify each expected row exists by finding a row containing all expected values
        dataToVerify.forEach((dataObj) => {
          const expectedValues = extractValuesForTableType(tableType, dataObj);

          // Find a table row that contains all expected values for this data object
          cy.get('[class^="DynamicTable-"]')
            .find('tbody tr')
            .should(($rows) => {
              // Check if any row contains all our expected values
              const matchingRow = Array.from($rows).find((row) => {
                const rowText = Cypress.$(row).text().trim();
                const expectedRowText = expectedValues.join('').trim();
                return rowText === expectedRowText;
              });

              if (!matchingRow) {
                throw new Error(
                  `Could not find a row in table "${tableType}" containing all values: [${expectedValues.join(', ')}] for entity with identifier "${identifier}"`,
                );
              }
            });
        });
      });
    };

    // A numeric identifier addresses a preview row directly. This is required when
    // horizontal virtualization unmounts the otherwise suitable identifier column.
    if (Number.isInteger(identifier)) {
      verifyRow(identifier);
    } else {
      cy.then(() => buildQueryModal.find(MultiColumnListCell(identifier)).row()).then(verifyRow);
    }
  },

  verifyElectronicAccessEmbeddedTableInQueryModal(
    instanceIdentifier,
    expectedElectronicAccess, // Can be a single electronic access object or array of objects
  ) {
    this.verifyEmbeddedTableInQueryModal(
      'electronicAccess',
      instanceIdentifier,
      expectedElectronicAccess,
    );
  },

  verifyNotesEmbeddedTableInQueryModal(
    instanceIdentifier,
    expectedNotes, // Can be a single note object or array of note objects, ex: { noteType: 'action', note: 'test note', staffOnly: false }
  ) {
    this.verifyEmbeddedTableInQueryModal('notes', instanceIdentifier, expectedNotes);
  },

  verifyStatementsEmbeddedTableInQueryModal(
    instanceIdentifier,
    expectedStatements, // Can be a single statement object or array of statement objects, ex: { statement: 'test statement', note: 'test note', staffNote: 'test staff note' }
  ) {
    this.verifyEmbeddedTableInQueryModal('statements', instanceIdentifier, expectedStatements);
  },

  verifyStatementsForSupplementsEmbeddedTableInQueryModal(
    instanceIdentifier,
    expectedStatements, // Can be a single statement object or array of statement objects, ex: { statement: 'test statement', note: 'test note', staffNote: 'test staff note' }
  ) {
    this.verifyEmbeddedTableInQueryModal(
      'statementsForSupplements',
      instanceIdentifier,
      expectedStatements,
    );
  },

  verifyStatementsForIndexesEmbeddedTableInQueryModal(
    instanceIdentifier,
    expectedStatements, // Can be a single statement object or array of statement objects, ex: { statement: 'test statement', note: 'test note', staffNote: 'test staff note' }
  ) {
    this.verifyEmbeddedTableInQueryModal(
      'statementsForIndexes',
      instanceIdentifier,
      expectedStatements,
    );
  },

  verifyReceivingHistoryEmbeddedTableInQueryModal(instanceIdentifier, expectedReceivingHistory) {
    this.verifyEmbeddedTableInQueryModal(
      'receivingHistory',
      instanceIdentifier,
      expectedReceivingHistory,
    );
  },

  verifyContributorsEmbeddedTableInQueryModal(
    instanceIdentifier,
    expectedContributors,
    tableIndex = 0,
  ) {
    this.verifyEmbeddedTableInQueryModal(
      'contributors',
      instanceIdentifier,
      expectedContributors,
      tableIndex,
    );
  },

  verifyAlternativeTitlesEmbeddedTableInQueryModal(
    instanceIdentifier,
    expectedAlternativeTitles,
    tableIndex = 0,
  ) {
    this.verifyEmbeddedTableInQueryModal(
      'alternativeTitles',
      instanceIdentifier,
      expectedAlternativeTitles,
      tableIndex,
    );
  },

  verifySubjectsEmbeddedTableInQueryModal(instanceIdentifier, expectedSubjects) {
    this.verifyEmbeddedTableInQueryModal('subjects', instanceIdentifier, expectedSubjects);
  },

  verifyPublicationsEmbeddedTableInQueryModal(
    instanceIdentifier,
    expectedPublications, // Can be a single publication object or array of publication objects, ex: { publisher: 'test publisher', role: 'test role', place: 'test place', dateOfPublication: 'test date' }
  ) {
    this.verifyEmbeddedTableInQueryModal('publications', instanceIdentifier, expectedPublications);
  },

  verifyIdentifiersEmbeddedTableInQueryModal(instanceIdentifier, expectedIdentifiers) {
    this.verifyEmbeddedTableInQueryModal('identifiers', instanceIdentifier, expectedIdentifiers);
  },

  verifyClassificationsEmbeddedTableInQueryModal(instanceIdentifier, expectedClassifications) {
    this.verifyEmbeddedTableInQueryModal(
      'classifications',
      instanceIdentifier,
      expectedClassifications,
    );
  },

  verifyPOLFundDistributionEmbeddedTableInQueryModal(identifier, expectedFundValues) {
    this.verifyEmbeddedTableInQueryModal('polFundDistribution', identifier, expectedFundValues);
  },

  /**
   * Verifies the complete PO-line payment-term schedule in a query-preview record.
   *
   * @param {string|number} identifier Visible record identifier or zero-based preview row index.
   * @param {object|object[]} expectedPaymentTerms Complete expected payment-term schedule.
   * @param {number} [tableIndex=0] Payment-terms table index within the preview row.
   */
  verifyPOLPaymentTermsEmbeddedTableInQueryModal(identifier, expectedPaymentTerms, tableIndex = 0) {
    const expectedRows = Array.isArray(expectedPaymentTerms) ? expectedPaymentTerms.length : 1;

    this.verifyEmbeddedTableInQueryModal(
      'polPaymentTerms',
      identifier,
      expectedPaymentTerms,
      tableIndex,
    );

    // Payment-term expectations describe the complete schedule, including an empty
    // fiscal-year card. Assert its exact size so unexpected duplicate/missing terms
    // cannot pass merely because every supplied row was found.
    const verifyNumberOfRows = (rowIndex) => {
      cy.get(`div[aria-label="Build query"] [data-row-index="row-${rowIndex}"]`)
        .find('[class^="DynamicTable-"]')
        .eq(tableIndex)
        .find('tbody tr')
        .should('have.length', expectedRows);
    };

    if (Number.isInteger(identifier)) {
      verifyNumberOfRows(identifier);
    } else {
      cy.then(() => buildQueryModal.find(MultiColumnListCell(identifier)).row()).then(
        verifyNumberOfRows,
      );
    }
  },

  verifyUserAddressEmbeddedTableInQueryModal(identifier, expectedUserAddress) {
    this.verifyEmbeddedTableInQueryModal('userAddress', identifier, expectedUserAddress);
  },

  verifyOrganizationAddressesEmbeddedTableInQueryModal(identifier, expectedAddresses) {
    this.verifyEmbeddedTableInQueryModal('organizationAddresses', identifier, expectedAddresses);
  },

  verifyOrganizationUrlsEmbeddedTableInQueryModal(identifier, expectedUrls) {
    this.verifyEmbeddedTableInQueryModal('organizationUrls', identifier, expectedUrls);
  },

  verifyOrganizationAccountsEmbeddedTableInQueryModal(identifier, expectedAccounts) {
    this.verifyEmbeddedTableInQueryModal('organizationAccounts', identifier, expectedAccounts);
  },

  verifyOrganizationEmailsEmbeddedTableInQueryModal(identifier, expectedEmails) {
    this.verifyEmbeddedTableInQueryModal('organizationEmails', identifier, expectedEmails);
  },

  verifyOrganizationPhoneNumbersEmbeddedTableInQueryModal(identifier, expectedPhoneNumbers) {
    this.verifyEmbeddedTableInQueryModal(
      'organizationPhoneNumbers',
      identifier,
      expectedPhoneNumbers,
    );
  },

  verifyAdditionalCallNumbersEmbeddedTableInQueryModal(
    itemIdentifier,
    expectedAdditionalCallNumbers, // Can be a single call number object or array of objects, ex: { callNumber: '170495a', prefix: 'call_Num_a.170495', suffix: '170495.call_Num_a', type: 'Dewey Decimal classification' }
  ) {
    this.verifyEmbeddedTableInQueryModal(
      'additionalCallNumbers',
      itemIdentifier,
      expectedAdditionalCallNumbers,
    );
  },

  verifyPOLLocationsEmbeddedTableInQueryModal(
    polIdentifier,
    expectedLocations, // Can be a single location object or array of objects, ex: { name: 'Main Library', code: 'KU/CC/DI/A', quantityElectronic: '0', quantityPhysical: '1' }
  ) {
    this.verifyEmbeddedTableInQueryModal('polLocations', polIdentifier, expectedLocations);
  },

  clickShowColumnsButton() {
    cy.do(showColumnsButton.click());
  },

  verifyShowColumnsMenuDisplayed(isDisplayed = true) {
    if (isDisplayed) {
      cy.expect(DropdownMenu().exists());
    } else {
      cy.expect(DropdownMenu().absent());
    }
  },

  clickCheckboxInShowColumns(columnName) {
    cy.do(Checkbox(columnName).click());
    cy.wait(2000);
  },

  selectCheckboxInShowColumns(columnName) {
    cy.do(Checkbox(columnName).checkIfNotSelected());
  },

  /**
   * Selects a column that may not currently be mounted in the virtualized Show columns menu.
   *
   * @param {string} columnName Exact displayed column label to find and select.
   */
  selectCheckboxInShowColumnsBySearch(columnName) {
    // Filtering mounts the requested checkbox before Stripes Interactors resolves it.
    cy.do(showColumnsSearchField.fillIn(columnName));
    this.selectCheckboxInShowColumns(columnName);
    cy.expect(Checkbox(columnName).has({ checked: true }));
    // TextField.clear() clicks the optional times-circle icon, which can disappear
    // during a Show columns menu rerender. Replacing the value is deterministic.
    cy.do(showColumnsSearchField.fillIn(''));
  },

  uncheckAllShowColumns() {
    // Re-query on each iteration to handle re-renders after each click
    const uncheckNext = () => {
      cy.get('body').then(($body) => {
        const checked = $body.find('[id^="clickable-filter-"][type="checkbox"]:checked');
        if (checked.length > 0) {
          // eslint-disable-next-line cypress/no-force
          cy.wrap(checked.first()).click({ force: true });
          cy.wait(300);
          uncheckNext();
        }
      });
    };
    uncheckNext();
  },

  verifyCheckboxInShowColumnsChecked(columnName, isChecked = true) {
    cy.do(Checkbox(columnName).has({ checked: isChecked }));
  },

  verifyColumnDisplayed(columnName, isDisplayed = true) {
    if (isDisplayed) {
      cy.expect(MultiColumnListHeader(columnName).exists());
    } else {
      cy.expect(MultiColumnListHeader(columnName).absent());
    }
  },

  scrollResultTable(direction) {
    cy.get('div[class^="mclScrollable"]').scrollTo(direction);
  },

  verifyRecordTypeLabel(recordType) {
    cy.expect(HTML(`Record type: ${recordType}`).exists());
  },

  verifyHeadlineQueryWouldReturnAbsent() {
    cy.get('[class^="col-xs-10"]').should('not.exist');
    cy.expect(HTML(including('Query would return')).absent());
  },

  verifyCheckedCheckboxesPresentInTheTable() {
    cy.wait(2000);
    cy.get('[role=columnheader]').then((headers) => {
      headers.each((_index, header) => {
        cy.expect(DropdownMenu().find(Checkbox(header.innerText)).has({ checked: true }));
      });
    });
  },

  verifyColumnValueForRow(recordTitle, columnName, expectedValue) {
    const targetRowFirst = MultiColumnListRow(including(recordTitle), { isContainer: false });
    cy.expect(
      targetRowFirst.find(MultiColumnListCell(expectedValue, { column: columnName })).exists(),
    );
  },

  verifyResultFound(expectedValue, { isFound = true, partialMatch = false } = {}) {
    const targetCell = MultiColumnListCell(partialMatch ? including(expectedValue) : expectedValue);
    if (isFound) cy.expect(targetCell.exists());
    else cy.expect(targetCell.absent());
  },

  verifyMarcSelectorDisplayed(row = 0) {
    cy.expect([
      marcTextField('tag', row).has({ required: true, value: '' }),
      marcTextField('ind1', row).has({ required: false, value: '' }),
      marcTextField('ind2', row).has({ required: false, value: '' }),
      marcTextField('subfield', row).has({ required: false, value: '' }),
    ]);
  },

  verifyMarcTagValue(tag, row = 0) {
    cy.expect(marcTextField('tag', row).has({ value: tag }));
  },

  verifyMarcIndicatorsAndSubfieldValues({ ind1 = '', ind2 = '', subfield = '' } = {}, row = 0) {
    cy.expect([
      marcTextField('ind1', row).has({ value: ind1 }),
      marcTextField('ind2', row).has({ value: ind2 }),
      marcTextField('subfield', row).has({ value: subfield }),
    ]);
  },

  verifyMarcIndicatorsAndSubfieldAbsent(row = 0) {
    cy.expect([
      marcTextField('ind1', row).absent(),
      marcTextField('ind2', row).absent(),
      marcTextField('subfield', row).absent(),
    ]);
  },

  fillInMarcTag(tag, row = 0) {
    cy.do(marcTextField('tag', row).fillIn(tag));
    cy.wait(500);
  },

  fillInMarcIndicator1(value, row = 0) {
    cy.do(marcTextField('ind1', row).fillIn(value));
    cy.wait(500);
  },

  fillInMarcIndicator2(value, row = 0) {
    cy.do(marcTextField('ind2', row).fillIn(value));
    cy.wait(500);
  },

  fillInMarcSubfield(value, row = 0) {
    cy.do(marcTextField('subfield', row).fillIn(value));
    cy.wait(500);
  },

  verifyMarcColumnLockedInShowColumns(columnName) {
    cy.contains(columnCheckbox, columnName).then(($option) => {
      const options = $option.parent().children(columnCheckbox);

      expect(options.last().text(), 'last column of the column list').to.contain(columnName);
      expect($option.attr('class'), `"${columnName}" column checkbox`).to.match(/readOnly/i);
      cy.wrap($option).find('input').should('be.checked');
    });
  },

  verifyResultTableColumnDisplayed(columnName, { inBuildQueryForm = true } = {}) {
    cy.contains(`${getResultsTableSelector(inBuildQueryForm)} [role=columnheader]`, columnName, {
      timeout: 15000,
    }).should('exist');
  },

  verifyResultTableColumnValues(
    identifier,
    columnName,
    expectedValues,
    { inBuildQueryForm = true } = {},
  ) {
    this.verifyResultTableColumnDisplayed(columnName, { inBuildQueryForm });
    cy.contains(`${getResultsTableSelector(inBuildQueryForm)} [data-row-index]`, identifier).should(
      ($row) => {
        const headers = [...$row.closest(resultsTableSelector).find('[role=columnheader]')].map(
          (header) => header.textContent.trim(),
        );
        const cellText = $row
          .find('[class*="mclCell-"]')
          .eq(headers.indexOf(columnName))
          .text()
          .trim();
        const actualValues = cellText ? cellText.split(' | ').sort() : [];

        expect(actualValues, `"${columnName}" values of the "${identifier}" record`).to.deep.equal(
          [...expectedValues].sort(),
        );
      },
    );
  },

  fillInMarcValueTextfield(text, row = 0) {
    cy.do(valueTextField(row).fillIn(text));
  },

  verifyMarcValueTextfield(expectedValue, row = 0) {
    cy.expect(valueTextField(row).has({ value: expectedValue }));
  },

  // The MARC tag, indicator and subfield boxes are validated as the user types, so the keystrokes of a
  // check have to reach the box without leaving it — hence typing instead of filling the box in
  typeInMarcTextField(part, text, row = 0) {
    cy.get(`input[data-testid="marc-${part}-${row}"]`).type(text);
    cy.wait(500);
  },

  clearMarcTextField(part, row = 0) {
    cy.get(`input[data-testid="marc-${part}-${row}"]`).clear();
    cy.wait(500);
  },

  blurMarcTextField(part, row = 0) {
    cy.get(`input[data-testid="marc-${part}-${row}"]`).blur();
    cy.wait(500);
  },

  verifyMarcTextFieldError(part, errorMessage, { focused = true, row = 0 } = {}) {
    cy.expect(
      marcTextField(part, row).has({
        error: errorMessage,
        errorBorder: true,
        errorIcon: true,
        focused,
      }),
    );
  },

  verifyMarcTextFieldWithoutError(part, { focused = true, row = 0 } = {}) {
    cy.expect(
      marcTextField(part, row).has({
        error: undefined,
        errorBorder: false,
        errorIcon: false,
        focused,
      }),
    );
  },

  verifyOperatorColumnAbsent() {
    cy.get('[class^="col-sm-2"][class*="headerCell"]').should('not.exist');
  },

  // With many conditions the form fills the modal and the result block is below its visible part
  testQueryAndWaitForResults() {
    this.clickTestQuery();
    cy.contains(/^Query returns/, { timeout: 60000 })
      .scrollIntoView()
      .should('be.visible');
    this.runQueryDisabled(false);
  },

  // The byte position boxes of the MARC control, shown for the Leader (LDR) and 006/007/008
  fillInMarcPositionStart(value, row = 0) {
    cy.do(marcTextField('position-from', row).fillIn(value));
  },

  fillInMarcPositionEnd(value, row = 0) {
    cy.do(marcTextField('position-to', row).fillIn(value));
  },

  verifyMarcPositionFields({ start = '', end = '', startRequired = false } = {}, row = 0) {
    cy.expect([
      marcTextField('position-from', row).has({ value: start, required: startRequired }),
      marcTextField('position-to', row).has({ value: end, required: false }),
    ]);
  },

  verifyMarcPositionFieldsAbsent(row = 0) {
    cy.expect([
      marcTextField('position-from', row).absent(),
      marcTextField('position-to', row).absent(),
    ]);
  },

  verifyMarcPositionError(box, errorMessage, row = 0) {
    cy.expect(
      marcTextField(`position-${box}`, row).has({
        error: errorMessage,
        errorBorder: true,
        errorIcon: true,
      }),
    );
  },

  verifyMarcPositionFieldsWithoutError(row = 0) {
    cy.expect([
      marcTextField('position-from', row).has({ error: undefined, errorBorder: false }),
      marcTextField('position-to', row).has({ error: undefined, errorBorder: false }),
    ]);
  },

  // The reminder under the value box of a Leader or 006/007/008 condition. A value breaking the rules
  // turns it into an error of the box with the same text
  verifyMarcValueHint(message, row = 0) {
    cy.get(`[data-testid="row-${row}"] [class*="marcPositionHint"]`).should('have.text', message);
  },

  verifyMarcValueHintAbsent(row = 0) {
    cy.get(`[data-testid="row-${row}"] [class*="marcPositionHint"]`).should('not.exist');
  },

  verifyMarcValueError(message, row = 0) {
    cy.expect(valueTextField(row).has({ error: message }));
  },

  verifyMarcValueWithoutError(row = 0) {
    cy.expect(valueTextField(row).has({ error: undefined, errorBorder: false, errorIcon: false }));
  },

  // An error about the length of a value appears only when the value box is left
  blurMarcValueTextfield(row = 0) {
    cy.get(`input[data-testid="input-value-${row}"]`).focus().blur();
  },

  // Checks that the result table holds exactly the given records, each with the given cell texts:
  // { <text of the identifier column>: [<text of columns[0]>, <text of columns[1]>, ...] }
  verifyResultTableRows(
    identifierColumn,
    columns,
    rowsByIdentifier,
    { inBuildQueryForm = true } = {},
  ) {
    [identifierColumn, ...columns].forEach((column) => {
      this.verifyResultTableColumnDisplayed(column, { inBuildQueryForm });
    });
    cy.get(getResultsTableSelector(inBuildQueryForm)).should(($table) => {
      const headers = [...$table.find('[role=columnheader]')].map((header) => {
        return header.textContent.trim();
      });
      const rows = [...$table.find('[data-row-index]')].map((row) => {
        const cells = [...row.querySelectorAll('[class*="mclCell-"]')].map((cell) => {
          return cell.textContent.trim();
        });
        const cellOf = (column) => cells[headers.indexOf(column)];

        return [cellOf(identifierColumn), columns.map(cellOf)];
      });

      expect(rows, 'number of records in the result table').to.have.length(
        Object.keys(rowsByIdentifier).length,
      );
      expect(Object.fromEntries(rows), `${identifierColumn}: ${columns}`).to.deep.equal(
        rowsByIdentifier,
      );
    });
  },
};
