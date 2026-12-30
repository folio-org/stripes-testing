import { recurse } from 'cypress-recurse';
import {
  Button,
  Checkbox,
  FieldSet,
  HTML,
  KeyValue,
  Modal,
  RadioButton,
  MultiSelect,
  MultiSelectOption,
  Section,
  Select,
  Spinner,
  TextField,
  ValueChipRoot,
  including,
  TextArea,
  PaneHeader,
  MultiColumnList,
  MultiColumnListCell,
  or,
} from '../../../../interactors';
import { FILTER_STATUSES } from './eholdingsConstants';
import { getLongDelay } from '../../utils/cypressTools';
import getRandomPostfix, { randomTwoDigitNumber } from '../../utils/stringTools';

const tagsSection = Section({ id: 'packageShowTags' });
const closeButton = Button({ icon: 'times' });
const actionsButton = Button('Actions');
const editButton = Button('Edit');
const removeFromHoldingsButton = Button('Remove from holdings');
const confirmButton = Button('Yes, remove');
const packageHoldingStatusSection = Section({ id: 'packageShowHoldingStatus' });
const titlesSection = Section({ id: 'packageShowTitles' });
const confirmationModal = Modal({ id: 'eholdings-confirmation-modal' });
const availableProxies = ['Inherited - None', 'FOLIO-Bugfest', 'EZProxy'];
const proxySelect = Select({ id: 'eholdings-proxy-id' });
const customLabelButton = Button('Custom labels');
const displayLabel = (number) => TextField({ name: `customLabel${number}.displayLabel` });
const fullTextFinderCheckbox = (number) =>
  Checkbox({ name: `customLabel${number}.displayOnFullTextFinder` });
const saveButton = Button('Save');
const calloutEditLabelSettings = HTML(including('Custom labels have been updated'));
const getElementIdByName = (packageName) => packageName.replaceAll(' ', '-').toLowerCase();
const waitTitlesLoading = () =>
  cy.url().then((url) => {
    const packageId = url.split('?')[0].split('/').at(-1);
    cy.intercept(`eholdings/packages/${packageId}/resources?**`).as('getTitles');
    cy.wait('@getTitles', getLongDelay());
  });
const providerTokenField = TextArea({ name: 'providerTokenValue' });
const providerTokenValue = KeyValue('Provider token');
const newNoteButton = Button({ id: 'note-create-button' });
const assignUnassignNoteButton = Button({ id: 'note-assign-button' });
const notesList = MultiColumnList({ id: 'notes-list' });
const titlesSearchOptionSelect = titlesSection.find(
  Select({ dataTestID: 'field-to-search-select' }),
);
const titlesSearchField = titlesSection.find(TextField({ type: 'search' }));
const cancelButton = Button('Cancel');
const saveAndCloseButton = Button('Save & close');
const unsavedChangesModal = Modal({ id: 'navigation-modal' });
const unsavedChangesText = Modal().find(
  HTML('Your changes have not been saved. Are you sure you want to leave this page?'),
);
const keepEditingButton = Modal().find(Button('Keep editing'));
const continueWithoutSavingButton = Modal().find(Button('Continue without saving'));
// pane close button only: its aria-label is "Close <pane title>", tag chip remove buttons also use the 'times' icon
const closeIconButton = Button({ icon: 'times', ariaLabel: including('Close ') });
const accessStatusTypeDropdown = Select({ id: 'eholdings-access-type-id' });
const nameFieldInEditForm = TextArea({ name: 'customDisplayName' });
const titlesList = MultiColumnList({ id: 'package-title-list' });
const packageSettingsEditSection = Section({ id: 'packageSettings' });
const customDescriptionEditor = '#customDescription [contenteditable="true"]';
const deleteAlternateNameButtonSelector = '[data-test-repeatable-field-remove-item-button]';
const alternateNameField = (index = 0) => TextArea({ name: `customAltNames[${index}].altName` });
const noAccessStatusTypeOption = 'Select an access status type';
// custom package edit form
const packageInformationEditSection = Section({ id: 'packageInfo' });
const packageAccessFieldSet = packageInformationEditSection.find(
  FieldSet(including('Package access')),
);
const packageUrlField = TextArea({ name: 'url' });
const customPackageNameField = TextField({ name: 'name' });
const customPackageContentTypeSelect = Select({ name: 'contentType' });

