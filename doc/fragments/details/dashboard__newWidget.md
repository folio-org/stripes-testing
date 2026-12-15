# `cypress/support/fragments/dashboard/newWidget.js`

Encapsulates the new-widget creation form. `export default { ...WidgetForm, ... }`, where `WidgetForm = widgetFormConstructor(newWidgetPane)` — see [[dashboard__widgetForm]] for the ~32 inherited shared methods (`waitLoading`, `fillWidgetName`, `saveWidget`, filter/sort/results helpers, etc.).

Own additional method:
- `assertWidgetDefaults({name, configuration: {configurableProperties, filters, matches, results}})` verify the widget form's default field values
