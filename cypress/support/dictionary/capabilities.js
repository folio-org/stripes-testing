import { CAPABILITY_TYPES, CAPABILITY_ACTIONS } from '../constants';

export default {
  // Settings capabilities
  settingsEnabled: {
    type: CAPABILITY_TYPES.SETTINGS,
    resource: 'Settings Enabled',
    action: CAPABILITY_ACTIONS.VIEW,
  },

  // Data capabilities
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
  usersKeycloakAuthUsersItem: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Users-Keycloak Auth-Users Item',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  usersKeycloakAuthUsersItemCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Users-Keycloak Auth-Users Item',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  consortiaUserTenantsCollection: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Consortia User-Tenants Collection',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  userCapabilities: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'User-Capabilities',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  usersBlUsersByUsernameItem: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Users-Bl Users-By-Username Item',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  circulationRulesView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Circulation Rules',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  capabilitiesManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Capabilities',
    action: CAPABILITY_ACTIONS.MANAGE,
  },
  fqmEntityTypesCustomCollectionCreate: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Fqm EntityTypes Custom Collection',
    action: CAPABILITY_ACTIONS.CREATE,
  },
  fqmEntityTypesCustomItemView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Fqm EntityTypes Custom Item',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  fqmEntityTypesCustomItemEdit: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Fqm EntityTypes Custom Item',
    action: CAPABILITY_ACTIONS.EDIT,
  },
  fqmEntityTypesCustomItemDelete: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Fqm EntityTypes Custom Item',
    action: CAPABILITY_ACTIONS.DELETE,
  },
  acquisitionUnitsMembershipsItemView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'Acquisitions-Units Memberships Item',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiCalendarView: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Calendar',
    action: CAPABILITY_ACTIONS.VIEW,
  },
  uiTagsManage: {
    type: CAPABILITY_TYPES.DATA,
    resource: 'UI-Tags',
    action: CAPABILITY_ACTIONS.MANAGE,
  },

  // Procedural capabilities
  uiUsersResetPassword: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Users Reset Password',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
  usersKeycloakPasswordResetLinkGenerate: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'Users-keycloak Password-Reset-Link Generate',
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
  uiReceivingExecute: {
    type: CAPABILITY_TYPES.PROCEDURAL,
    resource: 'UI-Receiving',
    action: CAPABILITY_ACTIONS.EXECUTE,
  },
};
