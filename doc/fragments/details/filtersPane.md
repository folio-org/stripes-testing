# `cypress/support/fragments/filtersPane.js`

Generic, reusable filter pane utilities shared across modules. Wraps the standard FOLIO filter accordion/search pane with typed assertion and action helpers.

Functions:
- `assertResetAllButtonState(filtersPane, {disabled})` check enabled/disabled state of the Reset All button
- `assertMultiSelectFilterValues(filtersPane, filterLabel, values, options)` assert selected chip values in a multiselect filter
- `assertMultiSelectFilterOptionsValues(filtersPane, filterLabel, values, options)` assert options available in a multiselect dropdown
- `assertCheckboxFilterValues(filtersPane, filterLabel, labels, options)` assert checkbox states in a filter accordion
- `assertSelectFilterValue(filtersPane, filterLabel, value, options)` assert the selected value in a select filter
- `assertSelectionFilterValue(filtersPane, filterLabel, value, options)` assert the selected value in a Selection (combobox) filter
- `assertSelectionFilterOptionsValues(filtersPane, filterLabel, values, options)` assert available options in a Selection filter dropdown
- `assertDateRangeFilterValues(filtersPane, filterLabel, {from, to}, options)` assert from/to date values in a date-range filter
- `clearFilter(filtersPane, filterLabel)` remove all selections from a named filter
- `clearAllFilters(filtersPane, options)` click "Reset all" to clear every filter
- `filterByMultiSelectOptions(filtersPane, filterLabel, selectOptions, options)` select multiple options in a multiselect filter
- `removeMultiSelectChips(filtersPane, filterLabel, chipValues)` remove specific chips from a multiselect filter
- `filterByCheckboxes(filtersPane, filterLabel, labels, options)` toggle checkbox filters
- `filterBySelect(filtersPane, filterLabel, value, options)` select a value in a select filter
- `filterByTextField(filtersPane, filterLabel, value, options)` type into a text-field filter
- `filterBySelection(filtersPane, filterLabel, value, options)` choose a value in a Selection (combobox) filter
- `filterByDateRange(filtersPane, filterLabel, {from, to}, options)` fill in a date-range filter
- `setFilterAccordionExpanded(filtersPane, filterLabel, desiredExpanded)` expand or collapse a filter accordion
- `expandFilterAccordion(filtersPane, filterLabel)` expand a filter accordion
- `collapseFilterAccordion(filtersPane, filterLabel)` collapse a filter accordion
- Builder helpers: `buildMultiSelectFilterValuesAssertion(filtersPane)`, `buildMultiSelectFilterOptionsValuesAssertion(filtersPane)`, `buildCheckboxFilterValuesAssertion(filtersPane)`, `buildSelectFilterValueAssertion(filtersPane)`, `buildSelectionFilterValueAssertion(filtersPane)`, `buildDateRangeFilterValuesAssertion(filtersPane)`
- `assertFilterAccordions(filtersPane, labels = [], options = {})` assert the filter accordions with the given labels are shown (optionally expanded per options.expanded)
- `assertFilterClearButton(filtersPane, filterLabel, visible = true)` assert the clear (x) button of a filter section is shown/absent
- `filterSelectionOptions(text)` type text into the opened selection list filter and assert the options shown
- `selectHighlightedSelectionOption()` press Down arrow + Enter in the opened selection filter input
- `waitForFiltersLoaded(filtersPane)` wait until the spinner in the filters pane is gone
- `waitForSearchCompleted(filtersPane)` wait 2 s, then until the search loading icon is gone
