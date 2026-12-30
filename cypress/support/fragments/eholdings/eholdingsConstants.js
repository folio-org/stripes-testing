// eslint-disable-next-line import/prefer-default-export
export const FILTER_STATUSES = {
  ALL: 'All',
  SELECTED: 'Selected',
  NOT_SELECTED: 'Not selected',
};

// Grouped options of the package "Selection status" dropdown: { group label: [options] }
export const SELECTION_STATUS_GROUPED_OPTIONS = {
  'Selection status': ['All', 'Selected', 'Not selected', 'Ordered through EBSCO'],
  'Visibility status': [
    'Visible somewhere',
    'Hidden somewhere',
    'Hidden in Publication Finder',
    'Hidden in Full Text Finder Resolver',
    'Excluded from MARC export',
  ],
};

export const PACKAGE_TYPES = {
  CUSTOM: 'Custom',
  VARIABLE: 'Variable',
  COMPLETE: 'Complete',
};

export const PACKAGE_ACCESS = {
  ALL: 'All',
  PUBLIC: 'Public',
  CONTROLLED: 'Controlled',
};

// Options of the "Select a search mode" select in the Packages search
export const PACKAGES_SEARCH_MODES = {
  ADVANCED_SEARCH: 'Advanced search',
  EXACT_PHRASE: 'Exact phrase',
  EXACT_MATCH: 'Exact match',
  BEGINS_WITH: 'Begins with',
  CONTAINS_ALL: 'Contains all',
  CONTAINS_ANY: 'Contains any',
};

// Options of the "Select a field to search" select in the Packages search
export const PACKAGES_SEARCH_FIELDS = {
  PACKAGE_NAME: 'Package name',
  KEYWORD: 'Keyword',
};

// Options of the "Select a search mode" select in the Titles search
export const TITLES_SEARCH_MODES = {
  ADVANCED_SEARCH: 'Advanced search',
  BEGINS_WITH: 'Begins with',
  CONTAINS_ALL: 'Contains all',
  CONTAINS_ANY: 'Contains any',
  EXACT_MATCH: 'Exact match',
  EXACT_PHRASE: 'Exact phrase',
  PROXIMITY: 'Proximity',
};

// Options of the "Select a field to search" select in the Titles search
export const TITLES_SEARCH_FIELDS = {
  TITLE: 'Title',
  ISSN_ISBN: 'ISSN/ISBN',
  PUBLISHER: 'Publisher',
  SUBJECT: 'Subject',
};
