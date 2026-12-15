# `cypress/support/fragments/invoices/voucherExportForm.js`

Encapsulates the Voucher Export pane in FOLIO Invoices settings, covering batch-group selection, manual export, table verification, and download.
Functions:
- waitLoading()
- checkButtonsConditions(fields = [])
- selectBatchGroup({ batchGroup, refresh = false })
- getVoucherExportStatus({ index = 0 } = {})
- checkTableContent({ records = [] } = {})
- downloadVoucher({ index = 0 } = {})
- closeVoucherExportForm()
- clickCancelButton()
- clickRunManualExportButton()
