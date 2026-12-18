import { including } from '@interactors/html';
import {
  Button,
  TextField,
  MultiColumnListCell,
  Pane,
  MultiColumnListRow,
  Callout,
  PaneContent,
  HTML,
  MultiColumnList,
  Checkbox,
  DropdownMenu,
} from '../../../../../../interactors';
import NewActionProfile from './newActionProfile';
import ResultsPane from '../resultsPane';
import ActionProfileEditForm from './actionProfileEditForm';

const actionsButton = Button('Actions');
const iconButton = Button({ icon: 'times' });
const resultsPane = Pane({ id: 'pane-results' });
const actionProfilesList = MultiColumnList({ id: 'action-profiles-list' });
const viewPane = Pane({ id: 'view-action-profile-pane' });
const searchField = TextField({ id: 'input-search-action-profiles-field' });

const openNewActionProfileForm = () => {
  cy.expect(Pane('Action profiles').exists());
  cy.wait(1500);
  cy.do(resultsPane.find(actionsButton).click());
  cy.wait(1000);
  cy.do(Button('New action profile').click());
};
const close = (profileName) => cy.do(Pane({ title: profileName }).find(iconButton).click());

const search = (profileName) => {
  // TODO: clarify with developers what should be waited
  cy.wait(2000);
  cy.expect(resultsPane.find(searchField).exists());
  cy.do(searchField.focus());
  cy.expect(resultsPane.find(searchField).exists());
  cy.wait(1500);
  cy.do(searchField.fillIn(profileName));
  cy.wait(1500);
  ResultsPane.runSearchAndWaitForResults('data-import-profiles/actionProfiles', profileName, () => {
    cy.do(Pane('Action profiles').find(Button('Search')).click());
  });
};

export default {
  ...ResultsPane,
  openNewActionProfileForm,
  close,
  search,
  createNewActionProfile() {
    ResultsPane.expandActionsDropdown();
    cy.do(Button('New action profile').click());
    ActionProfileEditForm.waitLoading();
    ActionProfileEditForm.verifyFormView();

    return ActionProfileEditForm;
  },
  getActionProfilesViaApi(searchParams) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: 'data-import-profiles/actionProfiles',
        isDefaultSearchParamsRequired: false,
        searchParams,
      })
      .then(({ body }) => body);
  },
  createActionProfileViaApi(actionProfile, failOnStatusCode = true) {
    return cy.okapiRequest({
      method: 'POST',
      path: 'data-import-profiles/actionProfiles',
      body: actionProfile,
      failOnStatusCode,
    });
  },
  deleteActionProfileViaApi(profileId, ignoreErrors) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `data-import-profiles/actionProfiles/${profileId}`,
      failOnStatusCode: !ignoreErrors,
    });
  },
  deleteActionProfileByNameViaApi(profileName, { ignoreErrors = false } = {}) {
    this.getActionProfilesViaApi({ query: `name="${profileName}"` }).then(({ actionProfiles }) => {
      actionProfiles.forEach((actionProfile) => {
        this.deleteActionProfileViaApi(actionProfile.id, ignoreErrors);
      });
    });
  },
  clearSearchField: () => {
    cy.do(searchField.focus());
    cy.do(Button({ id: 'input-action-profiles-search-field-clear-button' }).click());
  },
  waitLoading: () => cy.expect(actionProfilesList.find(MultiColumnListRow({ index: 0 })).exists()),
  create: (actionProfile, mappingProfileName, { isSaved = true } = {}) => {
    openNewActionProfileForm();
    cy.wait(1000);
    NewActionProfile.fill(actionProfile);
    cy.wait(1000);
    NewActionProfile.linkMappingProfile(mappingProfileName, { isSaved });
  },

  // the list only: a profile view opened by a single-result search lists linked profiles with the
  // same name
  selectActionProfileFromList: (profileName) => {
    cy.do(actionProfilesList.find(MultiColumnListCell(profileName)).click());
  },

  checkActionProfilePresented: (profileName) => {
    cy.wait(1500);
    search(profileName);
    cy.expect(MultiColumnListCell(profileName).exists());
  },

  verifyActionProfileOpened: () => {
    cy.expect(resultsPane.exists());
    cy.expect(viewPane.exists());
  },

  checkCalloutMessage: (message) => {
    cy.expect(
      Callout({
        textContent: including(message),
      }).exists(),
    );
  },

  createWithoutLinkedMappingProfile: (actionProfile) => {
    openNewActionProfileForm();
    NewActionProfile.fill(actionProfile);
    cy.do(Button('Save as profile & Close').click());
  },

  checkListOfExistingProfilesIsDisplayed: () => {
    cy.wait(2000);
    cy.expect(PaneContent({ id: 'pane-results-content' }).find(actionProfilesList).exists());
  },
  verifyActionMenuAbsent: () => cy.expect(resultsPane.find(actionsButton).absent()),
  verifyNoCheckboxesInList: () => {
    cy.expect(actionProfilesList.find(Checkbox()).absent());
  },
  // Only "New action profile" is in the "Actions" menu - no selecting and exporting of the profiles
  verifyActionsMenuOptions: () => {
    cy.do(resultsPane.find(actionsButton).click());
    cy.expect([
      Button('New action profile').exists(),
      Button('Export selected').absent(),
      Button('Select all').absent(),
      Button('Deselect all').absent(),
    ]);
    cy.do(resultsPane.find(actionsButton).click());
    cy.expect(DropdownMenu().absent());
  },
  verifyActionProfileAbsent: () =>
    cy.expect(resultsPane.find(HTML(including('The list contains no items'))).exists()),
  verifySearchFieldIsEmpty: () => cy.expect(searchField.has({ value: '' })),
  verifySearchResult: (profileName) => {
    cy.expect(resultsPane.find(MultiColumnListCell({ row: 0, content: profileName })).exists());
  },
  verifyProfileAbsentFromList: (profileName) => {
    cy.expect(resultsPane.find(MultiColumnListCell(profileName)).absent());
  },
};