export default {
  waitLoading: (specialPackage) => {
    cy.expect(Section({ id: getElementIdByName(specialPackage) }).exists());
    cy.expect(tagsSection.find(MultiSelect()).exists());
  },
  verifySectionsToggle: (sectionIds = []) => {
    sectionIds.forEach((id) => {
      const section = Section({ id });
      cy.do(section.toggle());
      cy.expect(section.is({ expanded: false }));
      cy.do(section.toggle());
      cy.expect(section.is({ expanded: true }));
    });
  },

  filterTitles: (selectionStatus = FILTER_STATUSES.NOT_SELECTED) => {
    cy.do([titlesSection.find(actionsButton).click(), RadioButton(selectionStatus).click()]);
    waitTitlesLoading().then(() => {
      cy.expect(Spinner().absent());
    });
  },

  checkTitleRowsShown() {
    cy.expect(titlesList.find(MultiColumnListCell()).exists());
    cy.expect(titlesList.has({ loading: false }));
    cy.expect(titlesList.find(Spinner()).absent());
  },

  // Selection is applied in the external KB with a delay: poll the opened package until the KB reports
  // it (and all its titles) selected / not selected. Get a token that can read eHoldings before calling.
  waitForSelectionStatusViaApi(isSelected = true) {
    cy.url().then((url) => {
      const packageId = url.split('?')[0].split('/').at(-1);
      recurse(
        () =>
          cy.okapiRequest({
            path: `eholdings/packages/${packageId}`,
            isDefaultSearchParamsRequired: false,
          }),
        ({ body: { data } }) =>
          data.attributes.isSelected === isSelected &&
          data.attributes.selectedCount === (isSelected ? data.attributes.titleCount : 0),
        {
          timeout: 3 * 60_000,
          delay: 5_000,
          log: true,
          error: `Package ${packageId} is not ${isSelected ? 'selected' : 'unselected'} in the KB after 3 minutes`,
        },
      );
    });
  },

  verifyHoldingStatus(expectedStatus = FILTER_STATUSES.SELECTED) {
    this.checkTitleRowsShown();
    cy.url().then((url) => {
      const packageId = url.split('?')[0].split('/').at(-1);
      cy.intercept(`eholdings/packages/${packageId}/resources?**`).as('getTitlesUpd');
      cy.reload();
      cy.wait('@getTitlesUpd', getLongDelay()).then(() => {
        this.checkTitleRowsShown();
        cy.expect(titlesSection.exists());
        cy.expect(Spinner().absent());
        cy.expect(titlesSection.find(HTML(including(expectedStatus))).exists());
      });
    });
  },

  updateCustomLabelInSettings(labelName, labelNumber) {
    cy.do([
      customLabelButton.click(),
      displayLabel(labelNumber).fillIn(labelName),
      saveButton.click(),
    ]);
    cy.expect([
      calloutEditLabelSettings.exists(),
      displayLabel(labelNumber).has({ value: labelName }),
      saveButton.has({ disabled: true }),
    ]);
    // wait for setting to apply
    cy.expect(calloutEditLabelSettings.exists());
    let timeCounter = 0;
    function checkCustomLabel(name) {
      cy.okapiRequest({
        path: 'eholdings/custom-labels',
        isDefaultSearchParamsRequired: false,
      }).then(({ body }) => {
        if (
          body.data.filter((label) => label.attributes.displayLabel === name).length === 1 ||
          timeCounter >= '15000'
        ) {
          cy.log(`Custom label value "${name}" saved`);
        } else {
          // wait 1 second before retrying request
          cy.wait(1000);
          checkCustomLabel(name);
          timeCounter++;
        }
      });
    }
    checkCustomLabel(labelName);
  },

  setFullTextFinderForLabel(labelIndex) {
    cy.do([fullTextFinderCheckbox(labelIndex).click(), saveButton.click()]);
    // wait for setting to apply
    cy.wait(1500);
    cy.expect(calloutEditLabelSettings.exists());
  },

  checkEmptyTitlesList: () => {
    cy.expect(titlesSection.find(KeyValue('Records found', { value: '0' })));
  },

  removeFromHoldings: () => {
    cy.do(PaneHeader().find(actionsButton).click());
    cy.expect(removeFromHoldingsButton.exists());
    cy.do(removeFromHoldingsButton.click());
    cy.expect(confirmationModal.exists());
    cy.do(confirmationModal.find(confirmButton).click());
    cy.expect(confirmationModal.absent());
  },

  addTag: (newTag = `tag${getRandomPostfix()}`) => {
    cy.then(() => tagsSection.find(MultiSelect()).selected()).then(() => {
      cy.do(tagsSection.find(MultiSelect()).fillIn(newTag));
      cy.wait(500);
      cy.do(MultiSelectOption(`Add tag for: ${newTag}`).click());
      cy.wait(500);
      cy.do(tagsSection.find(MultiSelect()).close());
    });
    return newTag;
  },

  closePackage: () => {
    cy.do(PaneHeader().find(closeButton).click());
  },

  verifyExistingTags: (...expectedTags) => {
    expectedTags.forEach((tag) => {
      cy.expect(tagsSection.find(HTML(including(tag))).exists());
    });
  },

  removeExistingTags: () => {
    cy.then(() => tagsSection.find(MultiSelect()).selected()).then((selectedTags) => {
      selectedTags.forEach((selectedTag) => {
        const specialTagElement = tagsSection.find(ValueChipRoot(selectedTag));
        cy.do(specialTagElement.find(closeButton).click());
        cy.expect(specialTagElement.absent());
      });
    });
  },

  verifyDeletedTags: (...expectedTags) => {
    expectedTags.forEach((tag) => {
      cy.expect(tagsSection.find(HTML(including(tag))).absent());
    });
  },

  addToHoldings: () => {
    cy.do(packageHoldingStatusSection.find(Button('Add package to holdings')).click());
    cy.expect(confirmationModal.exists());
    cy.do(confirmationModal.find(Button('Add package (all titles) to holdings')).click());
    cy.expect(confirmationModal.absent());
  },

  editProxyActions: () => {
    cy.expect(Spinner().absent());
    cy.do(PaneHeader().find(actionsButton).click());
    cy.expect(editButton.exists());
    cy.do(editButton.click());
    cy.expect(nameFieldInEditForm.exists());
    cy.expect(Spinner().absent());
  },
  getProxyValue: () => cy.then(() => KeyValue('Proxy').value()),
  proxy() {
    this.getProxyValue().then((val) => {
      // eslint-disable-next-line no-unused-expressions
      expect(val).to.be.exist;
    });
  },
  changeProxy: () => {
    cy.get('select#eholdings-proxy-id option:selected')
      .invoke('text')
      .then((text) => {
        const options = availableProxies.filter((option) => option !== text);
        cy.do(proxySelect.choose(options[randomTwoDigitNumber()]));
      });
  },
  fillToken(token) {
    cy.expect(HTML('Provider token').exists());
    cy.wait(1000);
    cy.get('body').then(($body) => {
      if (!$body.find('textarea[name="providerTokenValue"]').length) {
        cy.do(Button('Add a provider level token').click());
      }
    });
    cy.do(providerTokenField.fillIn(token));
  },
  verifyToken(token) {
    cy.expect(providerTokenValue.has({ value: including(token) }));
  },
  saveAndClose: () => {
    cy.do(Button('Save & close').click());
  },
  addNote() {
    cy.do(newNoteButton.click());
  },
  clickAssignNoteButton() {
    cy.do(assignUnassignNoteButton.click());
  },
  verifySpecialNotesRow({ title, details, type }) {
    cy.expect([
      notesList.exists(),
      notesList
        .find(MultiColumnListCell({ column: 'Title and details', content: including(title) }))
        .exists(),
      notesList
        .find(MultiColumnListCell({ column: 'Title and details', content: including(details) }))
        .exists(),
      notesList.find(MultiColumnListCell({ column: 'Type', content: including(type) })).exists(),
    ]);
  },
  selectTitleSearchOption(searchOption) {
    cy.do(titlesSearchOptionSelect.choose(searchOption));
    this.verifySelectedTitleSearchOption(searchOption);
  },
  verifySelectedTitleSearchOption(searchOption) {
    cy.expect(titlesSearchOptionSelect.has({ checkedOptionText: searchOption }));
  },
  searchTitles(searchValue, searchOption) {
    if (searchOption) this.selectTitleSearchOption(searchOption);
    cy.do(titlesSearchField.fillIn(searchValue));
    cy.intercept('GET', '**/eholdings/packages/*/resources?**').as('getTitles');
    cy.get('input[type="search"]').type('{enter}');
    cy.wait('@getTitles').its('response.statusCode').should('eq', 200);
    this.verifyTitlesSearchQuery(searchValue);
    cy.expect(titlesSection.find(Spinner()).absent());
    cy.wait(2000);
  },
  verifyTitleFound(title) {
    cy.expect(titlesSection.find(MultiColumnListCell(title)).exists());
  },

  verifyTitlesSearchQuery(query) {
    cy.expect(titlesSearchField.has({ value: query }));
  },
  toggleTitlesAccordion(isOpen = true) {
    cy.do(titlesSection.toggle());
    cy.expect(titlesSection.is({ expanded: isOpen }));
  },
  verifyNotSelectedPackage: () => {
    cy.expect(packageHoldingStatusSection.find(Button('Add package to holdings')).exists());
  },

  verifySelectedPackage: () => {
    cy.expect(packageHoldingStatusSection.find(Button('Add package to holdings')).absent());
  },

  verifyTitlesAccordion: () => {
    cy.expect(titlesSection.exists());
  },

  verifyTitlesLoadingIndicator: () => {
    cy.expect(titlesSection.find(Spinner()).exists());
  },

  /**
   * Waits until the title with the given name in the specified package
   * is hidden (any visibility category hidden) or not, as the isHidden parameter says.
   *
   * @param {Object} params
   * @param {string} params.packageId - The package ID (e.g., '123355-1000196955')
   * @param {string} params.titleName - The title name to look for
   * @param {boolean} params.isHidden - The expected hidden state
   */
  waitForTitlesState({ packageId, titleName, isHidden } = {}) {
    const path = `eholdings/packages/${packageId}/resources`;
    const searchParams = {
      searchfield: 'title',
      count: 100,
      page: 1,
    };

    return recurse(
      () =>
        cy.okapiRequest({
          path,
          searchParams,
          isDefaultSearchParamsRequired: false,
          failOnStatusCode: false,
        }),
      (response) => {
        if (response.status !== 200) return false;
        const found = response.body.data.find((item) => {
          return (
            item.attributes &&
            item.attributes.name === titleName &&
            // visibilityData.isHidden was replaced by per-category visibility (MODKBEKBJ-872)
            (item.attributes.visibility || []).some((category) => category.hidden) === isHidden
          );
        });
        return Boolean(found);
      },
      {
        delay: 2000,
        timeout: 60_000,
      },
    );
  },

  verifyButtonsDisabled: () => {
    cy.expect(cancelButton.has({ disabled: true }));
    cy.expect(saveAndCloseButton.has({ disabled: true }));
  },

  verifyButtonsEnabled: () => {
    cy.expect(cancelButton.has({ disabled: false }));
    cy.expect(saveAndCloseButton.has({ disabled: false }));
  },

  cancelChanges: () => {
    cy.expect(cancelButton.exists());
    cy.do(cancelButton.click());
  },

  verifyUnsavedChangesModalExists: () => {
    cy.expect(unsavedChangesModal.exists());
    cy.expect(unsavedChangesText.exists());
  },

  verifyUnsavedChangesModalNotExists: () => {
    cy.expect(unsavedChangesModal.absent());
  },

  clickKeepEditing: () => {
    cy.expect(keepEditingButton.exists());
    cy.do(keepEditingButton.click());
  },

  clickContinueWithoutSaving: () => {
    cy.expect(continueWithoutSavingButton.exists());
    cy.do(continueWithoutSavingButton.click());
  },

  closeEditingWindow: () => {
    cy.expect(closeIconButton.exists());
    cy.do(closeIconButton.click());
  },

  openTitle: (titleName) => {
    cy.expect(titlesSection.exists());
    cy.do(titlesSection.find(Button(titleName)).click());
  },

  selectAccessStatusType: (accessStatusTypeName) => {
    cy.do(accessStatusTypeDropdown.choose(accessStatusTypeName));
    cy.expect(accessStatusTypeDropdown.has({ checkedOptionText: accessStatusTypeName }));
  },

  // "Select an access status type" is the "no value" option of the dropdown
  clearAccessStatusType() {
    this.selectAccessStatusType(noAccessStatusTypeOption);
  },

  // Managed package edit form: "Automatically select new titles" is a Yes / No radio group
  setAutomaticallySelectNewTitles(isEnabled) {
    const radioButton = packageSettingsEditSection.find(RadioButton(isEnabled ? 'Yes' : 'No'));
    cy.do(radioButton.click());
    cy.expect(radioButton.has({ checked: true }));
  },

  // The proxy option is shown as "Inherited - <name>" when it is the provider's inherited proxy
  selectProxy(proxyName) {
    cy.do(proxySelect.choose(or(proxyName, `Inherited - ${proxyName}`)));
    cy.expect(proxySelect.has({ checkedOptionText: or(proxyName, `Inherited - ${proxyName}`) }));
  },

  fillPackageDisplayName(displayName) {
    cy.do(nameFieldInEditForm.fillIn(displayName));
    cy.expect(nameFieldInEditForm.has({ value: displayName }));
  },

  fillAlternateName(index, alternateName) {
    cy.do(alternateNameField(index).fillIn(alternateName));
    cy.expect(alternateNameField(index).has({ value: alternateName }));
  },

  // Removes all rows of "Custom alternate names" (Delete this item), one by one
  deleteAllAlternateNames() {
    const deleteFirstRow = () => {
      cy.get('body').then(($body) => {
        const $deleteButtons = $body.find(deleteAlternateNameButtonSelector);
        if ($deleteButtons.length) {
          cy.wrap($deleteButtons[0]).click();
          deleteFirstRow();
        }
      });
    };

    deleteFirstRow();
    cy.expect(alternateNameField(0).absent());
  },

  // "Custom description" is a rich-text editor (tiptap): it has to be edited via its contenteditable
  // element, setting innerHTML (like RichEditor interactors do) does not update the form value
  fillCustomDescription(description) {
    cy.get(customDescriptionEditor).click().type('{selectall}{backspace}', { delay: 0 });
    cy.get(customDescriptionEditor).type(description, { delay: 0 });
    cy.get(customDescriptionEditor).should('have.text', description);
  },

  // Real mouse and key events (cypress-real-events): cy.type does not reach the editor's keymap, so it
  // doesn't clear formatted content (lists, headings, links)
  clearCustomDescription() {
    cy.get(customDescriptionEditor).realClick();
    cy.realPress(['Control', 'a']);
    cy.realPress('Backspace');
    cy.get(customDescriptionEditor).should('have.text', '');
  },

  // Returns the token value that was in the field before the change. If the provider has no token yet,
  // the field is shown only after clicking "Add a provider level token"
  appendToProviderToken(suffix) {
    cy.expect(HTML('Provider token').exists());
    cy.get(
      'textarea[name="providerTokenValue"], [data-test-eholdings-token-add-button="provider"]',
    ).then(($element) => {
      if (!$element.is('textarea')) cy.do(Button('Add a provider level token').click());
    });
    cy.expect(providerTokenField.exists());
    return cy
      .then(() => providerTokenField.value())
      .then((currentValue) => {
        cy.do(providerTokenField.fillIn(`${currentValue}${suffix}`));
        cy.expect(providerTokenField.has({ value: `${currentValue}${suffix}` }));
        return cy.wrap(currentValue);
      });
  },

  clearProviderToken() {
    cy.expect(providerTokenField.exists());
    cy.do(providerTokenField.fillIn(''));
    cy.expect(providerTokenField.has({ value: '' }));
  },

  verifyEditFormTextValues({
    displayName,
    alternateNames = [],
    description,
    providerToken,
    url,
  } = {}) {
    if (url !== undefined) cy.expect(packageUrlField.has({ value: url }));
    if (displayName !== undefined) cy.expect(nameFieldInEditForm.has({ value: displayName }));
    alternateNames.forEach((alternateName, index) => {
      cy.expect(alternateNameField(index).has({ value: alternateName }));
    });
    if (!alternateNames.length) cy.expect(alternateNameField(0).absent());
    if (description !== undefined) {
      cy.get(customDescriptionEditor).should('have.text', description);
    }
    if (providerToken !== undefined) cy.expect(providerTokenField.has({ value: providerToken }));
  },

  verifyEditFormSelectValues({ proxyName, accessStatusType, isAutoSelectEnabled } = {}) {
    if (proxyName) {
      cy.expect(proxySelect.has({ checkedOptionText: or(proxyName, `Inherited - ${proxyName}`) }));
    }
    if (accessStatusType !== undefined) {
      cy.expect(
        accessStatusTypeDropdown.has({
          checkedOptionText: accessStatusType || noAccessStatusTypeOption,
        }),
      );
    }
    if (isAutoSelectEnabled !== undefined) {
      cy.expect(
        packageSettingsEditSection
          .find(RadioButton(isAutoSelectEnabled ? 'Yes' : 'No'))
          .has({ checked: true }),
      );
    }
  },

  // Custom package edit form, "Package information": Name, Content type and Package access
  verifyCustomPackageInformationEditForm({ name, contentType, packageAccess } = {}) {
    if (name !== undefined) cy.expect(customPackageNameField.has({ value: name }));
    if (contentType !== undefined) {
      cy.expect(customPackageContentTypeSelect.has({ checkedOptionText: contentType }));
    }
    if (packageAccess !== undefined) this.verifyPackageAccess(packageAccess);
  },

  // "Package access" radio buttons of the edit form: only the given option is selected
  verifyPackageAccess(packageAccess) {
    ['Public', 'Controlled'].forEach((option) => {
      cy.expect(
        packageAccessFieldSet.find(RadioButton(option)).has({ checked: option === packageAccess }),
      );
    });
  },

  selectPackageAccess(packageAccess) {
    cy.do(packageAccessFieldSet.find(RadioButton(packageAccess)).click());
    this.verifyPackageAccess(packageAccess);
  },

  // "Package URL" is an editable text field for custom packages
  fillPackageUrl(url) {
    cy.do(packageUrlField.fillIn(url));
    cy.expect(packageUrlField.has({ value: url }));
  },

  clearPackageUrl() {
    this.fillPackageUrl('');
  },

  verifyPackageSaveCallout() {
    cy.expect(
      HTML(
        including(
          'Package saved. Note: A proxy or token update may take a few minutes and may require refreshing page.',
        ),
      ).exists(),
    );
  },
};
