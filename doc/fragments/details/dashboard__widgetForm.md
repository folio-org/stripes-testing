# `cypress/support/fragments/dashboard/widgetForm.js`

Default export is the factory function `widgetFormConstructor(formPane)` (`export default widgetFormConstructor;`), which returns an object of shared widget-form methods. It is consumed via `{ ...WidgetForm }` spreads by `dashboard/editWidget.js` and `dashboard/newWidget.js`, each passing their own pane.

Returned object's methods:
- `waitLoading()` wait for the widget form to load
- `fillWidgetName(value)` fill the widget name field
- `selectWidgetDefinition(label)` select the widget definition/type
- `selectResultsDisplayColumn(label, {index=0}={})` select a results-display column
- `fillSearchTermField(value)` / `clearSearchTermField()` fill/clear the search term field
- `clickSearchMatchCheckbox(identifier, {filter='label'}={})` toggle a search-match checkbox
- `addFilter()` / `removeFilter({index=-1}={})` add/remove a filter
- `selectFilterColumn(label, {index=0}={})` select a filter's column
- `addFilterRule({index=0}={})` add a rule to a filter
- `selectFilterComparator(comparatorLabel, {index=0, ruleIndex=0}={})` select a filter rule's comparator
- `fillFilterTextValue(value, {index=0, ruleIndex=0}={})` fill a filter rule's text value
- `selectSortBy(label)` / `selectSortDirection(label)` select sort column/direction
- `addColumn()` add a results column
- `saveWidget()` save the widget
- `assertSearchAccordionExists()` / `assertFiltersAccordionExists()` / `assertResultsDisplayAccordionExists()` verify form accordions exist
- `assertWidgetName(value)` / `assertWidgetDefinition(selectedOptionLabel)` verify name/definition field values
- `assertUrlLink(value)` verify the URL link field
- `assertSearchTerm(value)` verify the search term field
- `assertMatchesCheckboxes(items=[])` verify search-match checkbox states
- `assertFilterColumn(columnLabel, {index=0}={})` verify a filter's selected column
- `assertFilterRuleComparator(comparatorValue, {index=0, ruleIndex=0}={})` verify a filter rule's comparator
- `assertFilterRuleValue(value, {index=0, ruleIndex=0}={})` verify a filter rule's value
- `assertFiltersColumnsOptions(labels=[], {index=0}={})` verify a filter's column dropdown options
- `assertSortBy(selectedOptionLabel)` / `assertSortDirection(selectedOptionLabel)` verify sort field values
- `assertResultsColumnsMappings(mappings)` verify results column mappings
- `assertResultsColumnsOptions(labels=[], {index=0}={})` verify a results column's dropdown options
