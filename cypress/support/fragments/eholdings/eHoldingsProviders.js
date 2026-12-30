import {
  Button,
  ListItem,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  PaneHeader,
  Section,
  Spinner,
  TextField,
  including,
  MultiSelect,
  MultiSelectOption,
  HTML,
  ValueChipRoot,
  DropdownMenu,
  Checkbox,
  Group,
  Selection,
  Select,
  SelectionList,
  SelectionOption,
  RadioButton,
  Badge,
  KeyValue,
  matching,
  Icon,
  Tooltip,
  Link,
} from '../../../../interactors';
import { recurse } from 'cypress-recurse';
import eHoldingsProviderView from './eHoldingsProviderView';
import { FILTER_STATUSES } from './eholdingsConstants';
import getRandomPostfix from '../../utils/stringTools';
import EHoldingsPackages from './eHoldingsPackages';

// eslint-disable-next-line import/no-cycle
const resultSection = Section({ id: 'search-results' });
const packagesSection = Section({ id: 'providerShowProviderList' });
const packagesActionsButton = packagesSection.find(Button('Actions'));
const packagesAccordion = Button({
  id: 'accordion-toggle-button-providerShowProviderList',
});
const packagesList = MultiColumnList({ id: 'provider-package-list' });
const hiddenIcon = Icon({ eyeClosed: true });
const tagsAccordion = Button({ id: 'accordion-toggle-button-providerShowTags' });
const providerAccordion = Button({
  id: 'accordion-toggle-button-providerShowProviderSettings',
});
const providerInfAccordion = Button({
  id: 'accordion-toggle-button-providerShowProviderInformation',
});
const tagsSection = Section({ id: 'providerShowTags' });
const closeButton = Button({ icon: 'times' });
const packagesSearchField = packagesSection.find(TextField({ name: 'search' }));
const packagesSearchResetIcon = packagesSection.find(Button({ icon: 'times-circle-solid' }));
const selectionStatusSelectInTilesModal = DropdownMenu()
  .find(Group({ title: 'Selection status' }))
  .find(Selection());
// both selects are labelled by a visually hidden <label>, which is the Select interactor's locator
const packagesSearchFieldSelect = packagesSection.find(Select('Select a field to search'));
const packagesSearchModeSelect = packagesSection.find(Select('Select a search mode'));
const searchByTagsOnlyCheckbox = Checkbox('Search by tags only');
const searchByAccessStatusTypesCheckbox = Checkbox('Search by access status types only');
const tagsFilterMultiSelect = MultiSelect({ ariaLabelledby: 'selectTagFilter-label' });
const accessStatusTypesFilterMultiSelect = MultiSelect({
  ariaLabelledby: 'accessTypesFilter-label',
});

// "Records found" value of the Packages accordion remembered by savePackagesRecordsFound
let savedPackagesRecordsFound = null;

