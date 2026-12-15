# `cypress/support/fragments/invoices/modal/approveInvoiceModal.js`

Encapsulates the "Approve / Approve & pay invoice" confirmation modal in the FOLIO Invoices UI.
Functions:
- verifyModalView({ isApprovePayEnabled = false } = {})
- verifyModalViewForDuplicateInvoice({ isApprovePayEnabled = false } = {}, vendorInvoiceNo)
- closeModal()
- clickSubmitButton({ isApprovePayEnabled = false } = {})
- clickOnlySubmitButton()
