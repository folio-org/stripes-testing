import {
  Button,
  FieldSet,
  HTML,
  IconButton,
  Popover,
  TextArea,
  TextField,
  including,
  Select,
  Pane,
  RichEditor,
  Label,
  or,
} from '../../../../interactors';

const packageAccessFieldSet = FieldSet('Package access');
const packageUrlField = TextArea('Package URL');
const customDescriptionEditor = RichEditor({ id: 'customDescription' });
const customDescriptionLabel = Label({ for: 'customDescription' });
const nameField = TextField({ name: 'name' });
const contentTypeSelect = Select({ name: 'contentType' });
const accessStatusTypeSelect = Select({ id: 'eholdings-access-type-id' });
const packageDisplayNameField = TextArea('Package display name');
const customAlternateNamesFieldSet = FieldSet('Custom alternate names');
const infoIconButton = IconButton({ icon: 'info' });
const saveAndCloseButton = Button({ type: 'submit' });
const addDateRangeButton = Button('Add date range');
const startDateField = TextField('Start date');
const endDateField = TextField('End date');
const deleteDateRangeButton = Button({ icon: 'trash' });
const addAlternateNameButton = Button('Add alternate name');
const alternateNameField = (index = 0) => TextArea({ name: `customAltNames[${index}].altName` });
const alternateNamesInfoPopoverText =
  'Add familiar alternate names to help staff and patrons easily search for and find packages.';
const packageDisplayNameInfoPopoverText = 'Customize the name of the package as it appears';
const packageAccessInfoPopoverText =
  'Indicate whether the package is Public (free access) or Controlled (paid access).';
const customDescriptionInfoPopoverText =
  'Add a custom description to help staff identify and manage packages.';
// "Custom description" is the stripes-components tiptap Editor: typing and selection go through its
// contenteditable element; setting innerHTML (RichEditor.fillIn) does not update the form value
const customDescriptionContent = '#customDescription [contenteditable="true"]';
// Toolbar IconButtons; the accessible name falls back to the icon name if the label is not applied
const customDescriptionToolbarButtons = {
  bold: ['Bold', 'bold'],
  italic: ['Italic', 'italic'],
  underline: ['Underline', 'underline'],
  alignLeft: ['Align left', 'align-left'],
  alignCenter: ['Align center', 'align-center'],
  alignRight: ['Align right', 'align-right'],
  bulletList: ['Bullet list', 'list'],
  orderedList: ['Ordered list', 'ordered-list'],
  link: ['Insert link', 'link'],
};
// The "Text style" select of the toolbar is not matched by the Select interactor (its root class
// differs); it is the only <select> of the editor
const customDescriptionTextStyleSelect = '#customDescription select';
// Link popover of the toolbar: not matched by the Popover interactor (its root class differs);
// its URL field and "Apply" button are the only ones with this placeholder/label on the form
const linkUrlField = TextField({ placeholder: 'https://' });
const applyLinkButton = Button('Apply');

/**
 * Verifies the markup of a formatted "Custom description" inside the given element
 * (the editor of the form, or the read-only editor of the detail view).
 * @param {Function} getRoot - returns a Cypress chain yielding the element with the description
 * @param {Object} formatting - texts expected with each format; omitted keys are not checked
 */
export const verifyFormattedDescription = (
  getRoot,
  {
    bold,
    italic,
    underline,
    allFormats,
    numberedItems = [],
    bulletedItems = [],
    indentedItem,
    heading,
    headingLevel = 1,
    alignment,
    link,
  } = {},
) => {
  if (bold) getRoot().find('strong').should('contain.text', bold);
  if (italic) getRoot().find('em').should('contain.text', italic);
  if (underline) getRoot().find('u').should('contain.text', underline);
  if (allFormats) {
    getRoot()
      .contains(allFormats)
      .should(($el) => {
        ['strong', 'em', 'u'].forEach((tag) => {
          expect($el.closest(tag).length, `"${allFormats}" inside <${tag}>`).to.be.greaterThan(0);
        });
      });
  }
  numberedItems.forEach((item) => getRoot().find('ol > li').should('contain.text', item));
  if (numberedItems.length) getRoot().find('ol > li').should('have.length', numberedItems.length);
  bulletedItems.forEach((item) => getRoot().find('ul > li').should('contain.text', item));
  if (indentedItem) getRoot().find('ul > li ul > li').should('contain.text', indentedItem);
  if (heading) {
    getRoot()
      .find(`h${headingLevel}`)
      .should('contain.text', heading)
      .then(($heading) => {
        if (alignment) expect($heading.attr('style') || '').to.include(`text-align: ${alignment}`);
      });
  }
  if (link) getRoot().find(`a[href="${link.url}"]`).should('have.text', link.text);
};

