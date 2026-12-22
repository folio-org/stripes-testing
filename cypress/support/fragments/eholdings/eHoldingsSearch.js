import { Button, Section, Select } from '../../../../interactors';

const searchPane = Section({ id: 'search-pane' });
const searchResultsSection = Section({ id: 'search-results' });
const searchFieldSelect = Select({ dataTestID: 'field-to-search-select' });
const searchModeSelect = Select({ dataTestID: 'search-mode-select' });
const searchButton = searchPane.find(Button({ dataTestID: 'search-submit' }));

const filterSections = {
  // Common filters
  tags: searchPane.find(Section({ id: 'accordionTagFilter' })),
  sortOptions: searchPane.find(Section({ id: 'filter-providers-sort' })),
  // Packages filters
  packagesSelected: searchPane.find(Section({ id: 'filter-packages-selectedVisibilityStatus' })),
  packagesTypes: searchPane.find(Section({ id: 'filter-packages-type' })),
  // Titles filters
  titlesSelected: searchPane.find(Section({ id: 'filter-titles-selected' })),
  titlesTypes: searchPane.find(Section({ id: 'filter-titles-type' })),
};

const filterLabels = {
  Tags: filterSections.tags,
  'Sort options': filterSections.sortOptions,
};

export default {
  waitLoading() {
    cy.expect(searchPane.exists());
  },
  verifySearchPageIsOpened() {
    cy.location('pathname').should('eq', '/eholdings');
    this.waitLoading();
  },
  checkSearchPaneContent({ filters = [] } = {}) {
    filters.forEach(({ label, visible }) => {
      if (visible) {
        cy.expect(filterLabels[label].exists());
      } else {
        cy.expect(filterLabels[label].absent());
      }
    });
  },
  switchToProviders() {
    cy.do(Button({ id: 'providers-tab' }).click());
    cy.expect(searchResultsSection.has({ title: 'Providers' }));
  },
  switchToTitles(titleValue = 'Titles') {
    cy.do(Button({ id: 'titles-tab' }).click());
    cy.expect(searchResultsSection.has({ title: titleValue }));
  },
  switchToPackages(titleValue = 'Packages') {
    cy.do(Button({ id: 'packages-tab' }).click());
    cy.expect(searchResultsSection.has({ title: titleValue }));
  },
  verifySearchPaneFields() {
    cy.expect(searchPane.exists());
    cy.expect(searchFieldSelect.exists());
    cy.expect(searchModeSelect.exists());
    cy.expect(searchButton.has({ disabled: true }));
  },
};
