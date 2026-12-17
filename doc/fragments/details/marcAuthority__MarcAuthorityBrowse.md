# `cypress/support/fragments/marcAuthority/MarcAuthorityBrowse.js`

Browse mode for MARC Authorities headings/references browse pane with option selection and result verification.
Functions:
- `waitEmptyTable()`
- `waitLoading()`
- `checkPresentedColumns()`
- `checkFiltersInitialState()`
- `selectOptionAndQueryAndCheck(searchOption, value)`
- `searchBy(searchOption, value)`
- `searchByChangingParameter(searchOption, value)`
- `searchByChangingValue(searchOption, value)`
- `checkSearchOptions()`
- `checkSelectedSearchOption(searchOption)`
- `getNotExistingHeadingReferenceValue(requestedHeadingReference)`
- `checkHeadingReferenceInRow(rowNumber, headingReferenceValue, isRef)`
- `checkResultWithNoValue(value)`
- `checkResultWithValue(auth, value, isShown, checkHighlighted, typeOfHeading)`
- `checkResultWithValueA(valueA, auth, valueAuth, ref, valueRef)`
- `checkResultWithValueB(auth, valueAuth, ref, valueRef)`
- `checkHeadingReference(nonExactheadingReference, headingReference)`
- `verifyBrowseAuthorityPane(searchOption, inputValue)`
- `checkAllRowsHaveOnlyExpectedValues(columnIndex, expectedValues)`
- `clickResetAllAndCheck()`
- `verifyNotExactMatchPlaceholderLayout(value)` verify the layout/alignment of the "not exact match" placeholder row for the value
