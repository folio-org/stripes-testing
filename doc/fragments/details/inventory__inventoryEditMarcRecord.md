# `cypress/support/fragments/inventory/inventoryEditMarcRecord.js`

Encapsulates the quickMARC editor pane for editing MARC bibliographic records from Inventory, supporting field-level add, delete, edit, and save operations.
Functions:
- saveAndClose()
- deleteField(rowIndex)
- confirmDeletingField()
- checkEditableQuickMarcFormIsOpened()
- addField(fieldNumber, content, rowIndex)
- editField(content, newContent)
