import { HTML, including } from '@interactors/html';
import {
  Accordion,
  Button,
  Callout,
  Modal,
  Pane,
  Section,
  Select,
  TextArea,
  TextField,
} from '../../../../../interactors';
import { ACCEPTED_DATA_TYPE_NAMES, PROFILE_TYPE_NAMES } from '../../../constants';
import ModalSelectProfile from './modalSelectProfile';

const actionsButton = Button('Action');
const matchButton = Button('Match');
const saveAndCloseButton = Button('Save as profile & Close');
const overviewAccordion = Accordion('Overview');
const dataTypeSelect = Select({ name: 'profile.dataType' });
const nameField = TextField({ name: 'profile.name' });
const descriptionField = TextArea({ name: 'profile.description' });
const rootAddButton = HTML({
  className: including('linker-button'),
  id: 'type-selector-dropdown-linker-root',
});
const newJobProfilePane = Pane('New job profile');
const forNonMatchesSection = Section({ label: 'For non-matches' });
const unlinkJobProfileModal = Modal({ id: 'unlink-job-profile-modal' });
const calloutCloseButton = Button({ icon: 'times' });
const unlinkButton = Button('Unlink');

const defaultJobProfile = {
  profileName: '',
  acceptedType: ACCEPTED_DATA_TYPE_NAMES.MARC,
};

const getDefaultJobProfile = (name) => {
  const defaultjobProfile = {
    profile: {
      name,
      dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
    },
    addedRelations: [],
    deletedRelations: [],
  };
  return defaultjobProfile;
};

function clickAddActionButton() {
  cy.do(rootAddButton.find(Button()).click());
  cy.do(actionsButton.click());
}

function linkActionProfileByName(profileName) {
  cy.do(rootAddButton.find(Button()).click());
  cy.do(actionsButton.click());
  ModalSelectProfile.searchProfileByName(profileName);
  ModalSelectProfile.selectProfile(profileName);
  cy.expect(overviewAccordion.find(HTML(including(profileName))).exists());
}

function linkMatchProfileForMatches(matchProfileName, forMatchesOrder = 0) {
  cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
  cy.do(matchButton.click());
  ModalSelectProfile.searchProfileByName(matchProfileName, 'match');
  ModalSelectProfile.selectProfile(matchProfileName, 'match');
  cy.expect(overviewAccordion.find(HTML(including(matchProfileName))).exists());
}

function linkMatchProfileForSubMatches(matchProfileName, forMatchesOrder = 0) {
  cy.get('[id*="type-selector-dropdown-ROOT-MATCH"]').eq(forMatchesOrder).click();
  cy.do(matchButton.click());
  ModalSelectProfile.searchProfileByName(matchProfileName, 'match');
  ModalSelectProfile.selectProfile(matchProfileName, 'match');
  cy.expect(overviewAccordion.find(HTML(including(matchProfileName))).exists());
}

function linkActionProfileForMatches(actionProfileName, forMatchesOrder = 0) {
  cy.wait(3000);
  cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
  cy.do(actionsButton.click());
  ModalSelectProfile.searchProfileByName(actionProfileName);
  ModalSelectProfile.selectProfile(actionProfileName);
  cy.expect(overviewAccordion.find(HTML(including(actionProfileName))).exists());
  cy.wait(1000);
}

function linkActionProfileForSubMatches(actionProfileName, forMatchesOrder = 0) {
  cy.get('[id*="type-selector-dropdown-ROOT-MATCH-MATCH"]').eq(forMatchesOrder).click();
  cy.do(actionsButton.click());
  ModalSelectProfile.searchProfileByName(actionProfileName);
  ModalSelectProfile.selectProfile(actionProfileName);
  cy.expect(overviewAccordion.find(HTML(including(actionProfileName))).exists());
}

function waitLoading() {
  // wait for the page to be fully loaded
  cy.wait(3000);
}

