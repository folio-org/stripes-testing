# `cypress/support/fragments/dashboard/widget.js`

No default export. Exports six named `HTML.extend(...)` interactor objects for a Dashboard widget and its table/filter controls.

- `Widget` selector `[class^="widgetContainer-"]`; filters: `title`, `rowsCount`; actions: `openActions`, `clickAction(action)`
- `WidgetTable` selector `table[class^="table-"]`; filters: `rowCount`, `columns`, `columnCount`
- `WidgetTableRow` selector `tbody tr[role="row"]`; filters: `content`, `index`
- `WidgetTableCell` selector `td[role="cell"]`; filters: `content`, `row`, `column`, `columnIndex`, `href`, `clickable`; actions: `hrefClick`
- `WidgetFilter` selector `[data-testid^="simple-search-field-array"]`; filters: `index`, `filterBy`, `ruleCount`; actions: `selectFilterBy`, `addRule`, `delete`
- `WidgetFilterRule` selector `[data-testid^="simple-search-filter-rule-array"]`; filters: `index`, `comparator`, `value`; actions: `selectComparator`, `fillTextValue`
