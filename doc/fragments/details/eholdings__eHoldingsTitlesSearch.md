# `cypress/support/fragments/eholdings/eHoldingsTitlesSearch.js`

Encapsulates the eHoldings titles search pane with field-based search (subject, title, ISSN/ISBN, publisher) and filter accordions.

Exported functions:
- `waitLoading()`
- `bySubject(subjectValue)`
- `byTitle(titleValue)`
- `byPublicationType(type)`
- `bySelectionStatus(selectionStatus)`
- `openTitle(itemTitle)`
- `checkTitleInfo(publicationType, titleValue)`
- `getViaApi(query)`
- `checkRecordCounter(expectedCount)`
- `verifyPackagesAccordionShown(isShown)`
- `openPackagesDropdown()`
- `verifyValueInPackagesDropdownInput(packageName)`
- `fillInPackagesDropdownInput(packageName)`