export default {
  getDefaultJobProfile,
  clickAddActionButton,
  linkActionProfileByName,
  linkMatchProfileForMatches,
  linkActionProfileForMatches,
  linkMatchProfileForSubMatches,
  linkActionProfileForSubMatches,
  waitLoading,
  defaultJobProfile,

  fillProfileName: (profileName) => {
    cy.wait(1500);
    cy.do(nameField.fillIn(profileName));
  },
  fillDescription: (description) => cy.do(descriptionField.fillIn(description)),

  fillJobProfile: (specialJobProfile = defaultJobProfile) => {
    cy.do(nameField.fillIn(specialJobProfile.profileName));
    cy.expect(nameField.has({ value: specialJobProfile.profileName }));
    cy.do(dataTypeSelect.choose(specialJobProfile.acceptedType));
    cy.expect(dataTypeSelect.has({ value: specialJobProfile.acceptedType }));
  },

  linkActionProfile(specialActionProfile) {
    cy.do(rootAddButton.find(Button()).click());
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(specialActionProfile.name);
    ModalSelectProfile.selectProfile(specialActionProfile.name);
    cy.expect(overviewAccordion.find(HTML(including(specialActionProfile.name))).exists());
  },

  linkMatchProfile(matchProfileName) {
    cy.do(rootAddButton.find(Button()).click());
    cy.wait(500);
    cy.do(matchButton.click());
    ModalSelectProfile.searchProfileByName(matchProfileName, 'match');
    ModalSelectProfile.selectProfile(matchProfileName, 'match');
    cy.expect(overviewAccordion.find(HTML(including(matchProfileName))).exists());
  },

  linkActionProfileForNonMatches(profileName, forMatchesOrder = 1) {
    // TODO move to const
    cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(profileName);
    ModalSelectProfile.selectProfile(profileName);
    cy.expect(overviewAccordion.find(HTML(including(profileName))).exists());
    cy.wait(1000);
  },

  linkMatchProfileForNonMatches(profileName, forMatchesOrder = 1) {
    // TODO move to const
    cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
    cy.do(matchButton.click());
    ModalSelectProfile.searchProfileByName(profileName, 'match');
    ModalSelectProfile.selectProfile(profileName, 'match');
    cy.expect(overviewAccordion.find(HTML(including(profileName))).exists());
  },

  linkMatchAndActionProfilesForSubMatches(
    matchProfileName,
    actionProfileName,
    forMatchesOrder = 0,
  ) {
    linkMatchProfileForMatches(matchProfileName);
    waitLoading();
    cy.get('[id*="type-selector-dropdown-ROOT-MATCH"]').eq(forMatchesOrder).click();
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(actionProfileName);
    ModalSelectProfile.selectProfile(actionProfileName);
    cy.expect(overviewAccordion.find(HTML(including(actionProfileName))).exists());
  },

  linkMatchAndTwoActionProfilesForSubMatches(
    matchProfileName,
    firstActionProfileName,
    secondActionProfileName,
  ) {
    linkMatchProfileForSubMatches(matchProfileName);
    waitLoading();
    linkActionProfileForSubMatches(firstActionProfileName);
    waitLoading();
    linkActionProfileForSubMatches(secondActionProfileName);
  },

  linkMatchAndActionProfiles(matchProfileName, actionProfileName, forMatchesOrder = 0) {
    // link match profile to job profile
    cy.get('[id="type-selector-dropdown-linker-root"]').click();
    cy.do(matchButton.click());
    ModalSelectProfile.searchProfileByName(matchProfileName, 'match');
    ModalSelectProfile.selectProfile(matchProfileName, 'match');
    cy.expect(overviewAccordion.find(HTML(including(matchProfileName))).exists());
    waitLoading();
    // link action profile to match profile
    cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(actionProfileName);
    ModalSelectProfile.selectProfile(actionProfileName);
    cy.expect(overviewAccordion.find(HTML(including(actionProfileName))).exists());
  },

  linkMatchAndTwoActionProfiles(
    matchProfileName,
    firstActionProfileName,
    secondActionProfileName,
    forMatchesOrder = 0,
  ) {
    // link match profile to job profile
    cy.get('[id="type-selector-dropdown-linker-root"]').click();
    cy.do(matchButton.click());
    ModalSelectProfile.searchProfileByName(matchProfileName, 'match');
    ModalSelectProfile.selectProfile(matchProfileName, 'match');
    cy.expect(
      newJobProfilePane
        .find(overviewAccordion)
        .find(HTML(including(matchProfileName)))
        .exists(),
    );
    waitLoading();
    // link first action profile to match profile
    cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(firstActionProfileName);
    ModalSelectProfile.selectProfile(firstActionProfileName);
    cy.expect(
      newJobProfilePane
        .find(overviewAccordion)
        .find(HTML(including(firstActionProfileName)))
        .exists(),
    );
    waitLoading();
    // link second action profile to match profile
    cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(secondActionProfileName);
    ModalSelectProfile.selectProfile(secondActionProfileName);
    cy.expect(
      newJobProfilePane
        .find(overviewAccordion)
        .find(HTML(including(secondActionProfileName)))
        .exists(),
    );
  },

  linkMatchAndThreeActionProfiles(
    matchProfileName,
    firstActionProfileName,
    secondActionProfileName,
    thirdActionProfileName,
    forMatchesOrder = 0,
  ) {
    // link match profile to job profile
    cy.get('[id="type-selector-dropdown-linker-root"]').click();
    cy.do(matchButton.click());
    ModalSelectProfile.searchProfileByName(matchProfileName, 'match');
    ModalSelectProfile.selectProfile(matchProfileName, 'match');
    cy.expect(
      newJobProfilePane
        .find(overviewAccordion)
        .find(HTML(including(matchProfileName)))
        .exists(),
    );
    waitLoading();
    // link first action profile to match profile
    cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(firstActionProfileName);
    ModalSelectProfile.selectProfile(firstActionProfileName);
    cy.expect(
      newJobProfilePane
        .find(overviewAccordion)
        .find(HTML(including(firstActionProfileName)))
        .exists(),
    );
    waitLoading();
    // link second action profile to match profile
    cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(secondActionProfileName);
    ModalSelectProfile.selectProfile(secondActionProfileName);
    cy.expect(
      newJobProfilePane
        .find(overviewAccordion)
        .find(HTML(including(secondActionProfileName)))
        .exists(),
    );
    waitLoading();
    // link third action profile to match profile
    cy.get('[id*="type-selector-dropdown-ROOT"]').eq(forMatchesOrder).click();
    cy.do(actionsButton.click());
    ModalSelectProfile.searchProfileByName(thirdActionProfileName);
    ModalSelectProfile.selectProfile(thirdActionProfileName);
    cy.expect(
      newJobProfilePane
        .find(overviewAccordion)
        .find(HTML(including(thirdActionProfileName)))
        .exists(),
    );
  },

  saveAndClose: (expectSuccess = true) => {
    cy.wait(1000);
    cy.do(saveAndCloseButton.click());
    if (expectSuccess) {
      cy.expect(saveAndCloseButton.absent());
    }
  },

  verifySaveAndCloseButtonDisabled: (disabled = true) => {
    cy.expect(saveAndCloseButton.has({ disabled }));
  },

  verifyRootAddButtonDisplayed: (shouldDisplay = true) => {
    if (shouldDisplay) cy.expect(rootAddButton.exists());
    else cy.expect(rootAddButton.absent());
  },

  verifyMatchBranchAddButtonsCount: (expectedCount) => {
    cy.get('body').then(($body) => {
      const count = $body.find('[id*="type-selector-dropdown-ROOT"]').length;
      expect(count, 'Number of "+" add buttons within the match branches').to.equal(expectedCount);
    });
  },

  verifyForNonMatchesSectionDisplayed: (shouldDisplay = true) => {
    if (shouldDisplay) cy.expect(forNonMatchesSection.exists());
    else cy.expect(forNonMatchesSection.absent());
  },

  verifyProfileAbsentFromOverview: (profileName) => {
    cy.expect(overviewAccordion.find(HTML(including(profileName))).absent());
  },

  createJobProfileWithLinkedActionProfileViaApi: (nameProfile, actProfileId) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            name: nameProfile,
            dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterProfileType: PROFILE_TYPE_NAMES.JOB_PROFILE,
              detailProfileId: actProfileId,
              detailProfileType: PROFILE_TYPE_NAMES.ACTION_PROFILE,
              order: 0,
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  createJobProfileWithLinkedTwoActionProfilesViaApi: (
    profile,
    actionProfileId1,
    actionProfileId2,
  ) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            dataType: 'MARC',
            name: profile.name,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId1,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 0,
            },
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId2,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 1,
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  createJobProfileWithLinkedMatchAndActionProfilesViaApi: (
    profileName,
    matchProfileId,
    actionProfileId,
  ) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            name: profileName,
            dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: matchProfileId,
              detailWrapperId: null,
              detailProfileType: 'MATCH_PROFILE',
              order: 0,
            },
            {
              masterProfileId: matchProfileId,
              masterWrapperId: null,
              masterProfileType: 'MATCH_PROFILE',
              detailProfileId: actionProfileId,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 0,
              reactTo: 'MATCH',
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  // Separate matches (not nested into each other), each with its action(s) under "If matched":
  // matchesWithActions - [{ matchProfileId, actionProfileId }, ...] or
  // [{ matchProfileId, actionProfileIds: [id1, id2, ...] }, ...], in the order of the job
  createJobProfileWithLinkedSeparateMatchAndActionProfilesViaApi: (
    profileName,
    matchesWithActions,
  ) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            name: profileName,
            dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
          },
          addedRelations: matchesWithActions.flatMap(
            ({ matchProfileId, actionProfileId, actionProfileIds = [actionProfileId] }, index) => [
              {
                masterProfileId: null,
                masterWrapperId: null,
                masterProfileType: 'JOB_PROFILE',
                detailProfileId: matchProfileId,
                detailWrapperId: null,
                detailProfileType: 'MATCH_PROFILE',
                order: index,
              },
              ...actionProfileIds.map((id, actionIndex) => ({
                masterProfileId: matchProfileId,
                masterWrapperId: null,
                masterProfileType: 'MATCH_PROFILE',
                detailProfileId: id,
                detailWrapperId: null,
                detailProfileType: 'ACTION_PROFILE',
                order: actionIndex,
                reactTo: 'MATCH',
              })),
            ],
          ),
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((response) => {
        return response.body.id;
      });
  },

  // Nested matches: matchProfileId1 -> for matches -> matchProfileId2 -> for matches -> action
  createJobProfileWithLinkedNestedMatchAndActionProfilesViaApi: (
    profileName,
    matchProfileId1,
    matchProfileId2,
    actionProfileId,
  ) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            name: profileName,
            dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: matchProfileId1,
              detailWrapperId: null,
              detailProfileType: 'MATCH_PROFILE',
              order: 0,
            },
            {
              masterProfileId: matchProfileId1,
              masterWrapperId: null,
              masterProfileType: 'MATCH_PROFILE',
              detailProfileId: matchProfileId2,
              detailWrapperId: null,
              detailProfileType: 'MATCH_PROFILE',
              order: 0,
              reactTo: 'MATCH',
            },
            {
              masterProfileId: matchProfileId2,
              masterWrapperId: null,
              masterProfileType: 'MATCH_PROFILE',
              detailProfileId: actionProfileId,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 0,
              reactTo: 'MATCH',
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  // Nested matches: matchProfileId1 -> for matches -> matchProfileId2 -> for matches ->
  // matchProfileId3 -> for matches -> actionProfileId1 and actionProfileId2 (parallel)
  createJobProfileWithLinkedTripleNestedMatchAndTwoActionProfilesViaApi: (
    profileName,
    matchProfileId1,
    matchProfileId2,
    matchProfileId3,
    actionProfileId1,
    actionProfileId2,
  ) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            name: profileName,
            dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: matchProfileId1,
              detailWrapperId: null,
              detailProfileType: 'MATCH_PROFILE',
              order: 0,
            },
            {
              masterProfileId: matchProfileId1,
              masterWrapperId: null,
              masterProfileType: 'MATCH_PROFILE',
              detailProfileId: matchProfileId2,
              detailWrapperId: null,
              detailProfileType: 'MATCH_PROFILE',
              order: 0,
              reactTo: 'MATCH',
            },
            {
              masterProfileId: matchProfileId2,
              masterWrapperId: null,
              masterProfileType: 'MATCH_PROFILE',
              detailProfileId: matchProfileId3,
              detailWrapperId: null,
              detailProfileType: 'MATCH_PROFILE',
              order: 0,
              reactTo: 'MATCH',
            },
            {
              masterProfileId: matchProfileId3,
              masterWrapperId: null,
              masterProfileType: 'MATCH_PROFILE',
              detailProfileId: actionProfileId1,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 0,
              reactTo: 'MATCH',
            },
            {
              masterProfileId: matchProfileId3,
              masterWrapperId: null,
              masterProfileType: 'MATCH_PROFILE',
              detailProfileId: actionProfileId2,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 1,
              reactTo: 'MATCH',
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  createJobProfileWithLinkedMatchAndActionProfileAndNonMatchActionProfileViaApi: (
    profileName,
    matchProfileId,
    actionProfileIdForMatches,
    actionProfileIdForNonMatches,
  ) => {
    const matchIds = [].concat(actionProfileIdForMatches ?? []).filter(Boolean);
    const nonMatchIds = [].concat(actionProfileIdForNonMatches ?? []).filter(Boolean);

    const matchRelations = matchIds.map((id, index) => ({
      masterProfileId: matchProfileId,
      masterWrapperId: null,
      masterProfileType: 'MATCH_PROFILE',
      detailProfileId: id,
      detailWrapperId: null,
      detailProfileType: 'ACTION_PROFILE',
      order: index,
      reactTo: 'MATCH',
    }));

    const nonMatchRelations = nonMatchIds.map((id, index) => ({
      masterProfileId: matchProfileId,
      masterWrapperId: null,
      masterProfileType: 'MATCH_PROFILE',
      detailProfileId: id,
      detailWrapperId: null,
      detailProfileType: 'ACTION_PROFILE',
      order: index,
      reactTo: 'NON_MATCH',
    }));

    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            name: profileName,
            dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: matchProfileId,
              detailWrapperId: null,
              detailProfileType: 'MATCH_PROFILE',
              order: 0,
            },
            ...matchRelations,
            ...nonMatchRelations,
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  createJobProfileWithLinkedThreeActionProfilesViaApi: (
    profile,
    actionProfileId1,
    actionProfileId2,
    actionProfileId3,
  ) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            dataType: 'MARC',
            name: profile.name,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId1,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 0,
            },
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId2,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 1,
            },
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId3,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 2,
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  createJobProfileWithLinkedFourActionProfilesViaApi: (
    profile,
    actionProfileId1,
    actionProfileId2,
    actionProfileId3,
    actionProfileId4,
  ) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            dataType: 'MARC',
            name: profile.name,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId1,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 0,
            },
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId2,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 1,
            },
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId3,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 2,
            },
            {
              masterProfileId: null,
              masterWrapperId: null,
              masterProfileType: 'JOB_PROFILE',
              detailProfileId: actionProfileId4,
              detailWrapperId: null,
              detailProfileType: 'ACTION_PROFILE',
              order: 3,
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  createJobProfileWithLinkedMatchProfileViaApi: (nameProfile, matchProfileId) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/jobProfiles',
        body: {
          profile: {
            name: nameProfile,
            dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterProfileType: PROFILE_TYPE_NAMES.JOB_PROFILE,
              detailProfileId: matchProfileId,
              detailProfileType: PROFILE_TYPE_NAMES.MATCH_PROFILE,
              order: 0,
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then((responce) => {
        return responce.body.id;
      });
  },

  unlinkProfile: (number, profileName) => {
    waitLoading();
    cy.get('[id*="branch-ROOT-MATCH-MATCH-MATCH-editable"]')
      .eq(number)
      .find('button[icon="unlink"]')
      .click();
    cy.wait(1500);
    cy.do(unlinkJobProfileModal.find(unlinkButton).click());
    cy.get('[id*="accordion-match-ROOT-MATCH-MATCH-editable"]')
      .eq(number)
      .should('not.contain.text', profileName);
  },

  checkCalloutMessage: (message) => {
    cy.expect(Callout({ textContent: including(message) }).exists());
    cy.do(Callout().find(calloutCloseButton).click());
  },

  checkPreviouslyPopulatedDataIsDisplayed: (profile, actionProfileName) => {
    cy.expect([
      nameField.has({ value: profile.profileName }),
      dataTypeSelect.has({ value: profile.acceptedType }),
      overviewAccordion.find(HTML(including(actionProfileName))).exists(),
    ]);
  },
};
