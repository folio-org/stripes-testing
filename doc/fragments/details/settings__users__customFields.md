# `cypress/support/fragments/settings/users/customFields.js`

User custom fields settings: navigate to the Custom fields pane, open the edit pane, add/edit/delete fields of every type (text field, text area, checkbox, date picker, radio button set, single select, multi-select), set per-field accordion placement, verify created/viewed fields, and API CRUD for custom fields and their accordion-label config.

Functions:
- `openTabFromInventorySettingsList()`
- `waitLoading()`
- `visitCustomFieldsSettings()`
- `moveAllCustomFieldsToAccordion(fieldLabelTexts, accordionLabel)`
- `verifyCustomFieldsPaneIsOpen()`
- `verifyCustomFieldExists(name)`
- `verifyEditCustomFieldsPaneIsOpen()`
- `verifyAddCustomFieldButtonIsActive()`
- `openEdit()`
- `verifyCustomFieldsPresent(fieldLabels)`
- `expandCustomFieldInEditPane(fieldLabelText)`
- `setDisplayInAccordion(fieldLabelText, accordionLabel)`
- `setDisplayInAccordionForFields(fieldLabelTexts, accordionLabel)`
- `verifyDisplayInAccordion(fieldLabelText, accordionLabel)`
- `verifyDisplayInAccordionForFields(fieldLabelTexts, accordionLabel)`
- `verifyRequiredOptionVisible(fieldLabelText, isVisible=true)`
- `verifyDefaultCheckboxesVisible(fieldLabelText, optionLabels)`
- `setRequiredOption(fieldLabelText)`
- `setMultiSelectDefaults(fieldLabelText, optionLabels)`
- `setRadioButtonDefault(fieldLabelText, optionLabelText)`
- `setSingleSelectDefault(fieldLabelText, optionLabelText)`
- `verifySaveAndCloseButtonEnabled()`
- `saveAndClose()`
- `expandCustomFieldInViewPane(fieldLabelText)`
- `verifyRequiredValue(fieldLabelText, checked=true)`
- `verifyMultiSelectDefaults(fieldLabelText, optionLabels)`
- `verifyRadioButtonDefault(fieldLabelText, optionLabelText)`
- `verifySingleSelectDefault(fieldLabelText, optionLabelText)`
- `addMultiSelectCustomField(data)`
- `fillMultiSelectCustomFieldOnly(data)`
- `fillCustomTextFieldOnly(data)`
- `fillCustomTextAreaOnly(data)`
- `fillCustomCheckBoxOnly(data)`
- `fillCustomDatePickerOnly(data)`
- `fillCustomRadioButtonOnly({data})`
- `fillCustomSingleSelectOnly({data})`
- `clickAddOptionButton()`
- `fillOptionInRow(rowIndex, optionText)`
- `clickEditNewButton()`
- `editMultiSelectCustomField(oldData, newData)`
- `deleteCustomField(name)` (accepts a single name or an array for bulk deletion)
- `addCustomTextField(data)`
- `addCustomTextArea(data)`
- `addTextAreaCustomField(text)`
- `addCustomCheckBox(data)`
- `addCustomDatePicker(data)`
- `addCustomRadioButton({data})`
- `addCustomSingleSelect({data})`
- `editButton()`
- `confirmDeletion()`
- `verifyDeletedCustomFields(field)`
- `verifyEditButtonAbsent()`.
- createCustomFieldsViaApi(customFields, entityType)
- deleteCustomFieldsViaApi({...})
- getCustomFieldsAccordionLabelViaApi(defaultLabel)

API helpers: `getCustomFieldsViaApi(entityType)`, `createCustomFieldsViaApi(customFields, entityType)`, `updateCustomFieldsViaApi(customFields, entityType)`, `deleteCustomFieldsViaApi({ids, entityType})`, `getCustomFieldsConfigViaApi()`, `getCustomFieldsAccordionLabelViaApi(defaultLabel='Custom fields')`.