export default {
  waitLoading: () => {
    cy.expect(Pane().exists());
  },

  fillInRequiredProperties: (packageName) => {
    cy.do(nameField.fillIn(packageName));
  },

  chooseContentType: (contentTypeValue) => {
    cy.do(contentTypeSelect.choose(contentTypeValue));
  },

  chooseAccessStatusType: (accessStatusTypeName) => {
    cy.do(accessStatusTypeSelect.choose(accessStatusTypeName));
    cy.expect(accessStatusTypeSelect.has({ checkedOptionText: accessStatusTypeName }));
  },

  fillPackageDisplayName: (value) => {
    cy.do(packageDisplayNameField.fillIn(value));
  },

  verifyCustomAlternateNamesInfoPopover: () => {
    cy.do(customAlternateNamesFieldSet.find(infoIconButton).click());
    cy.expect(Popover({ content: including(alternateNamesInfoPopoverText) }).exists());
  },

  verifyPackageDisplayNameInfoPopover: () => {
    cy.do(packageDisplayNameField.find(infoIconButton).click());
    cy.expect(Popover({ content: including(packageDisplayNameInfoPopoverText) }).exists());
  },

  // The info icon toggles the popover on click
  closePackageDisplayNameInfoPopover: () => {
    cy.do(packageDisplayNameField.find(infoIconButton).click());
    cy.expect(Popover({ content: including(packageDisplayNameInfoPopoverText) }).absent());
  },

  // "Package access" of the edit form of a custom package
  verifyPackageAccessInfoPopover: () => {
    cy.do(packageAccessFieldSet.find(infoIconButton).click());
    cy.expect(Popover({ content: including(packageAccessInfoPopoverText) }).exists());
  },

  closePackageAccessInfoPopover: () => {
    cy.do(packageAccessFieldSet.find(infoIconButton).click());
    cy.expect(Popover({ content: including(packageAccessInfoPopoverText) }).absent());
  },

  verifyCustomDescriptionInfoPopover: () => {
    // info icon is rendered inside the label, outside of the rich text editor block
    cy.do(customDescriptionLabel.find(infoIconButton).click());
    cy.expect(Popover({ content: including(customDescriptionInfoPopoverText) }).exists());
  },

  // "Custom description" rich text editor with its label and info icon (custom and managed package forms)
  verifyCustomDescriptionEditorExists: () => {
    cy.expect([
      customDescriptionEditor.exists(),
      customDescriptionLabel.find(infoIconButton).exists(),
    ]);
  },

  fillPackageUrl: (url) => {
    cy.do(packageUrlField.fillIn(url));
    cy.expect(packageUrlField.has({ value: url }));
  },

  fillCustomDescription: (description) => {
    cy.do(customDescriptionEditor.fillIn(description));
    cy.expect(customDescriptionEditor.has({ value: including(description) }));
  },

  // Types at the current cursor position of the "Custom description" editor (at the end when the
  // editor is not focused yet). "{enter}" in the text presses Enter.
  // Real key events (cypress-real-events) are used: cy.type inserts text into the DOM bypassing the
  // ProseMirror keymap, so Enter does not create list items and text lands in the wrong block
  typeInCustomDescription(text) {
    cy.get(customDescriptionContent).then(($editor) => {
      if ($editor[0].ownerDocument.activeElement !== $editor[0]) {
        this.placeCursorAtEndOfCustomDescription();
      }
    });
    text.split('{enter}').forEach((part, index) => {
      if (index > 0) cy.realPress('Enter');
      if (part) cy.realType(part, { delay: 0 });
    });
  },

  // Puts the cursor at the end of the last block of the editor (DOM selection, picked up by ProseMirror)
  placeCursorAtEndOfCustomDescription() {
    cy.get(customDescriptionContent).then(($editor) => {
      const editor = $editor[0];
      const doc = editor.ownerDocument;
      let block = editor.lastElementChild;
      while (block?.lastElementChild && block.lastElementChild.tagName !== 'BR') {
        block = block.lastElementChild;
      }
      const lastText = [...block.childNodes].filter((child) => child.nodeType === 3).pop();
      const range = doc.createRange();
      if (lastText) range.setStart(lastText, lastText.textContent.length);
      else range.setStart(block, 0);
      range.collapse(true);
      editor.focus();
      const selection = doc.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      doc.dispatchEvent(new Event('selectionchange'));
    });
  },

  // Selects the first occurrence of the text in the editor (DOM selection, picked up by ProseMirror)
  selectTextInCustomDescription(text) {
    cy.get(customDescriptionContent).then(($editor) => {
      const editor = $editor[0];
      const doc = editor.ownerDocument;
      const walker = doc.createTreeWalker(editor, doc.defaultView.NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node && !node.textContent.includes(text)) node = walker.nextNode();
      if (!node) throw new Error(`"${text}" not found in "Custom description"`);

      const start = node.textContent.indexOf(text);
      const range = doc.createRange();
      range.setStart(node, start);
      range.setEnd(node, start + text.length);
      editor.focus();
      const selection = doc.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      doc.dispatchEvent(new Event('selectionchange'));
    });
    cy.window().its('document').invoke('getSelection').invoke('toString').should('eq', text);
  },

  // button: a key of customDescriptionToolbarButtons (bold, italic, underline, alignLeft, ...)
  clickCustomDescriptionToolbarButton(button) {
    cy.do(
      customDescriptionEditor
        .find(IconButton({ ariaLabel: or(...customDescriptionToolbarButtons[button]) }))
        .click(),
    );
  },

  // Selects the text and applies each toolbar format to it, e.g. ['bold', 'italic']
  formatTextInCustomDescription(text, buttons) {
    this.selectTextInCustomDescription(text);
    buttons.forEach((button) => this.clickCustomDescriptionToolbarButton(button));
  },

  // "Text style" select of the toolbar: Paragraph, Heading 1, Heading 2, Heading 3
  chooseCustomDescriptionTextStyle(textStyle) {
    cy.get(customDescriptionTextStyleSelect).should('have.length', 1).select(textStyle);
    cy.get(customDescriptionTextStyleSelect).find('option:checked').should('have.text', textStyle);
  },

  // The text must be selected first. The link is applied only by "Apply" (Enter does nothing).
  // The "Link URL" field is auto-focused; it is typed into with real key events, because fillIn
  // blurs the field at the end and the popover closes when the focus leaves it
  insertLinkInCustomDescription(url) {
    this.clickCustomDescriptionToolbarButton('link');
    cy.expect(linkUrlField.has({ focused: true }));
    cy.realType(url, { delay: 0 });
    cy.expect(linkUrlField.has({ value: url }));
    cy.do(applyLinkButton.click());
    cy.expect(linkUrlField.absent());
  },

  verifyCustomDescriptionFormatting(formatting) {
    verifyFormattedDescription(() => cy.get(customDescriptionContent), formatting);
  },

  // The "Custom description" helpers above and below work in both the "New custom package" form and
  // the edit form of a package (the editor has the same id there).
  // Typical TestRail flow, one method per step; formatting: see verifyFormattedDescription

  // Types the bold/italic/underline/all-formats fragments on separate lines and formats each of them.
  // Each fragment is typed first, then selected and formatted, so the marks don't carry over to the
  // next line
  addFormattedTextFragmentsToCustomDescription({ bold, italic, underline, allFormats }) {
    this.typeInCustomDescription(
      `${bold}{enter}${italic}{enter}${underline}{enter}${allFormats}{enter}`,
    );
    this.formatTextInCustomDescription(bold, ['bold']);
    this.formatTextInCustomDescription(italic, ['italic']);
    this.formatTextInCustomDescription(underline, ['underline']);
    this.formatTextInCustomDescription(allFormats, ['bold', 'italic', 'underline']);
    this.verifyCustomDescriptionFormatting({ bold, italic, underline, allFormats });
  },

  // Adds a numbered list and a bulleted list at the end; the indented item is sunk with Tab.
  // indentedItem must be the last of bulletedItems
  addListsToCustomDescription({ numberedItems, bulletedItems, indentedItem }) {
    this.placeCursorAtEndOfCustomDescription();
    this.clickCustomDescriptionToolbarButton('orderedList');
    // Enter on an empty list item leaves the list
    this.typeInCustomDescription(`${numberedItems.join('{enter}')}{enter}{enter}`);
    this.clickCustomDescriptionToolbarButton('bulletList');
    this.typeInCustomDescription(bulletedItems.join('{enter}'));
    // cy.type does not send Tab; a real key press reaches the editor's keymap (sink list item)
    cy.realPress('Tab');
    // leave the nested list, then the list itself
    this.typeInCustomDescription('{enter}{enter}{enter}');
    this.verifyCustomDescriptionFormatting({ numberedItems, bulletedItems, indentedItem });
  },

  // Adds the text as a new paragraph, applies the heading text style to the paragraph holding the
  // heading fragment (text styles apply to the whole paragraph) and clicks Left, Center, Right in turn
  addHeadingWithAlignmentsToCustomDescription(text, { heading, headingLevel = 1 }) {
    this.typeInCustomDescription(text);
    this.selectTextInCustomDescription(heading);
    this.chooseCustomDescriptionTextStyle(`Heading ${headingLevel}`);
    ['alignLeft', 'alignCenter', 'alignRight'].forEach((alignmentButton) => {
      this.selectTextInCustomDescription(heading);
      this.clickCustomDescriptionToolbarButton(alignmentButton);
    });
    this.verifyCustomDescriptionFormatting({ heading, headingLevel, alignment: 'right' });
  },

  // link: { text, url } - the text must already be in the editor
  addLinkToCustomDescription(link) {
    this.selectTextInCustomDescription(link.text);
    this.insertLinkInCustomDescription(link.url);
    this.verifyCustomDescriptionFormatting({ link });
  },

  verifyNewCustomPackageFormFields: () => {
    cy.expect([
      nameField.exists(),
      contentTypeSelect.exists(),
      packageAccessFieldSet.exists(),
      packageDisplayNameField.exists(),
      packageUrlField.exists(),
      customAlternateNamesFieldSet.exists(),
      addAlternateNameButton.exists(),
      customDescriptionEditor.exists(),
      addDateRangeButton.exists(),
    ]);
  },

  saveAndClose: () => {
    cy.do(saveAndCloseButton.click());
  },

  checkPackageCreatedCallout(calloutMessage = 'Custom package created.') {
    cy.expect(HTML(including(calloutMessage)).exists());
  },

  verifyNameFieldValue: (expectedValue) => {
    cy.expect(nameField.has({ value: expectedValue }));
  },

  addDateRange: () => {
    cy.do(addDateRangeButton.click());
  },

  fillDateRange: (startDate, endDate) => {
    cy.do([startDateField.fillIn(startDate), endDateField.fillIn(endDate)]);
  },

  deleteDateRange: () => {
    cy.do(deleteDateRangeButton.click());
  },

  verifyDateRangeFieldsExist: () => {
    cy.expect([startDateField.exists(), endDateField.exists(), deleteDateRangeButton.exists()]);
  },

  verifyDateRangeFieldsAbsent: () => {
    cy.expect([startDateField.absent(), endDateField.absent(), deleteDateRangeButton.absent()]);
  },

  verifyAddDateRangeButtonExists: () => {
    cy.expect(addDateRangeButton.exists());
  },

  verifySaveButtonEnabled: () => {
    cy.expect(saveAndCloseButton.has({ disabled: false }));
  },

  verifyDateRangeValues: (startDate, endDate) => {
    cy.expect([startDateField.has({ value: startDate }), endDateField.has({ value: endDate })]);
  },

  verifyNoCoverageDatesMessage: () => {
    cy.expect(HTML(including('No date ranges set. Saving will remove custom coverage.')).exists());
  },

  checkPackageUpdatedCallout() {
    cy.expect(HTML(including('Package saved.')).exists());
  },

  clickAddAlternateNameButton: () => {
    cy.do(addAlternateNameButton.click());
    cy.expect(alternateNameField().exists());
  },

  addAlternateName(alternateName, { index = 0, clickAddButton = true } = {}) {
    if (clickAddButton) this.clickAddAlternateNameButton();
    cy.do(alternateNameField(index).fillIn(alternateName));
  },
};
