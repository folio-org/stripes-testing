# `cypress/support/fragments/settings/circulation/patron-notices/noticePolicies.js`

API helper for patron notice policies.  
Functions (default export): `createWithTemplateApi(policyProps)`, `createApi()`, `getApi(searchParams)`, `deleteViaApi(id)`.

Also exports (named exports): `NOTICE_ACTIONS` (`{checkin, checkout}` constants), `defaultNoticePolicy` (static default policy object), `getDefaultNoticePolicy({id, name, templateId})` (builds a policy data object), `NOTICE_CATEGORIES` (notice category constants: `loan`, `request`, `AutomatedFeeFineCharge`, `AutomatedFeeFineAdjustment`, `FeeFineCharge`, `FeeFineAction`).
