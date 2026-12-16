# `cypress/support/fragments/settings/authorization-policies/authorizationPolicies.js`

Authorization policies settings page list, search, view, verify.  
Functions: `waitLoading()`, `waitContentLoading()`, `clickOnPolicyName(policyName)`, `searchPolicy(policyName)`, `verifyPolicyViewPane(policyName, policyDescription)`, `closePolicyDetailView(policyName)`, `verifyGeneralInformationWhenCollapsed(updatedDate)`, `verifyGeneralInformationWhenExpanded(updatedDate, updatedUser, createdDate, createdUser)`, `verifyPoliciesCount(count)`, `checkPolicyFound(policyName, isFound)`, `verifyPolicyRow(policyName, policyDescription, updated, updatedBy)`, `checkNewButtonShown(isShown)`, `checkActionsButtonShownForPolicy(policyName, isShown)`, `clearSearchField()`, `verifyAccessErrorShown()`

Named exports (besides the default export):
- `SETTINGS_SUBSECTION_AUTH_POLICIES` = 'Authorization policies'
