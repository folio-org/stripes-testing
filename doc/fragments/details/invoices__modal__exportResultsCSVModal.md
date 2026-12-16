# `cypress/support/fragments/invoices/modal/exportResultsCSVModal.js`

Encapsulates the "Export settings" modal for exporting invoices and invoice lines to CSV in the FOLIO Invoices UI.
Functions:
- waitLoading()
- exportResults()
- assertExportedCSVFile({ content, expectedFields, fileMask, sortFileData })
- selectInvoiceFields(fields = [])
- selectInvoiceLineFields(fields = [])
