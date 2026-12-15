/* eslint-disable cypress/no-unnecessary-waiting */
import { HTML, including } from '@interactors/html';
import {
  Button,
  Callout,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  Pane,
  PaneHeader,
  Section,
  TextField,
  Checkbox,
  DropdownMenu,
} from '../../../../../interactors';
import { getLongDelay } from '../../../utils/cypressTools';
import newJobProfile from './newJobProfile';
import ResultsPane from '../../settings/dataImport/resultsPane';

const actionsButton = Button('Actions');
const runButton = Button('Run');
const waitSelector = Pane({ id: 'view-job-profile-pane' });
const closeButton = Button({ icon: 'times' });
const paneResults = Pane({ id: 'pane-results' });
const searchButton = Button('Search');
const searchField = TextField({ id: 'input-search-job-profiles-field' });
const deleteUploadedFileModal = Modal('Delete uploaded file?');
const modalNoButton = Button('No, do not delete');
const modalYesButton = Button('Yes, delete');
const jobProfilesList = MultiColumnList({ id: 'job-profiles-list' });
const newJobProfileButton = Button('New job profile');
const runJobModal = Modal('Are you sure you want to run this job?');
const cancelButton = Button('Cancel');
const runButtonInRunJobModal = Button({ id: 'clickable-run-job-profile-modal-confirm' });

const openNewJobProfileForm = () => {
  cy.expect(Pane('Job profiles').exists());
  cy.wait(1000);
  cy.do([paneResults.find(actionsButton).click(), newJobProfileButton.click()]);
  cy.wait(1000);
  cy.expect(HTML({ className: including('form-'), id: 'job-profiles-form' }).exists());
};

const closeJobProfile = (profileName) => {
  cy.do(Pane({ title: profileName }).find(closeButton).click());
};

const waitLoadingList = () => {
  cy.get('[id="job-profiles-list"]', getLongDelay()).should('be.visible');
  cy.expect(jobProfilesList.find(MultiColumnListCell(including('Default'))).exists());
};
const waitLoading = (selector) => cy.expect(selector.exists());

const createJobProfile = (jobProfile) => {
  cy.wait(1000);
  openNewJobProfileForm();
  newJobProfile.fillJobProfile(jobProfile);
};

const search = (jobProfileTitle) => {
  // TODO: clarify with developers what should be waited
  cy.wait(1500);
  cy.do(paneResults.find(searchField).focus());
  cy.wait(1500);
  cy.expect(paneResults.find(searchField).exists());
  cy.wait(1500);
  cy.do([paneResults.find(searchField).fillIn(jobProfileTitle), searchButton.click()]);
};

