# `cypress/support/fragments/agreements/editAgreement.js`

Encapsulates the edit Agreement form.

Functions:
- `waitLoading()` wait for edit agreement form to load
- `removeOrganization()` remove organization from form
- `saveAndClose()` save and close
- `clickAddInternalContact()` add an internal contact
- `clickLinkUser()` open user link modal
- `verifyInternalContactIsShown(userName)` assert contact is shown
- `clickAddSupplementaryDocuments()` add supplementary docs section
- `setRoleByName(userName, roleName)` set a contact role
- `fillSupplementaryDocumentsFields({name, category, note, location, url})` fill supplementary doc fields
- `uploadFile(fileName)` upload a file to supplementary documents
- `verifyFileIsUploadedToSupplementaryDocument(fileName)` assert uploaded file
- `linkLicense(licenseName, status)` link a license
- `deleteLicense()` unlink a license
- `addOrganization(organizationName, roleName)` add an organization
