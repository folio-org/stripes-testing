export const APPLICATION_NAMES = {
  AGREEMENTS: 'Agreements',
  BULK_EDIT: 'Bulk edit',
  CLAIMING: 'Claiming',
  DASHBOARD: 'Dashboard',
  DATA_EXPORT: 'Data export',
  DATA_IMPORT: 'Data import',
  EXPORT_MANAGER: 'Export manager',
  INVENTORY: 'Inventory',
  INVOICES: 'Invoices',
  LICENSES: 'Licenses',
  SETTINGS: 'Settings',
  CIRCULATION_LOG: 'Circulation log',
  USERS: 'Users',
  MARC_AUTHORITY: 'MARC authority',
  ORDERS: 'Orders',
  CHECK_IN: 'Check in',
  CHECK_OUT: 'Check out',
  RECEIVING: 'Receiving',
  REQUESTS: 'Requests',
  READING_ROOM_ACCESS: 'Reading room access',
  EHOLDINGS: 'eHoldings',
  CONSORTIUM_MANAGER: 'Consortium manager',
  FINANCE: 'Finance',
  MARIGOLD: 'Marigold',
  NOTES: 'Notes',
  ORGANIZATIONS: 'Organizations',
  COURSES: 'Courses',
  DEVELOPER: 'Developer',
  LISTS: 'Lists',
  MY_PROFILE: 'My profile',
};

export const REQUEST_METHOD = {
  DELETE: 'DELETE',
  GET: 'GET',
  PATCH: 'PATCH',
  POST: 'POST',
  PUT: 'PUT',
};

export const LOAN_POLICY_NAMES = {
  EXAMPLE_LOAN: 'Example Loan Policy',
  HOLD_ONLY: 'One hour',
};

export const REQUEST_POLICY_NAMES = {
  ALLOW_ALL: 'Allow All',
  HOLD_ONLY: 'Hold only',
};

export const NOTICE_POLICY_NAMES = {
  SEND_NO_NOTICES: 'Send No Notices',
};

export const OVERDUE_FINE_POLICY_NAMES = {
  OVERDUE_FINE_POLICY: 'Overdue fine policy',
};

export const LOST_ITEM_FEES_POLICY_NAMES = {
  LOST_ITEM_FEES_POLICY: 'Lost item fee policy',
};

export const LOAN_TYPE_NAMES = {
  CAN_CIRCULATE: 'Can circulate',
  COURSE_RESERVES: 'Course reserves',
  SELECTED: 'Selected',
};

export const MATERIAL_TYPE_NAMES = {
  BOOK: 'book',
  DVD: 'dvd',
  ELECTRONIC_RESOURCE: 'electronic resource',
  MICROFORM: 'microform',
  SOUND_RECORDING: 'sound recording',
  TEXT: 'text',
  UNSPECIFIED: 'unspecified',
  VIDEO_RECORDING: 'video recording',
};

export const CY_ENV = {
  CIRCULATION_RULES: 'circulationRules',
  DIKU_LOGIN: 'diku_login',
  DIKU_PASSWORD: 'diku_password',
  FIXED_DUE_DATE_SCHEDULE: 'fixedDueDateSchedule',
  HOLDING_SOURCES: 'holdingSources',
  HOLDINGS_TYPES: 'holdingsTypes',
  INSTANCE_TYPES: 'instanceTypes',
  LOAN_POLICY: 'loanPolicy',
  LOAN_POLICIES: 'loanPolicies',
  LOAN_TYPES: 'loanTypes',
  LOCATION: 'locations',
  LOST_ITEM_FEES_POLICY: 'lostItemFeesPolicy',
  MATERIAL_TYPES: 'materialTypes',
  NEW_SERVICE_POINT: 'newServicePoint',
  NOTICE_POLICY: 'noticePolicy',
  OVERDUE_FINE_POLICY: 'overdueFinePolicy',
  OWNER: 'owner',
  REQUEST_POLICY: 'requestPolicy',
  SERVICE_POINTS: 'servicePoints',
  USER: 'user',
  USER_GROUPS: 'userGroups',
};

export const LIBRARY_DUE_DATE_MANAGMENT = {
  CURRENT_DUE_DATE: 'CURRENT_DUE_DATE_TIME',
};

export const LOAN_PROFILE = {
  FIXED: 'Fixed',
  ROLLING: 'Rolling',
};

export const FULFILMENT_PREFERENCES = {
  HOLD_SHELF: 'Hold Shelf',
  DELIVERY: 'Delivery',
};

export const REQUEST_LEVELS = {
  ITEM: 'Item',
  TITLE: 'Title',
};

export const REQUEST_TYPES = {
  PAGE: 'Page',
  HOLD: 'Hold',
  RECALL: 'Recall',
};

export const FOLIO_RECORD_TYPE = {
  INSTANCE: 'Instance',
  HOLDINGS: 'Holdings',
  ITEM: 'Item',
  ORDER: 'Order',
  INVOICE: 'Invoice',
  MARCBIBLIOGRAPHIC: 'MARC Bibliographic',
  MARCAUTHORITY: 'MARC Authority',
  LINKEDDATA: 'Linked data',
};

export const PAYMENT_METHOD = {
  CASH: '"Cash"',
  CREDIT_CARD: '"Credit Card"',
};

export const BATCH_GROUP = {
  FOLIO: '"FOLIO"',
  AMHERST: '"Amherst (AC)"',
};

export const RECORD_STATUSES = {
  CREATED: 'Created',
  UPDATED: 'Updated',
  DELETED: 'Deleted',
  NO_ACTION: 'No action',
  DASH: 'No value set-',
  BLANK: 'No value set',
  ERROR: 'Error',
};

export const INSTITUTION_NAMES = {
  KOBENHAVNS_UNIVERSITET: 'Københavns Universitet',
};

export const CAMPUS_NAMES = {
  CITY_CAMPUS: 'City Campus',
};

export const LIBRARY_NAMES = {
  DATALOGISK_INSTITUT: 'Datalogisk Institut',
};

export const LOCATION_NAMES = {
  ANNEX: 'Annex (KU/CC/DI/A)',
  ANNEX_UI: 'Annex',
  ONLINE: 'Online (E)',
  ONLINE_UI: 'Online',
  MAIN_LIBRARY: 'Main Library (KU/CC/DI/M)',
  MAIN_LIBRARY_UI: 'Main Library',
  POPULAR_READING_COLLECTION: 'Popular Reading Collection (KU/CC/DI/P)',
  POPULAR_READING_COLLECTION_UI: 'Popular Reading Collection',
  SECOND_FLOOR: 'Second Floor (KU/CC/DI/2)',
  SECOND_FLOOR_UI: 'Second Floor',
  DCB_UI: 'DCB',
};

export const INSTANCE_STATUS_TERM_NAMES = {
  BATCH_LOADED: 'Batch Loaded',
  CATALOGED: 'Cataloged',
  UNCATALOGED: 'Uncataloged',
  OTHER: 'Other',
  NOTYETASSIGNED: 'Not yet assigned',
  ELECTRONIC_RESOURCE: 'Electronic Resource',
};

export const CALL_NUMBER_TYPE_NAMES = {
  ALL: 'Call numbers (all)',
  OTHER_SCHEME: 'Other scheme',
  LIBRARY_OF_CONGRESS: 'Library of Congress classification',
  LIBRARY_OF_MEDICINE: 'National Library of Medicine classification',
  DEWAY_DECIMAL: 'Dewey Decimal classification',
  SUDOC: 'Superintendent of Documents classification',
  UDC: 'UDC',
  MOYS: 'MOYS',
  LOCAL: 'Local',
};

export const EXPORT_TRANSFORMATION_NAMES = {
  ITEM_HRID: 'Item - HRID',
  HOLDINGS_HRID: 'Holdings - HRID',
};

export const TARGET_PROFILE_NAMES = {
  OCLC_WORLDCAT: '✓ OCLC WorldCat',
};

export const ACCEPTED_DATA_TYPE_NAMES = {
  MARC: 'MARC',
  EDIFACT: 'EDIFACT',
};

export const INSTANCE_SOURCE_NAMES = {
  MARC: 'MARC',
  FOLIO: 'FOLIO',
  CONSORTIUM_FOLIO: 'CONSORTIUM-FOLIO',
  LDE: 'LINKED_DATA',
};

export const HOLDINGS_SOURCE_NAMES = {
  MARC: 'MARC',
  FOLIO: 'FOLIO',
};

export const PROFILE_TYPE_NAMES = {
  JOB_PROFILE: 'JOB_PROFILE',
  MATCH_PROFILE: 'MATCH_PROFILE',
  ACTION_PROFILE: 'ACTION_PROFILE',
  MAPPING_PROFILE: 'MAPPING_PROFILE',
};

export const EXISTING_RECORD_NAMES = {
  INSTANCE: 'INSTANCE',
  HOLDINGS: 'HOLDINGS',
  ITEM: 'ITEM',
  MARC_BIBLIOGRAPHIC: 'MARC_BIBLIOGRAPHIC',
  MARC_AUTHORITY: 'MARC_AUTHORITY',
  MARC_HOLDINGS: 'MARC_HOLDINGS',
  INVOICE: 'INVOICE',
  ORDER: 'ORDER',
};

export const INCOMING_RECORD_NAMES = {
  MARC_BIBLIOGRAPHIC: 'MARC_BIBLIOGRAPHIC',
};

export const JOB_STATUS_NAMES = {
  COMPLETED: 'Completed',
  COMPLETED_WITH_ERRORS: 'Completed with errors',
  FAILED: 'Failed',
  STOPPED_BY_USER: 'Stopped by user',
};

export const VENDOR_NAMES = {
  GOBI: 'GOBI Library Solutions',
  HARRASSOWITZ: 'Otto Harrassowitz GmbH & Co. KG',
  EBSCO: 'EBSCO SUBSCRIPTION SERVICES',
  AMAZON: 'Amazon.com',
  MOSAIC: 'Mosaic',
};

