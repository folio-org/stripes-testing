import {
  Button,
  Checkbox,
  including,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  MultiSelect,
  PaneHeader,
  SearchField,
  Selection,
  TextField,
} from '../../../../../interactors';
import {
  AFFILIATION_LABEL,
  COMMON_BUTTON_LABELS,
  DEFAULT_WAIT_TIME,
  TENANT_LOCATION_ENTITY_LABELS,
} from '../../../constants';

const selectLocationModal = Modal(including('Select location'));
const institutionMultiSelect = selectLocationModal.find(MultiSelect({ id: 'institutions-filter' }));
const campusMultiSelect = selectLocationModal.find(MultiSelect({ id: 'campuses-filter' }));
const libraryMultiSelect = selectLocationModal.find(MultiSelect({ id: 'libraries-filter' }));
const resetAllButton = selectLocationModal.find(Button(COMMON_BUTTON_LABELS.RESET_ALL));
const saveButton = selectLocationModal.find(Button(COMMON_BUTTON_LABELS.SAVE));
const searchInput = selectLocationModal.find(TextField({ id: 'input-record-search' }));
const searchButton = selectLocationModal.find(Button(COMMON_BUTTON_LABELS.SEARCH));
const closeButton = selectLocationModal.find(Button({ icon: 'times' }));

export default {
  waitLoading(ms = DEFAULT_WAIT_TIME) {
    cy.wait(ms);
    cy.expect(selectLocationModal.exists());
  },

  verifyModalView() {
    cy.expect(selectLocationModal.exists());
  },

  verifyAffiliationDropdownAbsent() {
    cy.expect([
      searchInput.exists(),
      selectLocationModal.find(Selection(AFFILIATION_LABEL)).absent(),
    ]);
  },

  verifyNoLocationsFound(locationSearchValue) {
    cy.do([searchInput.fillIn(locationSearchValue), searchButton.click()]);
    cy.expect(
      selectLocationModal
        .find(PaneHeader({ title: TENANT_LOCATION_ENTITY_LABELS.LOCATIONS }))
        .has({ subtitle: including('0 records found') }),
    );
  },

  checkLocationsList(locationNames = [], { exactMatch = false } = {}) {
    if (exactMatch) {
      cy.expect(
        selectLocationModal.find(MultiColumnList()).has({ rowCount: locationNames.length }),
      );
    }
    locationNames.forEach((locationName) => {
      cy.expect(
        selectLocationModal
          .find(MultiColumnListCell({ content: locationName, columnIndex: 0 }))
          .exists(),
      );
    });
  },

  clearSearchField() {
    cy.do(
      selectLocationModal
        .find(SearchField({ id: 'input-record-search' }))
        .find(TextField())
        .perform(($el) => {
          cy.wrap($el).get('input#input-record-search').clear();
        }),
    );
  },

  searchLocation(locationSearchValue) {
    cy.do([searchInput.fillIn(locationSearchValue), searchButton.click()]);

    cy.expect(resetAllButton.has({ disabled: !locationSearchValue }));
    cy.expect(
      selectLocationModal
        .find(
          MultiColumnListRow({
            indexRow: 'row-0',
            content: including(locationSearchValue),
          }),
        )
        .exists(),
    );
  },

  selectLocation(locationSearchValue, { multiselect = false } = {}) {
    this.searchLocation(locationSearchValue);

    if (multiselect) {
      cy.expect(saveButton.has({ disabled: false, visible: true }));
      cy.do([
        selectLocationModal
          .find(MultiColumnListCell({ row: 0, columnIndex: 0 }))
          .find(Checkbox())
          .checkIfNotSelected(),
        saveButton.click(),
      ]);
    } else {
      cy.do(
        selectLocationModal
          .find(MultiColumnListCell({ content: locationSearchValue, row: 0, columnIndex: 0 }))
          .click(),
      );
    }
  },

  selectLocationByHierarchy({ institution, campus, library, location }) {
    cy.do(institutionMultiSelect.choose(including(institution)));
    cy.do(campusMultiSelect.choose(including(campus)));
    cy.do(libraryMultiSelect.choose(including(library)));

    const locationRow = selectLocationModal.find(
      MultiColumnListRow({ content: including(location), isContainer: false }),
    );

    cy.expect(locationRow.exists());
    cy.do(locationRow.find(Checkbox()).checkIfNotSelected());
    cy.expect(saveButton.has({ disabled: false }));
    cy.do(saveButton.click());
    cy.expect(selectLocationModal.absent());
  },

  closeModal() {
    cy.do(closeButton.click());
    cy.expect(selectLocationModal.absent());
  },

  selectMultipleLocations(locationSearchValues = []) {
    locationSearchValues.forEach((locationSearchValue) => {
      this.searchLocation(locationSearchValue);

      cy.do(
        selectLocationModal
          .find(MultiColumnListCell({ row: 0, columnIndex: 0 }))
          .find(Checkbox())
          .checkIfNotSelected(),
      );
    });
    cy.do(saveButton.click());
  },
};
