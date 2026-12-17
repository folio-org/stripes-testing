# `cypress/support/fragments/circulation/loan-policy.js`

Fragment for the Circulation > Loan Policies settings page, with form filling for loanability/renewals/holds periods and full API CRUD support.
Functions:
- getDefaultRollingLoanPolicy(limit)
- getExampleLoanPolicy()
- waitLoading()
- clickNewButton()
- fillLoanPolicy(loanPolicy)
- fillLoans(loanPolicy)
- fillRenewals(loanPolicy)
- saveAndCloseLoanPolicy()
- clickActionsButton()
- clickEditButton()
- clickDeleteButton()
- confirm()
- selectLoanPolicyByName(name)
- verifyLoanPolicy(loanPolicy)
- verifyKeyValue(verifyKey, verifyValue)
- verifyLoanPolicyInNotInTheList(name)
- getLoanPoliciesViaAPI()
- deleteLoanPolicyByNameViaAPI(name)
- verifyPoliciesCreated(policiesData, expectedCount)
- createViaApi(loanPolicy)
- deleteApi(id)
- getApi(searchParams)
- createLoanableNotRenewableLoanPolicyApi(loanPolicy)
- createRenewableLoanPolicyApi(loanPolicy)

Also exports a named `defaultLoanPolicy` constant (default loan policy test data object), separate from the default export.