export const HOLDINGS_TYPE_NAMES = {
  ELECTRONIC: 'Electronic',
  MONOGRAPH: 'Monograph',
  PHYSICAL: 'Physical',
};

export const NOTE_TYPES = {
  GENERAL: 'General note',
  NOTE_1516: 'Note type 1516',
  NOTE_1654: 'Note-type-1654',
};

export const REMOTE_STORAGE_PROVIDER_NAMES = {
  Dematic_EMS: 'Dematic EMS (API)',
  DEMATIC_TCP_IP: 'Dematic (TCP/IP)',
  CAIA_SOFT: 'CaiaSoft',
};

export const BROWSE_CALL_NUMBER_OPTIONS = {
  CALL_NUMBERS_ALL: 'Call numbers (all)',
  DEWEY_DECIMAL: 'Dewey Decimal classification',
  LIBRARY_OF_CONGRESS: 'Library of Congress classification',
  LIBRARY_OF_MEDICINE: 'National Library of Medicine classification',
  OTHER_SCHEME: 'Other scheme',
  SUPERINTENDENT_OF_DOCUMENTS: 'Superintendent of Documents classification',
};

export const BROWSE_CLASSIFICATION_OPTIONS = {
  CALL_NUMBERS_ALL: 'Classification (all)',
  DEWEY_DECIMAL: 'Dewey Decimal classification',
  LIBRARY_OF_CONGRESS: 'Library of Congress classification',
};

export const CONDITION_AND_LIMIT_TYPES = {
  MAX_ITEMS_CHARGED_OUT: 'Maximum number of items charged out',
  MAX_LOST_ITEMS: 'Maximum number of lost items',
  MAX_OVERDUE_ITEMS: 'Maximum number of overdue items',
  MAX_OVERDUE_RECALLS: 'Maximum number of overdue recalls',
  MAX_OUTSTANDING_FEE_FINE_BALANCE: 'Maximum outstanding fee/fine balance',
  MAX_NUMBER_OF_DAYS: 'Recall overdue by maximum number of days',
};

export const REFERENCES_FILTER_CHECKBOXES = {
  EXCLUDE_SEE_FROM: 'Exclude see from',
  EXCLUDE_SEE_FROM_ALSO: 'Exclude see from also',
};

export const MARC_AUTHORITY_SEARCH_OPTIONS = {
  KEYWORD: 'Keyword',
  IDENTIFIER_ALL: 'Identifier (all)',
  LCCN: 'LCCN',
  PERSONAL_NAME: 'Personal name',
  CORPORATE_CONFERENCE_NAME: 'Corporate/Conference name',
  GEOGRAPHIC_NAME: 'Geographic name',
  NAME_TITLE: 'Name-title',
  UNIFORM_TITLE: 'Uniform title',
  SUBJECT: 'Subject',
  CHILDRENS_SUBJECT_HEADING: "Children's subject heading",
  GENRE: 'Genre',
  ADVANCED_SEARCH: 'Advanced search',
};

export const MARC_AUTHORITY_BROWSE_OPTIONS = {
  PERSONAL_NAME: 'Personal name',
  CORPORATE_CONFERENCE_NAME: 'Corporate/Conference name',
  GEOGRAPHIC_NAME: 'Geographic name',
  NAME_TITLE: 'Name-title',
  UNIFORM_TITLE: 'Uniform title',
  SUBJECT: 'Subject',
  GENRE: 'Genre',
};

export const DEFAULT_FOLIO_AUTHORITY_FILES = {
  LC_NAME_AUTHORITY_FILE: 'LC Name Authority file (LCNAF)',
  LC_SUBJECT_HEADINGS: 'LC Subject Headings (LCSH)',
  LC_CHILDREN_SUBJECT_HEADINGS: "LC Children's Subject Headings",
  LC_GENRE_FORM_TERMS: 'LC Genre/Form Terms (LCGFT)',
  LC_DEMOGRAPHIC_GROUP_TERMS: 'LC Demographic Group Terms (LCDGT)',
  LC_MEDIUM_OF_PERFORMANCE_THESAURUS_FOR_MUSIC:
    'LC Medium of Performance Thesaurus for Music (LCMPT)',
  FACETED_APPLICATION_OF_SUBJECT_TERMINOLOGY: 'Faceted Application of Subject Terminology (FAST)',
  MEDICAL_SUBJECT_HEADINGS: 'Medical Subject Headings (MeSH)',
  THESAURUS_FOR_GRAPHIC_MATERIALS: 'Thesaurus for Graphic Materials (TGM)',
  RARE_BOOKS_AND_MANUSCRIPTS_SECTION: 'Rare Books and Manuscripts Section (RBMS)',
  ART_AND_ARCHITECTURE_THESAURUS: 'Art & architecture thesaurus (AAT)',
  GSAFD_GENRE_TERMS: 'GSAFD Genre Terms (GSAFD)',
};

export const AUTHORITY_QUERY_FIELDS = {
  AUTHORITY_CREATED_DATE: 'Authority — Created date',
  AUTHORITY_HEADING: 'Authority — Heading',
  AUTHORITY_HEADING_TYPE: 'Authority — Heading type',
  AUTHORITY_IDENTIFIER_TYPE: 'Authority — Identifier type',
  AUTHORITY_IDENTIFIER_VALUE: 'Authority — Identifier value',
  AUTHORITY_NATURAL_ID: 'Authority — Natural ID',
  AUTHORITY_NOTES_NOTE: 'Authority — Notes — Note',
  AUTHORITY_NOTES_NOTE_TYPE: 'Authority — Notes — Note type',
  AUTHORITY_NUMBER_LINKED_RECORDS: 'Authority — Number of linked bibliographic records',
  AUTHORITY_SEE_ALSO_FROM_REFERENCE_RELATIONSHIP_TYPE:
    'Authority — See also from reference — Relationship type',
  AUTHORITY_SEE_ALSO_FROM_REFERENCE_TRACING: 'Authority — See also from reference — Tracing',
  AUTHORITY_SEE_ALSO_FROM_REFERENCE_TRACING_TYPE:
    'Authority — See also from reference — Tracing type',
  AUTHORITY_SEE_FROM_REFERENCE_TRACING: 'Authority — See from reference — Tracing',
  AUTHORITY_SEE_FROM_REFERENCE_TRACING_TYPE: 'Authority — See from reference — Tracing type',
  AUTHORITY_SOURCE: 'Authority — Source',
  AUTHORITY_SUBJECT_HEADING_CODE: 'Authority — Subject heading code',
  AUTHORITY_UPDATED_DATE: 'Authority — Updated date',
  AUTHORITY_UUID: 'Authority — UUID',
  CREATED_BY_USER_EMAIL: 'Created by user — Email',
  CREATED_BY_USER_LAST_NAME_FIRST_NAME: 'Created by user — Last name, first name',
  CREATED_BY_USER_USERNAME: 'Created by user — Username',
  MARC_AUTHORITY_EXTERNAL_HRID: 'MARC Authority — External HRID',
  MARC_AUTHORITY_GENERATION: 'MARC Authority — Generation',
  MARC_AUTHORITY_LEADER_RECORD_STATUS: 'MARC Authority — Leader record status',
  MARC_AUTHORITY_MATCHED_UUID: 'MARC Authority — Matched UUID',
  MARC_AUTHORITY_ORDER: 'MARC Authority — Order',
  MARC_AUTHORITY_STATE: 'MARC Authority — State',
  SOURCE_FILE_NAME: 'Source file — Name',
  UPDATED_BY_USER_EMAIL: 'Updated by user — Email',
  UPDATED_BY_USER_LAST_NAME_FIRST_NAME: 'Updated by user — Last name, first name',
  UPDATED_BY_USER_USERNAME: 'Updated by user — Username',
};

export const AUTHORITY_QUERY_FIELDS_ECS = {
  ...AUTHORITY_QUERY_FIELDS,
  AUTHORITY_AFFILIATION_NAME: 'Authority — Affiliation name',
  AUTHORITY_SHARED: 'Authority — Shared',
};

export const AUTHORITY_LISTS_COLUMNS = {
  AUTHORITY_CREATED_DATE: 'Authority — Created date',
  AUTHORITY_HEADING: 'Authority — Heading',
  AUTHORITY_HEADING_TYPE: 'Authority — Heading type',
  AUTHORITY_IDENTIFIERS: 'Authority — Identifiers',
  AUTHORITY_NATURAL_ID: 'Authority — Natural ID',
  AUTHORITY_NOTES: 'Authority — Notes',
  AUTHORITY_NUMBER_LINKED_RECORDS: 'Authority — Number of linked bibliographic records',
  AUTHORITY_SEE_ALSO_FROM_REFERENCES: 'Authority — See also from references',
  AUTHORITY_SEE_FROM_REFERENCES: 'Authority — See from references',
  AUTHORITY_SOURCE: 'Authority — Source',
  AUTHORITY_SUBJECT_HEADING_CODE: 'Authority — Subject heading code',
  AUTHORITY_UPDATED_DATE: 'Authority — Updated date',
  AUTHORITY_UUID: 'Authority — UUID',
  SOURCE_FILE_NAME: 'Source file — Name',
  CREATED_BY_USER_EMAIL: 'Created by user — Email',
  CREATED_BY_USER_LAST_NAME_FIRST_NAME: 'Created by user — Last name, first name',
  CREATED_BY_USER_USERNAME: 'Created by user — Username',
  UPDATED_BY_USER_EMAIL: 'Updated by user — Email',
  UPDATED_BY_USER_LAST_NAME_FIRST_NAME: 'Updated by user — Last name, first name',
  UPDATED_BY_USER_USERNAME: 'Updated by user — Username',
  MARC_AUTHORITY_EXTERNAL_HRID: 'MARC Authority — External HRID',
  MARC_AUTHORITY_GENERATION: 'MARC Authority — Generation',
  MARC_AUTHORITY_LEADER_RECORD_STATUS: 'MARC Authority — Leader record status',
  MARC_AUTHORITY_MARC_JSONB: 'MARC Authority — MARC jsonb',
  MARC_AUTHORITY_MATCHED_UUID: 'MARC Authority — Matched UUID',
  MARC_AUTHORITY_ORDER: 'MARC Authority — Order',
  MARC_AUTHORITY_STATE: 'MARC Authority — State',
};