export default {
  openNewJobProfileForm: () => {
    cy.do([actionsButton.click(), newJobProfileButton.click()]);
  },

  waitLoadingList,
  waitLoading,
  search,
  createJobProfile,
  closeJobProfile,
  clearSearchField: () => {
    cy.do(searchField.focus());
    cy.do(Button({ id: 'input-job-profiles-search-field-clear-button' }).click());
  },
  waitFileIsUploaded: () => {
    cy.get('#pane-upload', getLongDelay()).find('div[class^="progressInfo-"]').should('not.exist');
  },

  checkJobProfilePresented(jobProfileTitle) {
    ResultsPane.runSearchAndWaitForResults(
      'data-import-profiles/jobProfiles',
      jobProfileTitle,
      () => {
        search(jobProfileTitle);
      },
    );
    this.verifyJobProfileShownInList(jobProfileTitle, true);
  },

  verifyJobProfileShownInList(jobProfileTitle, isShown = true) {
    if (isShown) cy.expect(MultiColumnListCell(jobProfileTitle).exists());
    else cy.expect(MultiColumnListCell(jobProfileTitle).absent());
  },

  selectJobProfile: () => {
    // need to wait until file upload
    cy.wait(2000);
    cy.expect(paneResults.find(MultiColumnListRow({ index: 0 })).exists());
    cy.do(paneResults.find(MultiColumnListRow({ index: 0 })).click());
    cy.expect(waitSelector.exists());
  },

  runImportFile: () => {
    cy.wait(5000);
    cy.do([actionsButton.click(), runButton.click()]);
    cy.expect(runJobModal.find(runButton).exists());
    cy.do(runJobModal.find(runButton).click());
  },

  waitFileIsImported: (fileName) => {
    const newFileName = fileName.replace(/\.mrc$/i, '');

    cy.expect(
      MultiColumnList({ id: 'job-logs-list' })
        .find(Button(including(newFileName)))
        .exists(),
    );
  },

  waitFileIsImportedForConsortia: (fileName) => {
    const newFileName = fileName.replace('.mrc', '');

    cy.expect(
      MultiColumnList({ id: 'job-logs-list' })
        .find(Button(including(newFileName)))
        .exists(),
    );
  },

  createJobProfileWithLinkingProfiles: (jobProfile, actionProfileName, matchProfileName) => {
    openNewJobProfileForm();
    newJobProfile.fillJobProfile(jobProfile);
    if (!matchProfileName) {
      newJobProfile.linkActionProfileByName(actionProfileName);
    } else {
      newJobProfile.linkMatchAndActionProfiles(matchProfileName, actionProfileName);
    }
    newJobProfile.saveAndClose();
    waitLoadingList();
  },

  createJobProfileWithLinkingProfilesForUpdate: (jobProfile) => {
    openNewJobProfileForm();
    newJobProfile.fillJobProfile(jobProfile);
  },
  select: (jobProfileTitle) => {
    search(jobProfileTitle);
    cy.do(MultiColumnListCell(jobProfileTitle).click());
  },
  openFileRecords: (fileName) => {
    cy.do(Button(fileName).click());
    cy.expect(Section({ id: 'pane-results' }).exists());
    cy.expect(PaneHeader(fileName).exists());
  },

  checkListOfExistingProfilesIsDisplayed: () =>
    cy.expect(paneResults.find(jobProfilesList).exists()),

  checkCalloutMessage: (message) => {
    cy.expect(
      Callout({
        textContent: including(message),
      }).exists(),
    );
  },

  verifyActionMenuAbsent: () => cy.expect(paneResults.find(actionsButton).absent()),
  verifyJobProfileAbsent: () =>
    cy.expect(paneResults.find(HTML(including('The list contains no items'))).exists()),
  verifySearchFieldIsEmpty: () => cy.expect(searchField.has({ value: '' })),
  verifySearchResult: (profileName) => {
    cy.expect(paneResults.find(MultiColumnListCell({ row: 0, content: profileName })).exists());
  },
  deleteUploadedFile: (fileName) => {
    cy.get('#pane-upload')
      .contains('div[class^="fileItemHeader-"]', fileName)
      .then((elem) => {
        elem.parent()[0].querySelectorAll('button[icon="trash"]')[0].click();
      });
  },
  // the files uploaded by the current user are listed in the upload pane
  verifyUploadedFileListed: (fileName, isListed = true) => {
    const uploadedFile = Pane({ id: 'pane-upload' }).find(HTML(including(fileName)));

    cy.expect(isListed ? uploadedFile.exists() : uploadedFile.absent());
  },
  verifyDeleteUploadedFileModal: () => {
    const modalContent =
      'Are you sure that you want to delete this uploaded file? Deleted files will be permanently removed and cannot be retrieved';
    cy.expect([
      deleteUploadedFileModal.exists(),
      deleteUploadedFileModal.find(HTML(including(modalContent))).exists(),
      deleteUploadedFileModal.find(modalNoButton, { disabled: true }).exists(),
      deleteUploadedFileModal.find(modalYesButton, { disabled: false }).exists(),
    ]);
  },
  cancelDeleteUploadedFile: () => {
    cy.do(deleteUploadedFileModal.find(modalNoButton).click());
    cy.expect([
      deleteUploadedFileModal.absent(),
      Pane({ id: 'pane-upload' })
        .find(HTML(including('will be deleted')))
        .absent(),
    ]);
  },
  confirmDeleteUploadedFile: () => {
    cy.do(deleteUploadedFileModal.find(modalYesButton).click());
    cy.expect(deleteUploadedFileModal.absent());
  },
  verifyFileListArea: (fileName, quantityOfUploadedFiles = 1) => {
    cy.get('#pane-upload')
      .contains('div[class^="fileItemHeader-"]', fileName)
      .then((elems) => {
        const trashButtons = Array.from(elems).map((elem) =>
          elem.parentElement.querySelector('button[icon="trash"]'),
        );
        const numberOfTrashButtons = trashButtons.length;
        cy.expect(numberOfTrashButtons).to.equal(quantityOfUploadedFiles);
      });
  },
  openJobProfileView(jobProfileTitle) {
    cy.do(MultiColumnListCell(jobProfileTitle).click());
    cy.expect(waitSelector.find(HTML(jobProfileTitle)).exists());
  },

  verifyNoCheckboxesInList() {
    cy.expect(jobProfilesList.find(Checkbox()).absent());
  },

  verifyActionsMenuOptions() {
    cy.do(paneResults.find(actionsButton).click());
    cy.expect(newJobProfileButton.exists());
    cy.expect([
      Button('Export selected').absent(),
      Button('Select all').absent(),
      Button('Deselect all').absent(),
    ]);
    cy.do(paneResults.find(actionsButton).click());
    cy.expect(DropdownMenu().absent());
  },

  openRunJobModal() {
    cy.wait(5000);
    cy.do([actionsButton.click(), runButton.click()]);
    cy.expect(runButtonInRunJobModal.exists());
  },

  verifyRunJobModal: (profileName) => {
    cy.expect([
      runJobModal
        .find(HTML(including(`"${profileName}" job profile to Run the uploaded files`)))
        .exists(),
      runJobModal.find(cancelButton).exists(),
      runButtonInRunJobModal.exists(),
    ]);
  },

  clickRunInRunJobModal: () => {
    cy.do(runButtonInRunJobModal.click());
  },

  verifyRunButtonDisabledInRunJobModal: () => {
    cy.expect(runButtonInRunJobModal.has({ disabled: true }));
  },
};
