# `cypress/support/fragments/dashboard/editWidget.js`

Encapsulates the edit-widget form. `export default { ...WidgetForm, ... }`, where `WidgetForm = widgetFormConstructor(editWidgetPane)` — see [[dashboard__widgetForm]] for the ~32 inherited shared methods (`waitLoading`, `fillWidgetName`, `saveWidget`, filter/sort/results helpers, etc.).

Own additional methods:
- `assertWidgetFields(...)` verify widget field values
- `handleOptionalFieldsAssertions(configuration, simpleSearchDefinition)` conditionally assert optional fields
- `assertConfigurableProperties({...})` verify configurable properties
- `assertFilterColumns(columns, simpleSearchDefinition)` verify filter column selections
- `assertMatches({...}, simpleSearchDefinition)` verify match checkboxes
- `assertResultColumns(columns, simpleSearchDefinition)` verify result column selections
- `assertSortColumn({...}, simpleSearchDefinition)` verify sort column selection