export const AUTHORITY_LISTS_COLUMNS_ECS = {
  ...AUTHORITY_LISTS_COLUMNS,
  AUTHORITY_AFFILIATION_NAME: 'Authority — Affiliation name',
  AUTHORITY_SHARED: 'Authority — Shared',
  AUTHORITY_TENANT_ID: 'Authority — Tenant ID',
};

export const AUTHORITY_HEADING_TYPES = {
  CHRONOLOGICAL_SUBDIVISION: 'Chronological subdivision',
  CHRONOLOGICAL_TERM: 'Chronological term',
  CONFERENCE_NAME: 'Conference name',
  CONFERENCE_NAME_TITLE: 'Conference name title',
  CORPORATE_NAME: 'Corporate name',
  CORPORATE_NAME_TITLE: 'Corporate name title',
  FORM_SUBDIVISION: 'Form subdivision',
  GENERAL_SUBDIVISION: 'General subdivision',
  GENRE_TERM: 'Genre term',
  GEOGRAPHIC_NAME: 'Geographic name',
  GEOGRAPHIC_SUBDIVISION: 'Geographic subdivision',
  MEDIUM_OF_PERFORMANCE_TERM: 'Medium of performance term',
  NAMED_EVENT: 'Named event',
  PERSONAL_NAME: 'Personal name',
  PERSONAL_NAME_TITLE: 'Personal name title',
  TOPICAL_TERM: 'Topical term',
  UNIFORM_TITLE: 'Uniform title',
  GENRE: 'Genre',
};

export const AUTHORITY_SEARCH_ACCORDION_NAMES = {
  AUTHORITY_SOURCE: 'Authority source',
  REFERENCES: 'References',
  THESAURUS: 'Thesaurus',
  TYPE_OF_HEADING: 'Type of heading',
  DATE_CREATED: 'Date created',
  DATE_UPDATED: 'Date updated',
};

export const AUTHORITY_TYPES = {
  AUTHORIZED: 'Authorized',
  REFERENCE: 'Reference',
  AUTH_REF: 'Auth/Ref',
};

export const ACTION_NAMES_IN_ACTION_PROFILE = {
  CREATE: 'Create (all record types except MARC Bibliographic, MARC Authority, or MARC Holdings)',
  MODIFY: 'Modify (MARC Bibliographic record type only)',
  UPDATE: 'Update (all record types except Orders, Invoices, or MARC Holdings)',
};

export const AUTHORITY_LDR_FIELD_STATUS_DROPDOWN = {
  A: 'a - Increase in encoding level',
  C: 'c - Corrected or revised',
  D: 'd - Deleted',
  N: 'n - New',
  O: 'o - Obsolete',
  S: 's - Deleted; heading split into two or more headings',
  X: 'x - Deleted; heading replaced by another heading',
};

export const AUTHORITY_LDR_FIELD_DROPDOWNS_NAMES = {
  STATUS: 'Status',
  TYPE: 'Type',
  ELVL: 'ELvl',
  PUNCT: 'Punct',
};

export const AUTHORITY_LDR_FIELD_ELVL_DROPDOWN = {
  N: 'n - Complete authority record',
  O: 'o - Incomplete authority record',
};

export const AUTHORITY_LDR_FIELD_PUNCT_DROPDOWN = {
  '\\': '\\ - No information provided',
  C: 'c - Punctuation omitted',
  I: 'i - Punctuation included',
  U: 'u - Unknown',
};

export const AUTHORITY_LDR_FIELD_TYPE_DROPDOWN = {
  Z: 'z - Authority data',
};

export const MARC_HOLDING_LDR_FIELD_DROPDOWNS_NAMES = {
  STATUS: 'Status',
  TYPE: 'Type',
  ELVL: 'ELvl',
  ITEM: 'Item',
};

export const MARC_HOLDING_LDR_FIELD_STATUS_DROPDOWN = {
  C: 'c - Corrected or revised',
  D: 'd - Deleted',
  N: 'n - New',
};

export const MARC_HOLDING_LDR_FIELD_TYPE_DROPDOWN = {
  U: 'u - Unknown',
  V: 'v - Multipart item holdings',
  X: 'x - Single-part item holdings',
  Y: 'y - Serial item holdings',
};

export const MARC_HOLDING_LDR_FIELD_ELVL_DROPDOWN = {
  1: '1 - Holdings level 1',
  2: '2 - Holdings level 2',
  3: '3 - Holdings level 3',
  4: '4 - Holdings level 4',
  5: '5 - Holdings level 4 with piece designation',
  M: 'm - Mixed level',
  U: 'u - Unknown',
  Z: 'z - Other level',
};

export const MARC_HOLDING_LDR_FIELD_ITEM_DROPDOWN = {
  I: 'i - Item information',
  N: 'n - No item information',
};

export const INVENTORY_LDR_FIELD_DROPDOWNS_NAMES = {
  STATUS: 'Status',
  TYPE: 'Type',
  BLVL: 'BLvl',
  CTRL: 'Ctrl',
  DESC: 'Desc',
  MULTILVL: 'MultiLvl',
};

export const INVENTORY_LDR_FIELD_STATUS_DROPDOWN = {
  A: 'a - Increase in encoding level',
  C: 'c - Corrected or revised',
  D: 'd - Deleted',
  N: 'n - New',
  P: 'p - Increase in encoding level from prepublication',
};

export const INVENTORY_LDR_FIELD_CTRL_DROPDOWN = {
  '\\': '\\ - No specified type',
  A: 'a - Archival',
};

export const INVENTORY_LDR_FIELD_DESC_DROPDOWN = {
  '\\': '\\ - Non-ISBD',
  A: 'a - AACR2',
  C: 'c - ISBD punctuation omitted',
  I: 'i - ISBD punctuation included',
  N: 'n - Non-ISBD punctuation omitted',
  U: 'u - Unknown',
};

export const INVENTORY_LDR_FIELD_MULTILVL_DROPDOWN = {
  '\\': '\\ - Not specified or not applicable',
  A: 'a - Set',
  B: 'b - Part with independent title',
  C: 'c - Part with dependent title',
};

export const INVENTORY_LDR_FIELD_TYPE_DROPDOWN = {
  A: 'a - Language material',
  C: 'c - Notated music',
  D: 'd - Manuscript notated music',
  E: 'e - Cartographic material',
  F: 'f - Manuscript cartographic material',
  G: 'g - Projected medium',
  I: 'i - Nonmusical sound recording',
  J: 'j - Musical sound recording',
  K: 'k - Two-dimensional nonprojectable  graphic',
  M: 'm - Computer file',
  O: 'o - Kit',
  P: 'p - Mixed materials',
  R: 'r - Three-dimensional artifact or naturally occurring object',
  T: 't - Manuscript language material',
};

export const INVENTORY_LDR_FIELD_BLVL_DROPDOWN = {
  A: 'a - Monographic component part',
  B: 'b - Serial component part',
  C: 'c - Collection',
  D: 'd - Subunit',
  I: 'i - Integrating resource',
  M: 'm - Monograph/Item',
  S: 's - Serial',
};

export const INVENTORY_008_FIELD_DROPDOWNS_BOXES_NAMES = {
  DTST: 'DtSt',
  DATE1: 'Date 1',
  DATE2: 'Date 2',
  CONF: 'Conf',
  FEST: 'Fest',
  INDX: 'Indx',
  AUDN: 'Audn',
  LITF: 'LitF',
  ILLS: 'Ills',
  COMP: 'Comp',
  CTRY: 'Ctry',
  CONT: 'Cont',
  GPUB: 'GPub',
  BIOG: 'Biog',
  LANG: 'Lang',
  MREC: 'MRec',
  PART: 'Part',
  ACCM: 'AccM',
  LTXT: 'LTxt',
  TRAR: 'TrAr',
  FREQ: 'Freq',
  SRTP: 'SrTp',
  ORIG: 'Orig',
  ENTW: 'EntW',
  ALPH: 'Alph',
  TIME: 'Time',
  FMUS: 'FMus',
  FORM: 'Form',
  CRTP: 'CrTp',
  TMAT: 'TMat',
  TECH: 'Tech',
  FILE: 'File',
  REGL: 'Regl',
  SL: 'S/L',
  SRCE: 'Srce',
};

export const INVENTORY_008_FIELD_DTST_DROPDOWN = {
  NO: '| - No attempt to code',
  B: 'b - No dates given; B.C. date involved',
  C: 'c - Continuing resource currently published',
  D: 'd - Continuing resource ceased publication',
  E: 'e - Detailed date',
  I: 'i - Inclusive dates of collection',
  K: 'k - Range of years of bulk of collection',
  M: 'm - Multiple dates',
  N: 'n - Dates unknown',
  P: 'p - Date of distribution/release/issue and production/recording session when different',
  Q: 'q - Questionable date',
  R: 'r - Reprint/reissue date and original date',
  S: 's - Single known date/probable date',
  T: 't - Publication date and copyright date',
  U: 'u - Continuing resource status unknown',
};

export const INVENTORY_008_FIELD_ILLS_DROPDOWN = {
  NO: '| - No attempt to code',
  NONE: '\\ - No illustrations',
  A: 'a - Illustrations',
  B: 'b - Maps',
  C: 'c - Portraits',
  D: 'd - Charts',
  E: 'e - Plans',
  F: 'f - Plates',
  G: 'g - Music',
  H: 'h - Facsimiles',
  I: 'i - Coats of arms',
  J: 'j - Genealogical tables',
  K: 'k - Forms',
  L: 'l - Samples',
  M: 'm - Phonodisc, phonowire, etc.',
  O: 'o - Photographs',
  P: 'p - Illuminations',
};

