# `cypress/support/fragments/eholdings/eHoldingsNewCustomPackage.js`

Encapsulates the new custom package creation/edit form in eHoldings.

Exported functions:
- `waitLoading()`
- `fillInRequiredProperties(packageName)`
- `chooseContentType(contentTypeValue)`
- `chooseAccessStatusType(accessStatusTypeName)`
- `fillPackageDisplayName(value)`
- `verifyCustomAlternateNamesInfoPopover()`
- `verifyPackageDisplayNameInfoPopover()`
- `verifyCustomDescriptionEditorExists()` — "Custom description" rich text editor and the info icon in its label are displayed (custom and managed package forms)
- `verifyNewCustomPackageFormFields()`
- `saveAndClose()`
- `checkPackageCreatedCallout(calloutMessage)`
- `verifyNameFieldValue(expectedValue)`
- `addDateRange()`
- `fillDateRange(startDate, endDate)`
- `deleteDateRange()`
- `verifyDateRangeFieldsExist()`
- `verifyDateRangeFieldsAbsent()`
- `verifyAddDateRangeButtonExists()`
- `verifySaveButtonEnabled()`
- `verifyDateRangeValues(startDate, endDate)`
- `verifyNoCoverageDatesMessage()`
- `checkPackageUpdatedCallout()`
- `clickAddAlternateNameButton()`
- `addAlternateName(alternateName, { index, clickAddButton })`
- `verifyFormattedDescription(getRoot, formatting)` — named export: checks the markup of a formatted "Custom description" (strong/em/u, ol/ul with nested item, heading level + text-align, link href/text) inside the element yielded by `getRoot()`
- `typeInCustomDescription(text)` — types with real key events (cypress-real-events) at the cursor of the "Custom description" editor (at the end if not focused); `{enter}` presses Enter
- `placeCursorAtEndOfCustomDescription()` — puts the cursor at the end of the last block of the editor
- `selectTextInCustomDescription(text)` — selects the first occurrence of the text in the editor
- `clickCustomDescriptionToolbarButton(button)` — toolbar button: `bold`, `italic`, `underline`, `alignLeft`, `alignCenter`, `alignRight`, `bulletList`, `orderedList`, `link`
- `formatTextInCustomDescription(text, buttons)` — selects the text and clicks each toolbar button
- `chooseCustomDescriptionTextStyle(textStyle)` — "Text style" select: Paragraph, Heading 1/2/3
- `insertLinkInCustomDescription(url)` — text selected first: "Insert link" → type the URL into the auto-focused "Link URL" (real key events, no blur) → "Apply"
- `verifyCustomDescriptionFormatting(formatting)` — `verifyFormattedDescription` for the form editor
- `addFormattedTextFragmentsToCustomDescription({ bold, italic, underline, allFormats })` — types the fragments on separate lines, formats each (Bold / Italic / Underline / all three) and verifies the markup
- `addListsToCustomDescription({ numberedItems, bulletedItems, indentedItem })` — numbered + bulleted list at the end, last bulleted item indented with Tab; verifies the markup
- `addHeadingWithAlignmentsToCustomDescription(text, { heading, headingLevel })` — adds the text, applies "Heading N" to the paragraph with `heading`, clicks Align left/center/right; verifies h-level and `text-align: right`
- `addLinkToCustomDescription({ text, url })` — selects the text, inserts the link, verifies it
- Note: the "Custom description" methods also work in the edit form of a package (same editor id)
