import { HTML, including, or } from '@interactors/html';
import {
  Accordion,
  Button,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  SearchField,
} from '../../../../../interactors';

const rootModal = Modal('Select instance');
const searchField = SearchField('Search field index');
const searchButton = Button('Search');
const heldbyAccordionName = 'Held by';

export default {
  waitLoading() {
    cy.expect(rootModal.exists());
  },
  searchByHrId(instanceHrId) {
    cy.expect(
      rootModal
        .find(HTML(including('Choose a filter or enter a search query to show result')))
        .exists(),
    );
    if (!Cypress.env('ecsEnabled')) this.clearDefaultHeldbyFilter();
    cy.do(rootModal.find(SearchField('Search field index')).selectIndex('Instance HRID'));
    cy.do(rootModal.find(SearchField('Search field index')).fillIn(instanceHrId));
    cy.do(rootModal.find(Button('Search')).click());
    cy.expect(rootModal.find(MultiColumnList()).has({ rowCount: 1 }));
  },
  searchByTitle(title) {
    cy.expect(
      rootModal
        .find(HTML(including('Choose a filter or enter a search query to show result')))
        .exists(),
    );
    if (!Cypress.env('ecsEnabled')) this.clearDefaultHeldbyFilter();
    cy.do([
      rootModal.find(searchField).selectIndex('Title (all)'),
      rootModal.find(searchField).fillIn(title),
      rootModal.find(searchButton).click(),
    ]);
    cy.expect(rootModal.find(MultiColumnList()).has({ rowCount: 1 }));
  },
  selectInstance(rowNumber = 0) {
    cy.do(rootModal.find(MultiColumnList()).click({ row: rowNumber }));
    cy.expect(rootModal.absent());
  },

  verifyModalExists() {
    cy.expect(rootModal.exists());
  },
  verifySharedFacetExistsInFilter() {
    cy.do(rootModal.find(Button({ id: 'accordion-toggle-button-shared' })).exists());
  },
  verifyInstanceExistsInList(instanceTitle) {
    cy.expect(
      rootModal
        .find(MultiColumnList({ id: 'list-plugin-find-records' }))
        .find(MultiColumnListCell(instanceTitle))
        .exists(),
    );
  },

  verifyAffiliationsDropdownAbsent() {
    cy.expect(rootModal.find(Accordion(including('Affiliation'))).absent());
  },

  close() {
    cy.do(rootModal.dismiss());
    this.verifyModalAbsent();
  },

  verifyModalAbsent() {
    cy.expect(rootModal.absent());
  },

  clearDefaultFilter(accordionName) {
    cy.do(
      rootModal
        .find(
          Button({
            ariaLabel: or(
              `Clear selected filters for "${accordionName}"`,
              `Clear selected ${accordionName} filters`,
            ),
          }),
        )
        .click(),
    );
  },

  clearDefaultHeldbyFilter() {
    cy.wait(3000);

    cy.get('body').then(($body) => {
      const clearBtn = $body
        .find('[data-testid="data-test-find-records-modal"]')
        .find(
          `[aria-label="Clear selected filters for \\"${heldbyAccordionName}\\""], [aria-label="Clear selected ${heldbyAccordionName} filters"]`,
        );
      if (clearBtn.length > 0) {
        this.clearDefaultFilter(heldbyAccordionName);
        cy.expect(
          rootModal
            .find(
              Button({
                ariaLabel: or(
                  `Clear selected filters for "${heldbyAccordionName}"`,
                  `Clear selected ${heldbyAccordionName} filters`,
                ),
              }),
            )
            .absent(),
        );
      }
    });
  },
};