export const INVENTORY_008_FIELD_CONF_DROPDOWN = {
  NO: '| - No attempt to code',
  ZERO: '0 - Not a conference publication',
  ONE: '1 - Conference publication',
};

export const INVENTORY_008_FIELD_FEST_DROPDOWN = {
  NO: '| - No attempt to code',
  ZERO: '0 - Not a festschrift',
  ONE: '1 - Festschrift',
};

export const INVENTORY_008_FIELD_INDX_DROPDOWN = {
  NO: '| - No attempt to code',
  ZERO: '0 - No index',
  ONE: '1 - Index present',
};

export const INVENTORY_008_FIELD_LITF_DROPDOWN = {
  NO: '| - No attempt to code',
  ZERO: '0 - Not fiction (not further specified)',
  ONE: '1 - Fiction (not further specified)',
  D: 'd - Dramas',
  E: 'e - Essays',
  F: 'f - Novels',
  H: 'h - Humor, satires, etc.',
  I: 'i - Letters',
  J: 'j - Short stories',
  M: 'm - Mixed forms',
  P: 'p - Poetry',
  S: 's - Speeches',
  U: 'u - Unknown',
};

export const INVENTORY_008_FIELD_COMP_DROPDOWN = {
  NO: '|| - No attempt to code',
  AN: 'an - Anthems',
  BD: 'bd - Ballads',
  CA: 'ca - Chaconnes',
  DF: 'df - Dance forms',
  FG: 'fg - Fugues',
  GM: 'gm - Gospel music',
  HY: 'hy - Hymns',
  JZ: 'jz - Jazz',
  MC: 'mc - Musical revues and comedies',
  NC: 'nc - Nocturnes',
  OP: 'op - Operas',
  PG: 'pg - Program music',
  RC: 'rc - Rock music',
  SD: 'sd - Square dance music',
  TC: 'tc - Toccatas',
  UU: 'uu - Unknown',
  VI: 'vi - Villancicos',
  WZ: 'wz - Waltzes',
  ZZ: 'zz - Other',
};

export const INVENTORY_008_FIELD_FMUS_DROPDOWN = {
  NO: '| - No attempt to code',
  A: 'a - Full score',
  B: 'b - Miniature or study score',
  C: 'c - Accompaniment reduced for keyboard',
  D: 'd - Voice score with accompaniment omitted',
  Z: 'z - Other',
};

export const INVENTORY_008_FIELD_CRTP_DROPDOWN = {
  NO: '| - No attempt to code',
  A: 'a - Single map',
  B: 'b - Map series',
  C: 'c - Map serial',
  D: 'd - Globe',
  Z: 'z - Other',
};

export const INVENTORY_008_FIELD_TMAT_DROPDOWN = {
  NO: '| - No attempt to code',
  A: 'a - Art original',
  B: 'b - Kit',
  C: 'c - Art reproduction',
  D: 'd - Diorama',
  Z: 'z - Other',
};

export const INVENTORY_008_FIELD_TECH_DROPDOWN = {
  NO: '| - No attempt to code',
  A: 'a - Animation',
  C: 'c - Animation and live action',
  L: 'l - Live action',
  N: 'n - Not applicable',
  U: 'u - Unknown',
  Z: 'z - Other',
};

export const INVENTORY_008_FIELD_FILE_DROPDOWN = {
  NO: '| - No attempt to code',
  A: 'a - Numeric data',
  B: 'b - Computer program',
  C: 'c - Representational',
  D: 'd - Document',
  E: 'e - Bibliographic data',
  Z: 'z - Other',
};

export const INVENTORY_008_FIELD_REGL_DROPDOWN = {
  NO: '| - No attempt to code',
  N: 'n - Normalized irregular',
  R: 'r - Regular',
  U: 'u - Unknown',
  X: 'x - Completely irregular',
};

export const INVENTORY_008_FIELD_S_L_DROPDOWN = {
  NO: '| - No attempt to code',
  0: '0 - Successive entry',
  1: '1 - Latest entry',
  2: '2 - Integrated entry',
};

export const AUTHORITY_008_FIELD_DROPDOWNS_BOXES_NAMES = {
  GEOSUBD: 'Geo Subd',
  ROMAN: 'Roman',
  LANG: 'Lang',
  KINDREC: 'Kind rec',
  CATRULES: 'CatRules',
  SHSYS: 'SH Sys',
  SERIES: 'Series',
  NUMBSERIES: 'Numb Series',
  MAINUSE: 'Main use',
  SUBJUSE: 'Subj use',
  SERIESUSE: 'Series use',
  SUBDTYPE: 'Subd type',
  GOVTAG: 'Govt Ag',
  REFEVAL: 'RefEval',
  RECUPD: 'RecUpd',
  PERSNAME: 'Pers Name',
  LEVELEST: 'Level Est',
  MODREC: 'Mod Rec',
  SOURCE: 'Source',
};

