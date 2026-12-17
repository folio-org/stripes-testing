# `cypress/support/fragments/consortium-manager/authorization-roles/compareRoles.js`

Encapsulates the Compare Roles/Users view in Consortium Manager authorization settings, including capability and capability-set comparison across multiple panes.

Named exports (string constants): `selectRolePlaceholderText`, `selectUserPlaceholderText`.

Default export:
- `checkRolesDropdownDisabled(paneIndex=0)` / `checkUsersDropdownDisabled(paneIndex=0)` verify the role/user select dropdown is disabled for a given pane
- `checkMembersDropdownPlaceholder(paneIndex=0)` verify the member select placeholder text
- `clickCompareRoles()` / `clickCompareUsers()` switch between compare-roles and compare-users modes
- `checkAvailableTenants(memberNamesArray, paneIndex=0)` verify tenant/member options in a pane's dropdown
- `selectMember(memberName, paneIndex=0)` select a tenant/member in a pane
- `selectRole(roleName, paneIndex=0)` / `selectUser(username, paneIndex=0)` select a role or user in a pane
- `verifySelectedRole(roleName, paneIndex=0)` / `verifySelectedUser(username, paneIndex=0)` verify the selected role/user value
- `checkRolePresent(roleName, isPresent=true, paneIndex=0)` / `checkUserPresent(username, isPresent=true, paneIndex=0)` verify a role/user is (not) listed
- `checkNoRolesPresent(paneIndex=0)` / `checkNoUsersPresent(paneIndex=0)` verify empty role/user list
- `checkCapability({table, resource, action}, isSelected=true, isHighlighted=false, paneIndex=0)` verify a capability row's checked/highlighted state
- `checkCapabilitySet({table, resource, action}, isSelected=true, isHighlighted=false, paneIndex=0)` verify a capability-set row's checked/highlighted state
- `verifyNoCapabilitiesFound(paneIndex=0)` / `verifyNoCapabilitySetsFound(paneIndex=0)` verify empty capability/capability-set results
- `clickOnCapabilitiesAccordion(isOpen=true, paneIndex=0)` / `clickOnCapabilitySetsAccordion(isOpen=true, paneIndex=0)` toggle the capabilities/capability-sets accordion
