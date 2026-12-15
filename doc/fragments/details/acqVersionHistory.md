# `cypress/support/fragments/acqVersionHistory.js`

Encapsulates the Version History panel shared across acquisition modules (Orders, Invoices, etc.).

Functions:
- `assertVersionHistoryCard(entityType, {changedFields, eventDate, index, isCurrent, isOriginal, isChangedListAbsent, source})` assert properties of a version history card
- `selectVersionHistoryCard(entityType, {eventDate, index})` click a version history card
- `checkVersionHistoryCardIsActive(entityType, {index, isActive=true})` assert whether a card's clock button is disabled/active
- `clickVersionHistoryCardTitle(entityType, {index})` click a version card's title button
- `checkShowAllButtonInCard(entityType, {index, label, isPresent=true})` assert presence/absence of the "Show all" button in a card
- `clickShowAllButtonInCard(entityType, {index, label})` click the "Show all" button in a card
- `checkChangedFieldsCountInCard(entityType, {index, count})` assert number of changed-field list items in a card
- `verifyVersionsCount(entityType, count)` assert total number of version history cards
- `closeVersionHistory(entityType)` close the version history panel
- `checkAccordionInVersionView(entityType, label, { isPresent = true })` assert an accordion exists/is absent in the <entityType> version view
- `checkFieldsInVersionView(entityType, fields = [])` assert each {key, value} pair is shown in the version view
- `checkHighlightedFieldsInVersionView(entityType, labels = [], { notHighlighted = [] })` assert the given field labels are highlighted (and notHighlighted ones are not); with none given, assert no highlights