export const AUTHORITY_008_FIELD_GEOSUBD_DROPDOWN = {
  SL: '\\ - Not subdivided geographically',
  D: 'd - Subdivided geographically-direct',
  I: 'i - Subdivided geographically-indirect',
  N: 'n - Not applicable',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_ROMAN_DROPDOWN = {
  A: 'a - International standard',
  B: 'b - National standard',
  C: 'c - National library association standard',
  D: 'd - National library or bibliographic agency standard',
  E: 'e - Local standard',
  F: 'f - Standard of unknown origin',
  G: 'g - Conventional romanization or conventional form of name in language of cataloging agency',
  N: 'n - Not applicable',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_LANG_DROPDOWN = {
  SL: '\\ - No information provided',
  B: 'b - English and French',
  E: 'e - English only',
  F: 'f - French only',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_KINDREC_DROPDOWN = {
  A: 'a - Established heading',
  B: 'b - Untraced reference',
  C: 'c - Traced reference',
  D: 'd - Subdivision',
  E: 'e - Node label',
  F: 'f - Established heading and subdivision',
  G: 'g - Reference and subdivision',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_CATRULES_DROPDOWN = {
  A: 'a - Earlier rules',
  B: 'b - AACR 1',
  C: 'c - AACR 2',
  D: 'd - AACR 2 compatible heading',
  Z: 'z - Other',
  N: 'n - Not applicable',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_SHSYS_DROPDOWN = {
  A: 'a - Library of Congress Subject Headings',
  B: "b - Library of Congress Children's and Young Adults' Subject Headings",
  C: 'c - Medical Subject Headings',
  D: 'd - National Agricultural Library subject authority file',
  K: 'k - Canadian Subject Headings',
  N: 'n - Not applicable',
  R: 'r - Art and Architecture Thesaurus',
  S: 's - Sears List of Subject Heading',
  V: 'v - Répertoire de vedettes-matière',
  Z: 'z - Other',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_SERIES_DROPDOWN = {
  A: 'a - Monographic series',
  B: 'b - Multipart item',
  C: 'c - Series-like phrase',
  N: 'n - Not applicable',
  Z: 'z - Other',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_NUMBSERIES_DROPDOWN = {
  A: 'a - Numbered',
  B: 'b - Unnumbered',
  C: 'c - Numbering varies',
  N: 'n - Not applicable',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_MAINUSE_DROPDOWN = {
  A: 'a - Appropriate',
  B: 'b - Not appropriate',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_SUBJUSE_DROPDOWN = {
  A: 'a - Appropriate',
  B: 'b - Not appropriate',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_SERIESUSE_DROPDOWN = {
  A: 'a - Appropriate',
  B: 'b - Not appropriate',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_SUBDTYPE_DROPDOWN = {
  A: 'a - Topical',
  B: 'b - Form',
  C: 'c - Chronological',
  D: 'd - Geographic',
  E: 'e - Language',
  N: 'n - Not applicable',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_GOVTAG_DROPDOWN = {
  SL: '\\ - Not a government agency',
  A: 'a - Autonomous or semi-autonomous component',
  C: 'c - Multilocal',
  F: 'f - Federal/national',
  I: 'i - International intergovernmental',
  L: 'l - Local',
  M: 'm - Multistate',
  O: 'o - Government agency-type undetermined',
  S: 's - State, provincial, territorial, dependent, etc.',
  U: 'u - Unknown if heading is government agency',
  Z: 'z - Other',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_REFEVAL_DROPDOWN = {
  A: 'a - Tracings are consistent with the heading',
  B: 'b - Tracings are not necessarily consistent with the heading',
  N: 'n - Not applicable',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_RECUPD_DROPDOWN = {
  A: 'a - Record can be used',
  B: 'b - Record is being updated',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_PERSNAME_DROPDOWN = {
  A: 'a - Differentiated personal name',
  B: 'b - Undifferentiated personal name',
  N: 'n - Not applicable',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_LEVELEST_DROPDOWN = {
  A: 'a - Fully established',
  B: 'b - Memorandum',
  C: 'c - Provisional',
  D: 'd - Preliminary',
  N: 'n - Not applicable',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_MODREC_DROPDOWN = {
  SL: '\\ - Not modified',
  S: 's - Shortened',
  X: 'x - Missing characters',
  NO: '| - No attempt to code',
};

export const AUTHORITY_008_FIELD_SOURCE_DROPDOWN = {
  SL: '\\ - National bibliographic agency',
  S: 'c - Cooperative cataloging program',
  D: 'd - Other',
  U: 'u - Unknown',
  NO: '| - No attempt to code',
};

export const DEFAULT_JOB_PROFILE_NAMES = {
  CREATE_INSTANCE_AND_SRS: 'Default - Create instance and SRS MARC Bib',
  CREATE_AUTHORITY: 'Default - Create SRS MARC Authority',
  CREATE_HOLDINGS_AND_SRS: 'Default - Create Holdings and SRS MARC Holdings',
};

export const DEFAULT_ACTION_PROFILE_NAMES = {
  CREATE_INSTANCE: 'Default - Create instance',
  CREATE_AUTHORITY: 'Default - Create MARC Authority',
  CREATE_MARC_HOLDINGS: 'Default - Create MARC holdings',
  DELETE_AUTHORITY: 'Default - Delete MARC Authority records',
};

export const DEFAULT_DATA_EXPORT_JOB_PROFILE_NAMES = {
  INSTANCES: 'Default instances export job profile',
  HOLDINGS: 'Default holdings export job profile',
  AUTHORITY: 'Default authority export job profile',
};

export const AUTHORIZATION_POLICY_TYPES = {
  USER: 'user',
  ROLE: 'role',
  TIME: 'time',
};

export const AUTHORIZATION_POLICY_SOURCES = {
  USER: 'USER',
  SYSTEM: 'SYSTEM',
  CONSORTIUM: 'CONSORTIUM',
};

export const patronGroupNames = {
  STAFF: 'staff',
  FACULTY: 'faculty',
  UNDERGRAD: 'undergrad',
};

export const ELECTRONIC_ACCESS_RELATIONSHIP_NAME = {
  RESOURCE: 'Resource',
  VERSION_OF_RESOURCE: 'Version of resource',
  NO_INFORMATION_PROVIDED: 'No information provided',
  RELATED_RESOURCE: 'Related resource',
  NO_DISPLAY_CONSTANT_GENERATED: 'No display constant generated',
  COMPONENT_PART_OF_RESOURCE: 'Component part(s) of resource',
  VERSION_OF_COMPONENT_PART_OF_RESOURCE: 'Version of component part(s) of resource',
};

export const AUTHORITY_FILE_TEXT_FIELD_NAMES = {
  NAME: 'Name',
  PREFIX: 'Prefix',
  HRID_STARTS_WITH: 'HRID starts with',
  BASE_URL: 'Base URL',
};

export const EHOLDINGS_PACKAGE_HEADERS = [
  'Provider Level Token',
  'Package Level Token',
  'Provider Name',
  'Provider Id',
  'Package Name',
  'Package Display Name',
  'Managed Alternative Names',
  'Custom Alternative Names',
  'Package Id',
  'Package Type',
  'Package Content Type',
  'Package Access',
  'Managed Description',
  'Custom Description',
  'Package Holdings Status',
  'Package Custom Coverage',
  'Hide In Publication Finder',
  'Hide In Full Text Finder',
  'Exclude From MARC Export',
  'Package Automatically Select',
  'Package Proxy',
  'Package Url',
  'Package Access Status Type',
  'Package Tags',
  'Package Agreements',
  'Package Note',
];

export const EHOLDINGS_TITLE_HEADERS = [
  'Title Id',
  'Title Name',
  'Alternate Titles',
  'Title Holdings Status',
  'Publication Type',
  'Title Type',
  'Contributors',
  'Edition',
  'Publisher',
  'ISSN Print',
  'ISSN Online',
  'ISBN Print',
  'ISBN Online',
  'Subjects',
  'Peer Reviewed',
  'Description',
  'Managed Coverage',
  'Custom Coverage',
  'Coverage Statement',
  'Managed Embargo',
  'Custom Embargo',
  // MODEXPW-645 removed 'Title Show To Patrons' and renamed 'Url' to 'Title Url' (UI side: UIEH-1530)
  'Title Proxy',
  'Title Access Status Type',
  'Custom Value 1',
  'Custom Value 2',
  'Custom Value 3',
  'Custom Value 4',
  'Custom Value 5',
  'Title Tags',
  'Title Agreements',
  'Title Note',
];

export const EHOLDINGS_EXPORT_FIELDS = {
  PACKAGE: [
    'Access Status Type',
    'Agreements',
    'Automatically Select titles',
    'Custom alternative names',
    'Custom Coverage',
    'Custom description',
    'Exclude from MARC export',
    'Hide in Full Text Finder',
    'Hide in Publication Finder',
    'Holdings status',
    'Managed alternative names',
    'Managed description',
    'Notes',
    'Package access',
    'Package Content Type',
    'Package display name',
    'Package Id',
    'Package Level Token',
    'Package Name',
    'Package Type',
    'Package URL',
    'Provider Id',
    'Provider Level Token',
    'Provider Name',
    'Proxy',
    'Tags',
  ],
  TITLE: [
    'Access status type',
    'Agreements',
    'Alternate title(s)',
    'Contributors',
    'Coverage statement',
    'Custom coverage dates',
    'Custom Embargo',
    'Custom label',
    'Description',
    'Edition',
    'Exclude from MARC export',
    'Hide in Full Text Finder',
    'Hide in Publication Finder',
    'Holdings Status',
    'ISBN_Online',
    'ISBN_Print',
    'ISSN_Online',
    'ISSN_Print',
    'Managed coverage dates',
    'Managed Embargo',
    'Notes',
    'Peer reviewed',
    'Proxy',
    'Publication Type',
    'Publisher',
    'Subjects',
    'Tags',
    'Title ID',
    'Title name',
    'Title Type',
    'URL',
  ],
};

export const CLASSIFICATION_IDENTIFIER_TYPES = {
  ADDITIONAL_DEWEY: '74c08086-81a4-4466-93d8-d117ce8646db',
  CANADIAN_CLASSIFICATION: 'ad615f6e-e28c-4343-b4a0-457397c5be3e',
  DEWEY: '42471af9-7d25-4f3a-bf78-60d29dcf463b',
  GDC: 'fb12264c-ff3b-47e0-8e09-b0aa074361f1',
  LC: 'ce176ace-a53e-4b4d-aa89-725ed7b2edac',
  LC_LOCAL: 'a83699eb-cc23-4307-8043-5a38a8dce335',
  NATIONAL_AGRICULTURAL_LIBRARY: '9a60012a-0fcf-4da9-a1d1-148e818c27ad',
  NLM: 'a7f4d03f-b0d8-496c-aebf-4e9cdb678200',
  SUDOC: '9075b5f8-7d97-49e1-a431-73fdd468d476',
  UDC: 'e8662436-75a8-4984-bebc-531e38c774a0',
};

export const DEFAULT_LOCALE_STRING =
  '{"locale":"en-US","timezone":"UTC","currency":"USD","numberingSystem":"latn"}';
export const DEFAULT_LOCALE_OBJECT = {
  locale: 'en-US',
  timezone: 'UTC',
  currency: 'USD',
  numberingSystem: 'latn',
};

export const BULK_EDIT_TABLE_COLUMN_HEADERS = {
  INVENTORY_HOLDINGS: {
    ACQUISITION_METHOD: 'Acquisition method',
    HOLDINGS_UUID: 'Holdings UUID',
    INSTANCE: 'Instance (Title, Publisher, Publication date)',
    HOLDINGS_HRID: 'Holdings HRID',
    HOLDINGS_TYPE: 'Holdings type',
    ADMINISTRATIVE_NOTE: 'Administrative note',
    ELECTRONIC_BOOKPLATE_NOTE: 'Electronic bookplate note',
    ELECTRONIC_ACCESS: 'Electronic access',
    NOTE: 'Note',
    BINDING_NOTE: 'Binding note',
    ACTION_NOTE: 'Action note',
    COPY_NOTE: 'Copy note',
    REPRODUCTION: 'Reproduction note',
    HOLDINGS_PERMANENT_LOCATION: 'Holdings permanent location',
    PROVENANCE_NOTE: 'Provenance note',
    HOLDINGS_TEMPORARY_LOCATION: 'Holdings temporary location',
    SUPPRESS_FROM_DISCOVERY: 'Suppress from discovery',
    SOURCE: 'Source',
    STATISTICAL_CODES: 'Statistical codes',
    SHELVING_TITLE: 'Shelving title',
    FORMER_HOLDINGS_ID: 'Former holdings Id',
    HOLDINGS_COPY_NUMBER: 'Holdings copy number',
    HOLDINGS_LEVEL_CALL_NUMBER_TYPE: 'Holdings level call number type',
    HOLDINGS_LEVEL_CALL_NUMBER_PREFIX: 'Holdings level call number prefix',
    HOLDINGS_LEVEL_CALL_NUMBER_SUFFIX: 'Holdings level call number suffix',
    HOLDINGS_LEVEL_CALL_NUMBER: 'Holdings level call number',
    NUMBER_OF_ITEMS: 'Number of items',
    HOLDINGS_STATEMENT: 'Holdings statement',
    HOLDINGS_STATEMENT_FOR_SUPPLEMENTS: 'Holdings statement for supplements',
    HOLDINGS_STATEMENT_FOR_INDEXES: 'Holdings statement for indexes',
    ILL_POLICY: 'ILL policy',
    DIGITIZATION_POLICY: 'Digitization policy',
    RETENTION_POLICY: 'Retention policy',
    ORDER_FORMAT: 'Order format',
    RECEIPT_STATUS: 'Receipt status',
    TAGS: 'Tags',
    MEMBER: 'Member',
  },
  INVENTORY_INSTANCES: {
    INSTANCE_UUID: 'Instance UUID',
    INSTANCE_HRID: 'Instance HRID',
    SUPPRESS_FROM_DISCOVERY: 'Suppress from discovery',
    STAFF_SUPPRESS: 'Staff suppress',
    SOURCE: 'Source',
    RESOURCE_TITLE: 'Resource title',
    PREVIOUSLY_HELD: 'Previously held',
    SET_FOR_DELETION: 'Set for deletion',
    CATALOGED_DATE: 'Cataloged date',
    INSTANCE_STATUS_TERM: 'Instance status term',
    MODE_OF_ISSUANCE: 'Mode of issuance',
    STATISTICAL_CODE: 'Statistical code',
    ADMINISTRATIVE_NOTE: 'Administrative note',
    INDEX_TITLE: 'Index title',
    SERIES_STATEMENT: 'Series statements',
    CONTRIBUTORS: 'Contributors',
    PUBLICATION: 'Publication',
    EDITION: 'Edition',
    PHYSICAL_DESCRIPTION: 'Physical description',
    RESOURCE_TYPE: 'Resource type',
    NATURE_OF_CONTENT: 'Nature of content',
    FORMATS: 'Formats',
    LANGUAGES: 'Languages',
    PUBLICATION_FREQUENCY: 'Publication frequency',
    PUBLICATION_RANGE: 'Publication range',
    ACCESSIBILITY_NOTE: 'Accessibility note',
    ACCUMULATION_FREQUENCY_USE_NOTE: 'Accumulation and Frequency of Use note',
    ACTION_NOTE: 'Action note',
    ADDITIONAL_PHYSICAL_FORM_AVAILABLE_NOTE: 'Additional Physical Form Available note',
    AWARDS_NOTE: 'Awards note',
    BIBLIOGRAPHY_NOTE: 'Bibliography note',
    BINDING_INFORMATION_NOTE: 'Binding Information note',
    BIOGRAPHICAL_HISTORICAL_DATA: 'Biographical or Historical Data',
    CARTOGRAPHIC_MATHEMATICAL_DATA: 'Cartographic Mathematical Data',
    CASE_FILE_CHARACTERISTICS_NOTE: 'Case File Characteristics note',
    CITATION_REFERENCES_NOTE: 'Citation / References note',
    COPY_VERSION_IDENTIFICATION_NOTE: 'Copy and Version Identification note',
    CREATION_PRODUCTION_CREDITS_NOTE: 'Creation / Production Credits note',
    CUMULATIVE_INDEX_FINDING_AIDS_NOTES: 'Cumulative Index / Finding Aids notes',
    DATA_QUALITY_NOTE: 'Data quality note',
    DATE_TIME_PLACE_EVENT_NOTE: 'Date / time and place of an event note',
    DISSERTATION_NOTE: 'Dissertation note',
    ENTITY_ATTRIBUTE_INFORMATION_NOTE: 'Entity and Attribute Information note',
    EXHIBITIONS_NOTE: 'Exhibitions note',
    FORMATTED_CONTENTS_NOTE: 'Formatted Contents Note',
    FORMER_TITLE_COMPLEXITY_NOTE: 'Former Title Complexity note',
    FUNDING_INFORMATION_NOTE: 'Funding Information Note',
    GENERAL_NOTE: 'General note',
    GEOGRAPHIC_COVERAGE_NOTE: 'Geographic Coverage note',
    IMMEDIATE_SOURCE_ACQUISITION_NOTE: 'Immediate Source of Acquisition note',
    INFORMATION_ABOUT_DOCUMENTATION_NOTE: 'Information About Documentation note',
    INFORMATION_RELATED_COPYRIGHT_STATUS: 'Information related to Copyright Status',
    ISSUING_BODY_NOTE: 'Issuing Body note',
    LANGUAGE_NOTE: 'Language note',
    LINKING_ENTRY_COMPLEXITY_NOTE: 'Linking Entry Complexity note',
    LOCAL_NOTES: 'Local notes',
    LOCATION_ORIGINALS_DUPLICATES_NOTE: 'Location of Originals / Duplicates note',
    LOCATION_OTHER_ARCHIVAL_MATERIALS_NOTE: 'Location of Other Archival Materials note',
    METHODOLOGY_NOTE: 'Methodology note',
    NUMBERING_PECULIARITIES_NOTE: 'Numbering peculiarities note',
    ORIGINAL_VERSION_NOTE: 'Original Version note',
    OWNERSHIP_CUSTODIAL_HISTORY_NOTE: 'Ownership and Custodial History note',
    PARTICIPANT_PERFORMER_NOTE: 'Participant or Performer note',
    PREFERRED_CITATION_DESCRIBED_MATERIALS_NOTE: 'Preferred Citation of Described Materials note',
    PUBLICATIONS_ABOUT_DESCRIBED_MATERIALS_NOTE: 'Publications About Described Materials note',
    REPRODUCTION_NOTE: 'Reproduction note',
    RESTRICTIONS_ACCESS_NOTE: 'Restrictions on Access note',
    SCALE_NOTE_GRAPHIC_MATERIAL: 'Scale note for graphic material',
    SOURCE_DESCRIPTION_NOTE: 'Source of Description note',
    STUDY_PROGRAM_INFORMATION_NOTE: 'Study Program Information note',
    SUMMARY: 'Summary',
    SUPPLEMENT_NOTE: 'Supplement note',
    SYSTEM_DETAILS_NOTE: 'System Details note',
    TARGET_AUDIENCE_NOTE: 'Target Audience note',
    TERMS_GOVERNING_USE_REPRODUCTION_NOTE: 'Terms Governing Use and Reproduction note',
    TYPE_COMPUTER_FILE_DATA_NOTE: 'Type of computer file or data note',
    TYPE_REPORT_PERIOD_COVERED_NOTE: 'Type of report and period covered note',
    WITH_NOTE: 'With note',
    ELECTRONIC_ACCESS: 'Electronic access',
    SUBJECT: 'Subject',
    CLASSIFICATION: 'Classification',
  },
  INVENTORY_ITEMS: {
    ITEM_UUID: 'Item UUID',
    INSTANCE: 'Instance (Title, Publisher, Publication date)',
    HOLDINGS: 'Holdings (Location, Call number)',
    ITEM_EFFECTIVE_LOCATION: 'Item effective location',
    EFFECTIVE_CALL_NUMBER: 'Effective call number',
    SUPPRESS_FROM_DISCOVERY: 'Suppress from discovery',
    ITEM_HRID: 'Item HRID',
    BARCODE: 'Barcode',
    ACCESSION_NUMBER: 'Accession number',
    ITEM_IDENTIFIER: 'Item identifier',
    FORMER_IDENTIFIER: 'Former identifier',
    STATISTICAL_CODES: 'Statistical codes',
    ADMINISTRATIVE_NOTE: 'Administrative note',
    MATERIAL_TYPE: 'Material type',
    COPY_NUMBER: 'Copy number',
    SHELVING_ORDER: 'Shelving order',
    ITEM_LEVEL_CALL_NUMBER_TYPE: 'Item level call number type',
    ITEM_LEVEL_CALL_NUMBER_PREFIX: 'Item level call number prefix',
    ITEM_LEVEL_CALL_NUMBER: 'Item level call number',
    ITEM_LEVEL_CALL_NUMBER_SUFFIX: 'Item level call number suffix',
    NUMBER_OF_PIECES: 'Number of pieces',
    DESCRIPTION_OF_PIECES: 'Description of pieces',
    ENUMERATION: 'Enumeration',
    CHRONOLOGY: 'Chronology',
    VOLUME: 'Volume',
    YEAR_CAPTION: 'Year, caption',
    NUMBER_OF_MISSING_PIECES: 'Number of missing pieces',
    MISSING_PIECES: 'Missing pieces',
    MISSING_PIECES_DATE: 'Missing pieces date',
    ITEM_DAMAGED_STATUS: 'Item damaged status',
    ITEM_DAMAGED_STATUS_DATE: 'Item damaged status date',
    ACTION_NOTE: 'Action note',
    BINDING_NOTE: 'Binding note',
    COPY_NOTE: 'Copy note',
    ELECTRONIC_BOOKPLATE_NOTE: 'Electronic bookplate note',
    NOTE: 'Note',
    PROVENANCE_NOTE: 'Provenance note',
    REPRODUCTION_NOTE: 'Reproduction note',
    PERMANENT_LOAN_TYPE: 'Permanent loan type',
    TEMPORARY_LOAN_TYPE: 'Temporary loan type',
    STATUS: 'Status',
    CHECK_IN_NOTE: 'Check in note',
    CHECK_OUT_NOTE: 'Check out note',
    ITEM_PERMANENT_LOCATION: 'Item permanent location',
    ITEM_TEMPORARY_LOCATION: 'Item temporary location',
    ELECTRONIC_ACCESS: 'Electronic access',
    TAGS: 'Tags',
    HOLDINGS_UUID: 'Holdings UUID',
    MEMBER: 'Member',
  },
  USERS: {
    USERNAME: 'Username',
    USER_ID: 'User id',
    EXTERNAL_SYSTEM_ID: 'External System ID',
    BARCODE: 'Barcode',
    ACTIVE: 'Active',
    TYPE: 'Type',
    PATRON_GROUP: 'Patron group',
    DEPARTMENTS: 'Departments',
    PROXY_FOR: 'Proxy for',
    LAST_NAME: 'Last name',
    FIRST_NAME: 'First name',
    MIDDLE_NAME: 'Middle name',
    PREFFERED_FIRST_NAME: 'Preferred first name',
    EMAIL: 'Email',
    PHONE: 'Phone',
    MOBILE_PHONE: 'Mobile phone',
    BIRTH_DATE: 'Birth date',
    ADDRESSES: 'Addresses',
    PREFFERED_CONTACT_TYPE_ID: 'Preferred contact type id',
    LINK_TO_THE_PROFILE_PICTURE: 'Link to the profile picture',
    DATE_ENROLLED: 'Date enrolled',
    EXPIRATION_DATE: 'Expiration date',
    TAGS: 'Tags',
    CUSTOM_FIELDS: 'Custom fields',
    PREFFERED_EMAIL_COMMUNICATIONS: 'Preferred email communications',
  },
};

export const HOLDING_NOTE_TYPES = {
  ACTION_NOTE: 'Action note',
  ADMINISTRATIVE_NOTE: 'Administrative note',
  COPY_NOTE: 'Copy note',
  ELECTRONIC_BOOKPLATE: 'Electronic bookplate',
  REPRODUCTION: 'Reproduction',
  NOTE: 'Note',
  BINDING: 'Binding',
  PROVENANCE: 'Provenance',
};

export const ITEM_NOTE_TYPES = {
  ACTION_NOTE: 'Action note',
  ADMINISTRATIVE_NOTE: 'Administrative note',
  BINDING: 'Binding',
  CHECK_IN_NOTE: 'Check in note',
  CHECK_OUT_NOTE: 'Check out note',
  COPY_NOTE: 'Copy note',
  ELECTRONIC_BOOKPLATE: 'Electronic bookplate',
  PROVENANCE: 'Provenance',
  REPRODUCTION: 'Reproduction',
  NOTE: 'Note',
};

export const INSTANCE_NOTE_TYPES = {
  ACTION_NOTE: 'Action note',
  ADMINISTRATIVE_NOTE: 'Administrative note',
  AWARDS_NOTE: 'Awards note',
  BIBLIOGRAPHY_NOTE: 'Bibliography note',
  COPY_AND_VERSION_IDENTIFICATION_NOTE: 'Copy and Version Identification note',
  FORMATTED_CONTENTS_NOTE: 'Formatted Contents Note',
  DATA_QUALITY_NOTE: 'Data quality note',
  REPRODUCTION_NOTE: 'Reproduction note',
  LOCAL_NOTES: 'Local notes',
  WITH_NOTE: 'With note',
  SUMMARY: 'Summary',
  ACCUMULATION_AND_FREQUENCY_OF_USE_NOTE: 'Accumulation and Frequency of Use note',
};

export const BULK_EDIT_ACTIONS = {
  ADD: 'Add',
  ADD_NOTE: 'Add note',
  ADDITIONAL_SUBFIELD: 'Additional subfield',
  APPEND: 'Append',
  CLEAR_FIELD: 'Clear field',
  CHANGE_NOTE_TYPE: 'Change note type',
  DUPLICATE_TO: 'Duplicate to',
  FIND: 'Find',
  FIND_FULL_FIELD_SEARCH: 'Find (full field search)',
  REPLACE_WITH: 'Replace with',
  REMOVE: 'Remove',
  REMOVE_ALL: 'Remove all',
  REMOVE_MARK_AS_STAFF_ONLY: 'Remove mark as staff only',
  REMOVE_FIELD: 'Remove field',
  REMOVE_SUBFIELD: 'Remove subfield',
  SET_TRUE: 'Set true',
  SET_FALSE: 'Set false',
  MARK_AS_STAFF_ONLY: 'Mark as staff only',
};

export const AUTHORITY_FILE_SOURCES = {
  LOCAL: 'Local',
  FOLIO: 'FOLIO',
};

export const CAPABILITY_TYPES = {
  DATA: 'Data',
  SETTINGS: 'Settings',
  PROCEDURAL: 'Procedural',
};

export const CAPABILITY_ACTIONS = {
  VIEW: 'View',
  CREATE: 'Create',
  EDIT: 'Edit',
  DELETE: 'Delete',
  EXECUTE: 'Execute',
  MANAGE: 'Manage',
};

export const INVENTORY_DEFAULT_SORT_OPTIONS = {
  TITLE: 'Title',
  CONTRIBUTORS: 'Contributors',
  DATE: 'Date',
  RELEVANCE: 'Relevance',
};
export const STAFF_SLIP_NAMES = {
  DUE_DATE_RECEIPT: 'Due date receipt',
  HOLD: 'Hold',
  PICK_SLIP: 'Pick slip',
  REQUEST_DELIVERY: 'Request delivery',
  SEARCH_SLIP_HOLD_REQUESTS: 'Search slip (Hold requests)',
  TRANSIT: 'Transit',
  TRANSIT_MEDIATED_REQUESTS: 'Transit (mediated requests)',
};

export const INSTANCE_DATE_TYPES = {
  NO: 'No attempt to code',
  BC: 'No dates given; B.C. date involved',
  CONTINUING_PUBLISHED: 'Continuing resource currently published',
  CONTINUING_CEASED: 'Continuing resource ceased publication',
  DETAILED: 'Detailed date',
  INCLUSIVE: 'Inclusive dates of collection',
  RANGE: 'Range of years of bulk of collection',
  MULTIPLE: 'Multiple dates',
  UNKNOWN: 'Dates unknown',
  DISTRIBUTION:
    'Date of distribution/release/issue and production/recording session when different',
  QUESTIONABLE: 'Questionable date',
  REPRINT: 'Reprint/reissue date and original date',
  SINGLE: 'Single known date/probable date',
  PUBLICATION: 'Publication date and copyright date',
  CONTINUING_UNKNOWN: 'Continuing resource status unknown',
};

export const AUTHORIZATION_ROLES_COLUMNS = {
  NAME: 'Name',
  DESCRIPTION: 'Description',
  UPDATED: 'Updated',
  UPDATED_BY: 'Updated by',
};

export const AUTHORIZATION_ROLES_COLUMNS_CM = {
  NAME: 'Name',
  DESCRIPTION: 'Description',
  TYPE: 'Type',
  UPDATED: 'Updated',
  UPDATED_BY: 'Updated by',
};

export const AUTHORIZATION_POLICIES_COLUMNS = {
  NAME: 'Name',
  DESCRIPTION: 'Description',
  UPDATED: 'Updated',
  UPDATED_BY: 'Updated by',
};

export const LDE_ADVANCED_SEARCH_OPTIONS = {
  CONTAINS_ALL: 'Contains all',
  STARTS_WITH: 'Starts with',
  EXACT_PHRASE: 'Exact phrase',
};

export const LDE_SEARCH_OPTIONS = {
  LCCN: 'LCCN',
  TITLE: 'title',
  CONTRIBUTOR: 'Contributor',
  ISBN: 'ISBN',
};

export const LDE_ADVANCED_SEARCH_CONDITIONS = {
  AND: 'AND',
  NOT: 'NOT',
  OR: 'OR',
};

export const MARIGOLD_ROLES = {
  CATALOGER: 'Cataloger',
  CATALOGER_MARIGOLD: 'Cataloger - Marigold',
};

export const AUTHORIZATION_ROLE_TYPES = {
  REGULAR: 'Regular',
  CONSORTIUM: 'Consortium',
  DEFAULT: 'Default',
};

export const ADVANCED_SEARCH_MODIFIERS = {
  CONTAINS_ALL: 'Contains all',
  STARTS_WITH: 'Starts with',
  EXACT_PHRASE: 'Exact phrase',
  CONTAINS_ANY: 'Contains any',
};

export const ADVANCED_SEARCH_LOGICAL_OPERATORS = {
  AND: 'AND',
  NOT: 'NOT',
  OR: 'OR',
};

export const BULK_EDIT_FORMS = {
  PREVIEW_OF_RECORDS_MATCHED: 'Preview of records matched',
  ARE_YOU_SURE: 'Are you sure',
  PREVIEW_OF_RECORDS_CHANGED: 'Preview of records changed',
};

export const INVENTORY_006_FIELD_DROPDOWNS_BOXES_NAMES = {
  TYPE: 'Type',
  COMP: 'Comp',
  AUDN: 'Audn',
  FORM: 'Form',
  FILE: 'File',
  GPUB: 'GPub',
  PROJ: 'Proj',
};

export const INVENTORY_007_FIELD_DROPDOWNS_BOXES_NAMES = {
  TYPE: 'Type',
  SMD: 'SMD',
  COLOR: 'Color',
  MPPF: 'MPPF',
  SOMOS: 'SoMoS',
  MFS: 'MfS',
  DIMENTIONS: 'Dimensions',
  CoPC: 'CoPC',
  PRODEL: 'ProdEl',
  PNASPECT: 'P/N aspect',
  GENERATION: 'Generation',
  BOF: 'BoF',
  RCOC: 'RCoC',
  KOCSOP: 'KoCSop',
  DETST: 'DetSt',
  COMPL: 'Compl',
  FID: 'FID',
  IBD: 'IBD',
  COBRWR: 'CoBrWr',
  BMF: 'BMF',
  RRRRR: 'RRR/RR',
  DATATYPE: 'Data type',
};

export const INVENTORY_006_FIELD_TYPE_DROPDOWN = {
  A: 'a - Language material',
  C: 'c - Notated music',
  D: 'd - Manuscript notated music',
  E: 'e - Cartographic material',
  F: 'f - Manuscript cartographic material',
  G: 'g - Projected medium',
  I: 'i - Nonmusical sound recording',
  J: 'j - Musical sound recording',
  K: 'k - Two-dimensional nonprojectable  graphic',
  M: 'm - Computer file',
  O: 'o - Kit',
  P: 'p - Mixed materials',
  R: 'r - Three-dimensional artifact or naturally occurring object',
  S: 's - Serial/Integrating resource',
  T: 't - Manuscript language material',
};

export const INVENTORY_007_FIELD_TYPE_DROPDOWN = {
  A: 'a - Map',
  C: 'c - Electronic resource',
  D: 'd - Globe',
  F: 'f - Tactile material',
  G: 'g - Projected graphic',
  H: 'h - Microform',
  K: 'k - Nonprojected graphic',
  M: 'm - Motion picture',
  O: 'o - Kit',
  Q: 'q - Notated music',
  R: 'r - Remote-sensing image',
  S: 's - Sound recording',
  T: 't - Text',
  V: 'v - Videorecording',
  Z: 'z - Unspecified',
};

export const STANDARD_FIELDS = [
  '010',
  '100',
  '110',
  '130',
  '148',
  '150',
  '151',
  '155',
  '260',
  '336',
  '370',
  '377',
  '400',
  '410',
  '411',
  '430',
  '448',
  '450',
  '451',
  '455',
  '500',
  '510',
  '511',
  '530',
  '548',
  '550',
  '551',
  '555',
  '580',
  '581',
  '582',
  '585',
  '586',
  '600',
  '610',
  '611',
  '630',
  '648',
  '650',
  '651',
  '653',
  '654',
  '655',
  '656',
  '657',
  '658',
  '662',
  '667',
  '670',
  '675',
  '678',
  '680',
  '681',
  '682',
  '683',
  '684',
  '688',
  '700',
  '710',
  '711',
  '730',
  '748',
  '750',
  '751',
  '755',
  '780',
  '785',
  '786',
  '787',
  '788',
  '800',
  '810',
  '811',
  '830',
  '848',
  '850',
  '851',
  '855',
  '856',
  '880',
  '881',
  '883',
  '884',
  '885',
  '886',
  '887',
  '888',
  '890',
  '898',
  '899',
];

export const SYSTEM_FIELDS = ['000', '001', '005', '008', '999'];

export const DEFAULT_WAIT_TIME = 4000;

export const CURRENCY_CODES = {
  EUR: 'EUR',
  GBP: 'GBP',
  USD: 'USD',
};

export const API_PATH = {
  INVOICE_STORAGE_SETTINGS: 'invoice-storage/settings',
  ORDERS_STORAGE_SETTINGS: 'orders-storage/settings',
};

export const INVENTORY_COLUMN_HEADERS = {
  TITLE: 'Title',
  CONTRIBUTORS: 'Contributors',
  PUBLISHERS: 'Publishers',
  DATE: 'Date',
  RELATION: 'Relation',
  INSTANCE_HRID: 'Instance HRID',
};

export const AUTHORITY_APP_CONTEXT_DROPDOWN_OPTIONS = {
  SEARCH: 'MARC authority app Search',
  SHORTCUTS: 'Keyboard shortcuts',
  DOCUMENTATION: 'MARC authority documentation',
};

export const INVENTORY_APP_CONTEXT_DROPDOWN_OPTIONS = {
  SEARCH: 'Inventory app search',
  SHORTCUTS: 'Keyboard shortcuts',
};

export const EHOLDINGS_APP_CONTEXT_DROPDOWN_OPTIONS = {
  SEARCH: 'eholdings app Search',
  SHORTCUTS: 'Keyboard shortcuts',
  INQUIRY: 'Submit a KB Content Inquiry',
  STATUS: 'EBSCO System status',
};

export const EHOLDINGS_KB_SETTINGS_TABS = {
  ROOT_PROXY: 'Root proxy',
  CUSTOM_LABELS: 'Custom labels',
  ACCESS_STATUS_TYPES: 'Access status types',
  ASSIGNED_USERS: 'Assigned users',
  USAGE_CONSOLIDATION: 'Usage consolidation',
};

export const DELETE_HOLDINGS_ACTIONS = {
  CANCEL: 'Cancel',
  KEEP_HOLDINGS: 'Keep Holdings',
  DELETE_HOLDINGS: 'Delete Holdings',
};

export const USER_TYPES = {
  STAFF: 'Staff',
  PATRON: 'Patron',
  SYSTEM: 'System',
  SHADOW: 'Shadow',
};

export const EDIT_RESOURCE_HEADINGS = {
  EDIT_INSTANCE: 'Edit instance',
  EDIT_WORK: 'Edit work',
  NEW_WORK: 'New work',
  NEW_INSTANCE: 'New instance',
  DUPLICATE_WORK: 'Duplicate work',
  DUPLICATE_INSTANCE: 'Duplicate instance',
};

export const SORT_DIRECTIONS = {
  ASCENDING: 'ascending',
  DESCENDING: 'descending',
};

export const COMMON_BUTTON_LABELS = {
  ACTIONS: 'Actions',
  APPLY: 'Apply',
  CANCEL: 'Cancel',
  CLOSE: 'Close',
  COLLAPSE_ALL: 'Collapse all',
  CONFIRM: 'Confirm',
  CONTINUE: 'Continue',
  CREATE: 'Create',
  DELETE: 'Delete',
  EDIT: 'Edit',
  EXPAND_ALL: 'Expand all',
  NEXT: 'Next',
  NEW: 'New',
  OK: 'Ok',
  PREVIOUS: 'Previous',
  RECEIVE: 'Receive',
  REMOVE: 'Remove',
  RESET_ALL: 'Reset all',
  SAVE: 'Save',
  SAVE_AND_CLOSE: 'Save & close',
  SAVE_AND_CREATE_ANOTHER: 'Save & create another',
  SAVE_AND_KEEP_EDITING: 'Save & keep editing',
  SEARCH: 'Search',
  SUBMIT: 'Submit',
  YES: 'Yes',
  NO: 'No',
  DUPLICATE: 'Duplicate',
};

export const RESULTS_PANE_NOT_FOUND_MESSAGE = 'No results found. Please check your filters.';
export const RESULTS_PANE_CHOOSE_FILTER_MESSAGE =
  'Choose a filter or enter a search query to show results.';
export const INVALID_REFERENCE_MESSAGE = 'Invalid reference';

export const LIST_ASSERTION_MODES = {
  ABSENT: 'absent',
  EXISTS: 'exists',
};

export const DATE_RANGE_FIELD_LABELS = {
  FROM: 'From',
  TO: 'To',
};

export const NO_VALUE = 'No value set-';

export const NO_BARCODE = 'No barcode';

export const FTP_PROTOCOLS = {
  SFTP: 'SFTP',
  FTP: 'FTP',
};

export const FILE_TYPES = {
  CSV: 'csv',
  JSON: 'json',
};

export const CUSTOM_FIELD_ENTITY_TYPES = {
  USER: 'user',
  PURCHASE_ORDER: 'purchase_order',
  PO_LINE: 'po_line',
};

export const CUSTOM_FIELD_TYPES = {
  SINGLE_CHECKBOX: 'SINGLE_CHECKBOX',
  DATE_PICKER: 'DATE_PICKER',
  MULTI_SELECT_DROPDOWN: 'MULTI_SELECT_DROPDOWN',
  RADIO_BUTTON: 'RADIO_BUTTON',
  SINGLE_SELECT_DROPDOWN: 'SINGLE_SELECT_DROPDOWN',
  TEXTBOX_LONG: 'TEXTBOX_LONG',
  TEXTBOX_SHORT: 'TEXTBOX_SHORT',
};

export const INSTANCE_RELATIONSHIP_TYPES = {
  BOUND_WITH: 'bound-with',
  MONOGRAPHIC_SERIES: 'monographic series',
  MULTIPART_MONOGRAPH: 'multipart monograph',
};

export const TIMER_TYPES = {
  USER: 'USER',
  SYSTEM: 'SYSTEM',
};

export const SEARCH_AND_FILTER_PANE_TITLE = 'Search & filter';

export const THE_LIST_CONTAINS_NO_ITEMS = 'The list contains no items';

export const HOLDING_RECEIVING_HISTORY = {
  DISPLAY_SUMMARY: 'Display summary',
  COPY_NUMBER: 'Copy number',
  ENUMERATION: 'Enumeration',
  CHRONOLOGY: 'Chronology',
  RECEIPT_DATE: 'Receipt date',
  COMMENT: 'Comment',
  PUBLIC_DISPLAY: 'Public display',
  SOURCE: 'Source',
  USER: 'User',
  RECEIVING: 'Receiving',
};

export const INVENTORY_ITEMS = {
  EFFECTIVE_CALL_NUMBER: 'Effective call number',
  CALL_NUMBER: 'Call number',
  BARCODE: 'Item barcode',
  ACCESSION_NUMBER: 'Accession number',
  MATERIAL_TYPE: 'Material type',
  COPY_NUMBER: 'Copy number',
  SHELVING_ORDER: 'Shelving order',
  ENUMERATION: 'Enumeration',
  CHRONOLOGY: 'Chronology',
  VOLUME: 'Volume',
  DISPLAY_SUMMARY: 'Display summary',
};

export const EHOLDINGS_PACKAGE_CONTENT_TYPES = {
  ALL: 'All',
  AGGREGATED_FULL_TEXT: 'Aggregated Full Text',
  ABSTRACT_AND_INDEX: 'Abstract and Index',
  E_BOOK: 'E-Book',
  E_JOURNAL: 'E-Journal',
  MIXED_CONTENT: 'Mixed Content',
  ONLINE_REFERENCE: 'Online Reference',
  PRINT: 'Print',
  STREAMING_MEDIA: 'Streaming Media',
  UNKNOWN: 'Unknown',
};

export const HOLDING_TABLE_CONTENT = {
  HOLDINGS: 'Holdings:',
  ITEM_BARCODE: 'Item: barcode',
  STATUS: 'Status',
  COPY_NUMBER: 'Copy number',
  ENUMERATION: 'Enumeration',
  CHRONOLOGY: 'Chronology',
  EFFECTIVE_LOCATION: 'Effective location',
};

export const UUID_V4_PATTERN =
  '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}';

export const MATCH_PROFILE_QUALIFIER_TYPES = {
  BEGINS_WITH: 'BEGINS_WITH',
  ENDS_WITH: 'ENDS_WITH',
  CONTAINS: 'CONTAINS',
};

export const MATCH_PROFILE_STATIC_VALUE_TYPES = {
  TEXT: 'Text',
  NUMBER: 'Number',
  DATE: 'Date',
  DATE_RANGE: 'Date range',
};

export const ARIA_LABELS = {
  SELECT_ALL: 'Select all',
};

export const GENERIC_FIELDS_LABELS = {
  ADDRESS: 'Address',
  CODE: 'Code',
  CURRENCY: 'Currency',
  NAME: 'Name',
  DESCRIPTION: 'Description',
  NOTE: 'Note',
  PREFIX: 'Prefix',
  STATUS: 'Status',
  SUFFIX: 'Suffix',
  TAGS: 'Tags',
  TITLE: 'Title',
  TYPE: 'Type',
  VALUE: 'Value',
};
