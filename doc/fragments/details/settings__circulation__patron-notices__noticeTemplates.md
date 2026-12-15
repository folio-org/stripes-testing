# `cypress/support/fragments/settings/circulation/patron-notices/noticeTemplates.js`

Patron notice templates preview and API helpers. The default export spreads `...CirculationPane` (`baseCirculationPane.js`, which itself spreads `...SettingsPane`), so it also carries those pages' shared methods (e.g. `goToCirculationTab()`, `goToSettingsCirculation(option)`, `verifyPageTitle(title)`, `cancelEditing()`, plus `SettingsPane`'s own methods).  
Own functions: `waitLoading()`, `getDefaultTemplate({id, category})`, `checkPreview(previewText)`, `collapseAll()`, `expandAll()`, `createViaApi(template)`, `getViaApi(query)`, `deleteViaApi(templateId)`
