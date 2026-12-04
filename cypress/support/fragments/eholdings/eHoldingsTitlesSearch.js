import {
  Accordion,
  Button,
  PaneContent,
  PaneHeader,
  RadioButton,
  Select,
  Selection,
  TextField,
  Heading,
  Section,
  KeyValue,
  including,
  matching,
} from '../../../../interactors';
import EHoldingsTitles from './eHoldingsTitles';

const publicationTypeAccordion = Accordion({ id: 'filter-titles-type' });
const publicationTypeSelect = publicationTypeAccordion.find(Select());
const publicationTypeClearButton = publicationTypeAccordion.find(Button({ icon: 'times-circle-solid' }));
const selectionStatusAccordion = Accordion({ id: 'filter-titles-selected' });
const searchResults = PaneContent({ id: 'search-results-content' });
const titleInfoPane = Section({ id: 'titleShowTitleInformation' });
const packagesAccordion = Accordion({ id: 'packagesFilter' });

const publicationTypeOptions = [
  'All',
  'Audiobook',
  'Book',
  'Book Series',
  'Database',
  'Journal',
  'Newsletter',
  'Newspaper',
  'Proceedings',
  'Report',
  'Streaming Audio',
  'Streaming Video',
  'Thesis & Dissertation',
  'Website',
  'Unspecified',
];
const titleFilterLabelsInOrder = [
  'Sort options',
  'Selection status',
  'Publication type',
  'Package access',
];
const mainSearchOptions = {
  bySubject: 'Subject',
  byTitle: 'Title',
  byISSNISBN: 'ISSN/ISBN',
  byPublisher: 'Publisher',
};

const mainSearchBy = (searchParameter, searchValue) => {
  cy.do(Select('Select a field to search').choose(searchParameter));
  cy.expect(Select({ value: searchParameter.toLowerCase() }).exists());
  cy.do(TextField('Enter your search').fillIn(searchValue));
  cy.do(Button('Search').click());
  EHoldingsTitles.waitLoading();
};

export default {
  waitLoading: () => {
    cy.expect(searchResults.exists());
  },

  bySubject: (subjectValue) => {
    mainSearchBy(mainSearchOptions.bySubject, subjectValue);
  },
  byTitle: (titleValue) => {
    mainSearchBy(mainSearchOptions.byTitle, titleValue);
  },
  byPublicationType: (type) => {
    cy.do(publicationTypeAccordion.expand());
    cy.do(publicationTypeSelect.choose(type));
    EHoldingsTitles.waitLoading();
  },
  bySelectionStatus: (selectionStatus) => {
    cy.do(selectionStatusAccordion.clickHeader());
    cy.do(selectionStatusAccordion.find(RadioButton(selectionStatus)).click());
    EHoldingsTitles.waitLoading();
  },
  openTitle(itemTitle) {
    cy.do(searchResults.find(Heading(itemTitle)).click());
  },
  checkTitleInfo(publicationType, titleValue) {
    cy.expect([
      titleInfoPane.find(KeyValue({ value: including(titleValue) })).exists(),
      titleInfoPane.find(KeyValue({ value: publicationType })).exists(),
    ]);
  },
  getViaApi(query) {
    return cy
      .okapiRequest({
        path: 'eholdings/titles',
        searchParams: query,
        isDefaultSearchParamsRequired: false,
      })
      .then((res) => {
        return res.body.data;
      });
  },
  checkRecordCounter(expectedCount) {
    const countRegExp =
      expectedCount === undefined
        ? /.*\d+ search results+/
        : new RegExp(`${Number(expectedCount).toLocaleString('en-US')} search results+`);
    cy.expect(PaneHeader({ subtitle: matching(countRegExp) }).exists());
  },

  verifyPackagesAccordionShown(isShown = true) {
    if (isShown) cy.expect(packagesAccordion.exists());
    else cy.expect(packagesAccordion.absent());
  },

  openPackagesDropdown() {
    cy.do(packagesAccordion.clickHeader());
    cy.do(packagesAccordion.find(Selection()).open());
  },

  verifyValueInPackagesDropdownInput(packageName) {
    cy.expect(packagesAccordion.find(Selection()).has({ inputValue: packageName }));
  },

  fillInPackagesDropdownInput(packageName) {
    cy.do(packagesAccordion.find(Selection()).filter(packageName));
    this.verifyValueInPackagesDropdownInput(packageName);
  },

  verifySearchedTitles() {
    EHoldingsTitles.waitLoading();
  },

  verifyPublicationTypeAccordionContents() {
    cy.do(publicationTypeAccordion.expand());
    cy.expect([
      publicationTypeSelect.exists(),
      publicationTypeAccordion.find(RadioButton()).absent(),
      publicationTypeClearButton.absent(),
      publicationTypeSelect.has({ checkedOptionText: 'All' }),
      publicationTypeSelect.has({ optionsText: publicationTypeOptions }),
    ]);
  },

  verifyFiltersOrder() {
    cy.expect(
      titleFilterLabelsInOrder.map((label, index) => Accordion({ label: including(label), index }).exists()),
    );
  },

  verifyPublicationTypeAccordionCollapsed() {
    cy.expect(publicationTypeAccordion.has({ open: false }));
  },

  verifyPublicationTypeFilter(optionText) {
    cy.expect(publicationTypeSelect.has({ checkedOptionText: optionText }));
  },

  verifyPublicationTypeClearButton(isShown = true) {
    if (isShown) cy.expect(publicationTypeClearButton.exists());
    else cy.expect(publicationTypeClearButton.absent());
  },

  clearPublicationTypeFilter() {
    cy.do(publicationTypeClearButton.click());
    EHoldingsTitles.waitLoading();
  },

  verifySubjectSearch(subject) {
    cy.expect([
      Select('Select a field to search').has({ value: 'subject' }),
      TextField('Enter your search').has({ value: subject }),
    ]);
  },

  // Resolves with the numeric record count from the results header subtitle
  getRecordCount() {
    return cy
      .then(() => PaneHeader({ subtitle: matching(/\d+ search results?/) }).subtitle())
      .then((text) => Number(text.match(/([\d,]+) search result/)[1].replace(/,/g, '')));
  },
};
