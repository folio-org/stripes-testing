# `cypress/support/fragments/agreements/newAgreement.js`

Encapsulates the new/create Agreement form.

Functions:
- `defaultAgreement` default agreement payload (draft status, current date)
- `getdefaultAgreement()` returns `defaultAgreement`
- `fill(specialAgreement)` fill all fields in the new agreement form
- `checkSelectFields()` assert dropdown fields are rendered
- `save()` click Save
- `waitLoading()` wait for form to load
- `assertAgreementCreatedCallout(label)` verify creation success callout
