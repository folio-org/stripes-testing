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