export default {
  waitLoading: () => {
    cy.expect(
      resultSection
        .find(ListItem({ className: including('list-item-'), index: 1 }).find(Button()))
        .exists(),
    );
  },

  viewProvider: (rowNumber = 0) => {
    cy.do(
      resultSection
        .find(ListItem({ className: including('list-item-'), index: rowNumber }))
        .find(Button())
        .click(),
    );
    eHoldingsProviderView.waitLoading();
  },

  // opens the provider with exactly this name from the search results
  viewProviderByName: (providerName) => {
    cy.do(
      resultSection
        .find(ListItem({ className: including('list-item-'), h3Value: providerName }))
        .find(Button())
        .click(),
    );
    eHoldingsProviderView.waitLoading();
  },

  clickActionsButtonInPackagesSection() {
    cy.expect(packagesActionsButton.exists());
    // wait for titles section to be loaded
    cy.wait(2000);
    cy.do(packagesActionsButton.click());
    cy.expect(DropdownMenu().exists());
  },

  searchPackageByName(packageName) {
    this.fillPackagesSearchBox(packageName);
    this.pressEnterInPackagesSearchBox();
    this.verifyPackagesSearchQuery(packageName);
  },

  // replaces the text of the search-within box without running the search
  fillPackagesSearchBox(text) {
    cy.expect(packagesActionsButton.exists());
    cy.do(packagesSearchField.fillIn(text));
  },

  // presses "Enter" in the search-within box (the text is left as it is) and waits for the search
  pressEnterInPackagesSearchBox() {
    cy.intercept('GET', '**/eholdings/providers/*/packages?**').as('getPackages');
    cy.get('input[type="search"]').type('{enter}');
    cy.wait('@getPackages').its('response.statusCode').should('eq', 200);
    cy.expect(packagesSection.find(Spinner()).absent());
  },

  // the reset ("x") icon of the search-within box is shown only while the box is not empty
  verifyPackagesSearchBoxResetIcon(isActive = true) {
    if (isActive) cy.expect(packagesSearchResetIcon.exists());
    else cy.expect(packagesSearchResetIcon.absent());
  },

  clickPackagesSearchBoxResetIcon() {
    cy.intercept('GET', '**/eholdings/providers/*/packages?**').as('getPackages');
    cy.do(packagesSearchResetIcon.click());
    cy.wait('@getPackages').its('response.statusCode').should('eq', 200);
    cy.expect(packagesSection.find(Spinner()).absent());
  },

  verifyPackagesSearchBoxFocused() {
    cy.focused().should('have.attr', 'id', 'eholdings-search');
  },

  // remembers the "Records found" value of the Packages accordion (see verifyPackagesRecordsFoundUnchanged)
  savePackagesRecordsFound() {
    cy.do(
      packagesSection.find(KeyValue('Records found')).perform((element) => {
        savedPackagesRecordsFound = element.textContent;
      }),
    );
  },

  verifyPackagesRecordsFoundUnchanged() {
    cy.do(
      packagesSection.find(KeyValue('Records found')).perform((element) => {
        expect(element.textContent, 'Records found').to.equal(savedPackagesRecordsFound);
      }),
    );
  },

  verifyPackagesSearchQuery(query) {
    cy.expect(packagesSearchField.has({ value: query }));
  },

  viewPackage: (rowNumber = 0) => {
    cy.expect(Spinner().absent);
    cy.do(
      resultSection
        .find(ListItem({ className: including('list-item-'), index: rowNumber }))
        .find(Button())
        .click(),
    );
  },

  bySelectionStatusOpen(selectionStatus) {
    cy.do(selectionStatusSelectInTilesModal.choose(selectionStatus));
  },

  verifyOnlySelectedPackagesInResults() {
    cy.expect([
      packagesList
        .find(MultiColumnListCell({ content: including(FILTER_STATUSES.SELECTED) }))
        .exists(),
      packagesList
        .find(MultiColumnListCell({ content: including(FILTER_STATUSES.NOT_SELECTED) }))
        .absent(),
    ]);
  },

  verifyProviderHeaderTitle: (title) => {
    cy.expect(PaneHeader(title).exists());
  },

  verifyPackagesAccordionExpanded(open) {
    cy.expect(packagesAccordion.has({ ariaExpanded: open }));
  },

  verifyPackagesAvailable(rowNumber = 0) {
    cy.expect(packagesList.find(MultiColumnListRow({ index: rowNumber })).exists());
  },

  packageAccordionClick() {
    cy.expect(packagesAccordion.exists());
    cy.do([packagesAccordion.click()]);
    cy.expect(Spinner().absent());
  },

  verifyAllAccordionsExpandAndCollapseClick(name, open) {
    cy.expect(Button(name).exists());
    cy.do(Button(name).click());
    cy.expect([
      packagesAccordion.has({ ariaExpanded: open }),
      tagsAccordion.has({ ariaExpanded: open }),
      providerAccordion.has({ ariaExpanded: open }),
      providerInfAccordion.has({ ariaExpanded: open }),
    ]);
  },

  addTag: (newTag = `tag${getRandomPostfix()}`) => {
    cy.then(() => tagsSection.find(MultiSelect()).selected()).then(() => {
      cy.do(tagsSection.find(MultiSelect()).fillIn(newTag));
      cy.do(MultiSelectOption(`Add tag for: ${newTag}`).click());
    });
    return newTag;
  },

  removeTag(tag) {
    cy.xpath(
      `//div[contains(text(), '${tag}')]/../../button[contains(@class, 'iconButton')]`,
    ).click();
  },

  verifyPackageWithTag(packageName, tagName) {
    cy.expect(
      packagesList
        .find(MultiColumnListRow({ content: including(packageName), isContainer: false }))
        .find(MultiColumnListCell({ content: including(tagName) }))
        .exists(),
    );
  },

  verifyExistingTags: (...expectedTags) => {
    cy.wait(1000);
    cy.then(() => tagsAccordion.ariaExpanded()).then((isExpanded) => {
      if (isExpanded === 'false') {
        cy.do(tagsAccordion.click());
        cy.wait(1000);
      }
    });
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
        cy.wait(500);
      });
      cy.do(providerAccordion.click());
      cy.wait(2000);
    });
  },

  getProvidersViaApi: (searchParams = { count: 100, pageSize: 100 }) => {
    return cy
      .okapiRequest({
        path: 'eholdings/providers',
        searchParams,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => {
        return body.data
          .filter((provider) => provider?.id && provider?.attributes?.name)
          .map((provider) => ({
            id: provider.id,
            name: provider.attributes.name,
          }));
      });
  },

  // Provider token is shared by all packages of the provider. Returns { prompt, helpText, value }
  getProviderTokenViaApi(providerId) {
    return cy
      .okapiRequest({
        path: `eholdings/providers/${providerId}`,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body.data.attributes.providerToken || {});
  },

  setProviderTokenValueViaApi(providerId, tokenValue) {
    return cy
      .okapiRequest({
        path: `eholdings/providers/${providerId}`,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body: { data } }) => {
        const { packagesSelected, proxy, providerToken } = data.attributes;

        return cy.okapiRequest({
          method: 'PUT',
          path: `eholdings/providers/${providerId}`,
          contentTypeHeader: 'application/vnd.api+json',
          body: {
            data: {
              id: data.id,
              type: 'providers',
              attributes: {
                packagesSelected,
                proxy,
                providerToken: { ...providerToken, value: tokenValue },
              },
            },
          },
          isDefaultSearchParamsRequired: false,
        });
      });
  },

  toggleShowColumnsOption(columnName, { isChecked = true } = {}) {
    this.clickActionsButtonInPackagesSection();
    const targetCheckbox = DropdownMenu().find(Checkbox(columnName));
    cy.do(isChecked ? targetCheckbox.checkIfNotSelected() : targetCheckbox.uncheckIfSelected());
    cy.do(packagesActionsButton.click());
    cy.expect(DropdownMenu().absent());
  },

  // Field select, search mode select and search-within input, in this order (left to right)
  verifyPackagesSearchControls({ searchField, searchMode }) {
    cy.expect([
      packagesSearchFieldSelect.has({ checkedOptionText: searchField }),
      packagesSearchModeSelect.has({ checkedOptionText: searchMode }),
      packagesSearchField.exists(),
    ]);
    cy.get('#providerShowProviderList')
      .find(
        '[data-testid="field-to-search-select"], [data-testid="search-mode-select"], input#eholdings-search',
      )
      .then(($controls) => {
        const controlIds = [...$controls].map((el) => el.getAttribute('data-testid') || el.id);
        expect(controlIds).to.deep.equal([
          'field-to-search-select',
          'search-mode-select',
          'eholdings-search',
        ]);
      });
  },

  verifyPackagesSearchModeOptions(options, selectedOption) {
    cy.expect([
      packagesSearchModeSelect.has({ optionsText: options }),
      packagesSearchModeSelect.has({ checkedOptionText: selectedOption }),
    ]);
  },

  // The Actions dropdown must be open. Both multi-selects stay read-only until their checkbox is checked
  verifyStandaloneFiltersShownDisabled() {
    cy.expect([
      DropdownMenu().find(searchByTagsOnlyCheckbox).has({ checked: false }),
      DropdownMenu().find(tagsFilterMultiSelect).has({ disabled: true }),
      DropdownMenu().find(searchByAccessStatusTypesCheckbox).has({ checked: false }),
      DropdownMenu().find(accessStatusTypesFilterMultiSelect).has({ disabled: true }),
    ]);
  },

  // The Actions dropdown must be open. Labels of the filter groups, in the order they are shown
  verifyPackagesFiltersOrder(filterLabels) {
    cy.get('[data-testid="packages-search-filters"] label[id^="filter-packages-"]').then(
      ($labels) => {
        expect([...$labels].map((el) => el.textContent.trim())).to.deep.equal(filterLabels);
      },
    );
  },

  // The Actions dropdown must be open
  verifyRadioButtonOptions(options, selectedOption) {
    options.forEach((option) => {
      cy.expect(
        DropdownMenu()
          .find(RadioButton(option))
          .has({ checked: option === selectedOption }),
      );
    });
  },

  // The Actions dropdown must be open. groupedOptions: { [groupLabel]: [optionText, ...] }
  verifySelectionStatusFilter(groupedOptions, selectedOption) {
    const selectionStatusSelection = DropdownMenu().find(Selection());

    cy.expect(selectionStatusSelection.has({ singleValue: selectedOption }));
    cy.do(selectionStatusSelection.open());
    cy.expect(SelectionList().has({ placeholder: 'Filter options list' }));
    Object.entries(groupedOptions).forEach(([group, options]) => {
      cy.expect(
        SelectionList()
          .find(ListItem({ className: including('groupLabel'), text: group }))
          .exists(),
      );
      options.forEach((option) => {
        cy.expect(SelectionList().find(SelectionOption(option)).exists());
      });
    });
    cy.do(selectionStatusSelection.toggle());
    cy.expect(selectionStatusSelection.has({ singleValue: selectedOption }));
  },

  // The Actions dropdown must be open
  verifyContentTypeFilterSelected(option) {
    cy.expect(DropdownMenu().find(Select()).has({ checkedOptionText: option }));
  },

  // The Actions dropdown must be open
  verifyShowColumnsOptions({ checked = [], unchecked = [] }) {
    cy.expect(
      DropdownMenu()
        .find(HTML(including('Show columns')))
        .exists(),
    );
    checked.forEach((column) => {
      cy.expect(DropdownMenu().find(Checkbox(column)).has({ checked: true }));
    });
    unchecked.forEach((column) => {
      cy.expect(DropdownMenu().find(Checkbox(column)).has({ checked: false }));
    });
  },

  // filters: { selected: true|false, contentType: 'E-Book' } - the same values the accordion filters send
  getProviderPackagesTotalViaApi(providerId, { selected, contentType } = {}) {
    const searchParams = { count: 1 };
    if (selected !== undefined) searchParams['filter[selected]'] = String(selected);
    if (contentType) {
      searchParams['filter[type]'] = contentType.toLowerCase().replace(/[^a-z0-9]/g, '');
    }

    return cy
      .okapiRequest({
        path: `eholdings/providers/${providerId}/packages`,
        searchParams,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body.meta.totalResults);
  },

  // "Records found" of the Packages accordion; the API returns 10001 when there are over 10,000 packages
  // polls the provider packages search until the package is found by the query: the KB search index
  // is updated later than the package itself (e.g. after custom alternative names are saved)
  waitForProviderPackageSearchableViaApi(providerId, query, packageId) {
    return recurse(
      () =>
        cy.okapiRequest({
          path: `eholdings/providers/${providerId}/packages`,
          searchParams: { q: query, count: 100 },
          isDefaultSearchParamsRequired: false,
        }),
      ({ body }) => body.data.some((pkg) => pkg.id === packageId),
      {
        timeout: 3 * 60_000,
        delay: 5_000,
        log: true,
        error: `Package ${packageId} is not found by "${query}" in provider ${providerId} after 3 minutes`,
      },
    );
  },

  verifyPackagesRecordsFound(totalResults) {
    const recordsFound = packagesSection.find(KeyValue('Records found'));

    if (totalResults === 10001) {
      cy.expect(recordsFound.has({ value: matching(/^Over\s10,000$/) }));
    } else {
      cy.expect(recordsFound.has({ value: totalResults.toLocaleString('en-US') }));
    }
    cy.expect(packagesSection.find(Spinner()).absent());
  },

  // The Actions dropdown must be open
  selectSelectionStatusInPackages(option) {
    cy.do(DropdownMenu().find(Selection()).choose(option));
    cy.expect(DropdownMenu().find(Selection()).has({ singleValue: option }));
  },

  // The Actions dropdown must be open
  selectContentTypeInPackages(contentType) {
    // choose() only dispatches change events; focus the select first, as a user click would
    cy.do(DropdownMenu().find(Select()).focus());
    cy.do(DropdownMenu().find(Select()).choose(contentType));
    // Check the value only after the list reloads: a re-render can reset what the select shows
    cy.expect(packagesSection.find(Spinner()).absent());
    this.verifyContentTypeFilterSelected(contentType);
  },

  // The Actions dropdown must be open. filterLabel: "Selection status", "Content type", ...
  // The clear icon has no usable accessible name, so it is found next to the filter label
  clearPackagesFilter(filterLabel) {
    cy.contains(
      '[data-testid="packages-search-filters"] label[id^="filter-packages-"]',
      filterLabel,
    )
      .parent()
      .find('button')
      .click();
  },

  // The Actions dropdown must be open. Focus stays on the control of the filter with this label
  verifyPackagesFilterFocused(filterLabel) {
    cy.contains(
      '[data-testid="packages-search-filters"] label[id^="filter-packages-"]',
      filterLabel,
    )
      .invoke('attr', 'id')
      .then((labelId) => {
        cy.focused().closest(`[aria-labelledby="${labelId}"]`).should('exist');
      });
  },

  // Applied-filter badge next to the "Actions" button of the Packages accordion; pass null when absent
  verifyPackagesFilterBadge(count) {
    if (count === null) cy.expect(packagesSection.find(Badge()).absent());
    else cy.expect(packagesSection.find(Badge()).has({ value: String(count) }));
  },

  // Hover the applied-filter badge: tooltip "1 applied filter" / "<N> applied filters".
  // Stripes Tooltip shows on "mouseover" caught (capture phase) by the wrapper of the badge
  verifyPackagesFilterBadgeTooltip(count) {
    const badge = packagesSection.find(Badge());

    cy.do(badge.perform((el) => el.dispatchEvent(new Event('mouseover'))));
    cy.expect(Tooltip({ text: `${count} applied ${count === 1 ? 'filter' : 'filters'}` }).exists());
    cy.do(badge.perform((el) => el.dispatchEvent(new Event('mouseout'))));
  },

  // Every package row shown in the list contains the search term (case-insensitive)
  verifyAllPackagesContainSearchTerm(term) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    cy.expect([
      packagesList.find(MultiColumnListRow({ index: 0 })).exists(),
      packagesList
        .find(
          MultiColumnListRow({
            content: matching(new RegExp(`^(?![\\s\\S]*${escaped})`, 'i')),
            isContainer: false,
          }),
        )
        .absent(),
    ]);
  },

  closeActionsMenuInPackagesSection() {
    cy.do(packagesActionsButton.click());
    cy.expect(DropdownMenu().absent());
  },

  // Every package shown in the list has this status: "Selected" or "Not selected"
  verifyAllPackagesHaveStatus(status) {
    const otherStatus = status === 'Selected' ? including('Not selected') : matching(/^Selected/);

    cy.expect([
      packagesList.find(MultiColumnListRow({ index: 0 })).exists(),
      packagesList.find(MultiColumnListCell({ column: 'Status', content: otherStatus })).absent(),
    ]);
  },

  // Every package shown in the list has this content type.
  // requireRows: false also accepts an empty list (when the filters may legitimately match nothing)
  verifyAllPackagesHaveContentType(contentType, { requireRows = true } = {}) {
    const escaped = contentType.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (requireRows) cy.expect(packagesList.find(MultiColumnListRow({ index: 0 })).exists());
    cy.expect([
      packagesSection.find(Spinner()).absent(),
      packagesList
        .find(
          MultiColumnListCell({
            column: 'Content type',
            content: matching(new RegExp(`^(?!${escaped}$)`)),
          }),
        )
        .absent(),
    ]);
  },

  selectPackagesSearchField(searchField) {
    cy.do(packagesSearchFieldSelect.choose(searchField));
    cy.expect(packagesSearchFieldSelect.has({ checkedOptionText: searchField }));
  },

  selectPackagesSearchMode(searchMode) {
    cy.do(packagesSearchModeSelect.choose(searchMode));
    cy.expect(packagesSearchModeSelect.has({ checkedOptionText: searchMode }));
  },

  verifyPackagesNoResultsMessage() {
    cy.expect(packagesSection.find(HTML(including('No results found'))).exists());
  },

  verifyPackagesListEmpty() {
    cy.expect([
      packagesSection.find(Spinner()).absent(),
      packagesSection.find(MultiColumnListRow({ index: 0 })).absent(),
    ]);
  },

  verifyPackageShownInList(packageName, isShown = true) {
    // searched in the section, not in the list: an empty result does not render the list at all
    const targetRow = packagesSection.find(
      MultiColumnListRow({ content: including(packageName), isContainer: false }),
    );

    cy.expect(isShown ? targetRow.exists() : targetRow.absent());
  },

  // The list has no row click handler: the package opens only via the name link (/eholdings/packages/<id>)
  openPackageFromList(packageName) {
    cy.do(
      packagesList
        .find(MultiColumnListRow({ content: including(packageName), isContainer: false }))
        .find(Link({ href: including('/eholdings/packages/'), text: packageName }))
        .click(),
    );
  },

  // "Status" cell of the package row: status text, and the hidden (eye) indicator with no "Hidden" label
  verifyPackageStatusInList(packageName, { status = 'Selected', isHidden = false } = {}) {
    const statusCell = packagesList
      .find(MultiColumnListRow({ content: including(packageName), isContainer: false }))
      .find(MultiColumnListCell({ column: 'Status' }));

    cy.expect([
      statusCell.has({ content: matching(new RegExp(`^${status}(?![\\s\\S]*Hidden)`)) }),
      isHidden ? statusCell.find(hiddenIcon).exists() : statusCell.find(hiddenIcon).absent(),
    ]);
  },

  verifyHiddenIndicatorTooltipInPackagesList({
    packageName,
    pf = true,
    ftf = true,
    marc = true,
  } = {}) {
    const icon = packagesList
      .find(MultiColumnListRow({ content: including(packageName), isContainer: false }))
      .find(MultiColumnListCell({ column: 'Status' }))
      .find(hiddenIcon);

    cy.do(icon.hoverMouse());
    cy.expect(
      Tooltip({
        text: EHoldingsPackages.getHiddenIndicatorTooltipText({ pf, ftf, marc }),
      }).exists(),
    );
    cy.do(icon.unhoverMouse());
  },
};
