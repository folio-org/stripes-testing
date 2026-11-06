import {
  Button,
  MultiColumnListCell,
  Pane,
  HTML,
  Callout,
  TextField,
  MultiColumnList,
  MultiColumnListRow,
  Checkbox,
  DropdownMenu,
  including,
} from '../../../../../../interactors';
import ResultsPane from '../resultsPane';
import MatchProfileEditForm from './matchProfileEditForm';
import NewMatchProfile from './newMatchProfile';

const actionsButton = Button('Actions');
const viewPane = Pane({ id: 'view-match-profile-pane' });
const resultsPane = Pane({ id: 'pane-results' });
const matchProfilesList = MultiColumnList({ id: 'match-profiles-list' });

const waitCreatingMatchProfile = () => {
  cy.expect(resultsPane.find(actionsButton).exists());
  cy.expect(viewPane.exists());
};

const search = (profileName) => {
  cy.get('#input-search-match-profiles-field').clear().type(profileName);
  cy.do(Pane('Match profiles').find(Button('Search')).click());
};

export default {
  ...ResultsPane,
  clickCreateNewMatchProfile() {
    ResultsPane.expandActionsDropdown();
    cy.wait(1000);
    cy.do(Button('New match profile').click());
    MatchProfileEditForm.waitLoading();
    MatchProfileEditForm.verifyFormView();

    return MatchProfileEditForm;
  },
  search,
  clearSearchField() {
    cy.do(TextField({ id: 'input-search-match-profiles-field' }).focus());
    cy.do(Button({ id: 'input-match-profiles-search-field-clear-button' }).click());
  },
  createMatchProfile(profile) {
    this.clickCreateNewMatchProfile();
    NewMatchProfile.fillMatchProfileForm(profile);
    NewMatchProfile.saveAndClose();
    cy.wait(1500);
    waitCreatingMatchProfile();
  },

  createMatchProfileWithExistingPart(profile) {
    this.clickCreateNewMatchProfile();
    NewMatchProfile.fillMatchProfileWithExistingPart(profile);
    NewMatchProfile.saveAndClose();
    waitCreatingMatchProfile();
  },

  createMatchProfileWithQualifier(profile) {
    this.clickCreateNewMatchProfile();
    NewMatchProfile.fillMatchProfileWithQualifierInIncomingAndExistingRecords(profile);
    NewMatchProfile.saveAndClose();
    waitCreatingMatchProfile();
  },

  createMatchProfileWithQualifierAndComparePart(profile) {
    this.clickCreateNewMatchProfile();
    NewMatchProfile.fillMatchProfileWithStaticValueAndComparePartValue(profile);
    NewMatchProfile.saveAndClose();
    waitCreatingMatchProfile();
  },

  createMatchProfileWithQualifierAndExistingRecordField(profile) {
    this.clickCreateNewMatchProfile();
    NewMatchProfile.fillMatchProfileWithQualifierInIncomingRecordsAndValueInExistingRecord(profile);
    NewMatchProfile.saveAndClose();
    waitCreatingMatchProfile();
  },

  createMatchProfileWithQualifierAndIncomingAndExistingRecordFields(profile) {
    this.clickCreateNewMatchProfile();
    NewMatchProfile.fillMatchProfileWithIncomingAndExistingRecordsAndComparePartValue(profile);
    NewMatchProfile.saveAndClose();
    waitCreatingMatchProfile();
  },

  createMatchProfileWithStaticValue(profile) {
    this.clickCreateNewMatchProfile();
    NewMatchProfile.fillMatchProfileWithStaticValue(profile);
    NewMatchProfile.saveAndClose();
    waitCreatingMatchProfile();
  },

  // The "Tags" column (3rd) of the profile's row in the list (the list is searched by the
  // profile name, so the profile is in the first row)
  verifyProfileTagsInList(profileName, { present = [], absent = [] } = {}) {
    const tagsCell = (tag) => {
      return matchProfilesList.find(
        MultiColumnListCell({ row: 0, columnIndex: 2, content: including(tag) }),
      );
    };

    cy.expect(
      matchProfilesList
        .find(MultiColumnListCell({ row: 0, columnIndex: 0, content: including(profileName) }))
        .exists(),
    );
    present.forEach((tag) => cy.expect(tagsCell(tag).exists()));
    absent.forEach((tag) => cy.expect(tagsCell(tag).absent()));
  },

  checkMatchProfilePresented(profileName) {
    search(profileName);
    cy.expect(MultiColumnListCell(profileName).exists());
  },

  checkCalloutMessage(message) {
    cy.expect(
      Callout({
        textContent: including(message),
      }).exists(),
    );
  },

  verifyListOfExistingProfilesIsDisplayed: () => {
    cy.wait(2000);
    cy.expect(resultsPane.find(matchProfilesList).exists());
  },
  selectMatchProfileFromList: (profileName) => cy.do(MultiColumnListCell(profileName).click()),
  waitLoading: () => cy.expect(matchProfilesList.find(MultiColumnListRow({ index: 0 })).exists()),
  verifyActionMenuAbsent: () => cy.expect(resultsPane.find(actionsButton).absent()),
  verifyNoCheckboxesInList: () => {
    cy.expect(matchProfilesList.find(Checkbox()).absent());
  },
  // Only "New match profile" is in the "Actions" menu - no selecting and exporting of the profiles
  verifyActionsMenuOptions: () => {
    cy.do(resultsPane.find(actionsButton).click());
    cy.expect([
      Button('New match profile').exists(),
      Button('Export selected').absent(),
      Button('Select all').absent(),
      Button('Deselect all').absent(),
    ]);
    cy.do(resultsPane.find(actionsButton).click());
    cy.expect(DropdownMenu().absent());
  },
  verifyMatchProfileAbsent: () =>
    cy.expect(resultsPane.find(HTML(including('The list contains no items'))).exists()),
  verifySearchFieldIsEmpty: () =>
    cy.expect(TextField({ id: 'input-search-match-profiles-field' }).has({ value: '' })),
  verifySearchResult: (profileName) => {
    cy.expect(resultsPane.find(MultiColumnListCell({ row: 0, content: profileName })).exists());
  },
  getMatchProfilesViaApi(searchParams) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: 'data-import-profiles/matchProfiles',
        isDefaultSearchParamsRequired: false,
        searchParams,
      })
      .then(({ body }) => body);
  },
  deleteMatchProfileViaApi(id) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `data-import-profiles/matchProfiles/${id}`,
    });
  },
  deleteMatchProfileByNameViaApi(profileName) {
    this.getMatchProfilesViaApi({ query: `name="${profileName}"` }).then(({ matchProfiles }) => {
      matchProfiles.forEach((matchProfile) => {
        this.deleteMatchProfileViaApi(matchProfile.id);
      });
    });
  },
};
