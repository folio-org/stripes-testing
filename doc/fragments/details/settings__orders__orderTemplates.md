# `cypress/support/fragments/settings/orders/orderTemplates.js`

Fragment for Settings > Orders > Order templates: waitLoading, clickNewOrderTemplateButton, fillTemplateInformationWithAcquisitionMethod...

Functions:
- `waitLoading(ms = DEFAULT_WAIT_TIME)`
- `clickNewOrderTemplateButton()`
- `fillTemplateInformationWithAcquisitionMethod(templateName, organizationName, acquisitionMethod)`
- `checkTemplateCreated(templateName)`
- `saveTemplate()`
- `goToTemplatesFromOrders()`
- `deleteTemplate(templateName, action = 'Confirm')`
- `selectTemplate(templateName)`
- `closeTemplate()`
- `editTemplate(templateName)`
- `getDefaultOrderTemplate({ isPackage = false, currency = 'USD', additionalProperties = {} })`
- `createOrderTemplateViaApi(orderTemplate)`
- `assertPolOngoingOrderSectionAbsent()`
- `assertPaymentTermsSectionAbsent()`
- `expandAll()`
- `assertMultiYearPrepaymentChecked()`
- `assertPaymentTermsCardContainsFund(fyCode, fundName)`
- `assertPaymentTermsCardShowsNoItems(fyCode)`
- `verifyExpandCollapseAllButton({ expanded = false } = {})`
- `openDuplicateModal()`
- `verifyDuplicateModalContent()`
- `cancelDuplicateModal()`
- `submitDuplicateModal()`
- `duplicateTemplate()`
- `checkTemplateViewDetails({ fields = [], fundDistribution = [], physicalResourceDetails = [], } = {})`
- `verifyTemplateViewFieldsEmpty({ except = [] } = {})`
- `getOrderTemplateByNameViaApi(templateName)`
- `deleteOrderTemplateViaApi(orderTemplateId, { failOnStatusCode = false } = {})`
- `openEditForm()`
- `checkFundRestrictionErrorToastPresent()`
- `checkFundRestrictionErrorToastAbsent()`
