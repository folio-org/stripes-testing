# `cypress/support/fragments/loans/renewals.js`

Encapsulates the loan renewal flow in the FOLIO Users / Loans UI, including the renewal confirmation modal, override modal, and patron-block override.
Functions:
- renewalBlockMessage (exported string constant, not a function)
- checkLoansPage()
- generateInitialLink(userId, loanId)
- renewWithoutOverrideAccess(itemData)
- renewWithOverrideAccess(itemData)
- startOverriding(itemData)
- fillOverrideInfo()
- overrideLoan()
- checkLoanDetails({ firstName, lastName })
- renewAllLoans()
- confirmRenewalsSuccess()
- renewBlockedPatron(commentText)
- verifyModal(header, content)
- viewBlockDetails()
- verifyBlockModalButtons()
- closeBlockModal()
- verifyBlockModalClosed(modalTitle)
- clickOverrideButton()
- verifyOverridePatronBlockModal()
- fillOverrideCommentAndSave(commentText)
- verifyOverrideModalClosed()
- `waitLoanDetailsLoading()` wait for the loans page pane header
