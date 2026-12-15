import { including } from '@interactors/html';
import {
  Button,
  Callout,
  Option,
  Pane,
  Section,
  Select,
  TextField,
  Modal,
} from '../../../../../../interactors';
import {
  ACTION_NAMES_IN_ACTION_PROFILE,
  FOLIO_RECORD_TYPE,
  PROFILE_TYPE_NAMES,
} from '../../../../constants';
import SelectMappingProfile from '../modals/selectProfileModal';

const nameField = TextField({ name: 'profile.name' });
const actionSelect = Select({ name: 'profile.action' });
const recordTypeselect = Select({ name: 'profile.folioRecord' });
const profileLinkSection = Section({ id: 'actionProfileFormAssociatedMappingProfileAccordion' });
const profileLinkButton = Button('Link Profile');
const newActionProfile = Pane('New action profile');
const closeButton = Button('Close');

const action = ACTION_NAMES_IN_ACTION_PROFILE.CREATE;

const defaultActionProfile = {
  name: 'autotest action profile',
  typeValue: FOLIO_RECORD_TYPE.INSTANCE,
};
const clickLinkProfileButton = () => {
  cy.do(profileLinkButton.click());
};

export default {
  clickLinkProfileButton,
  fill: (specialActionProfile = defaultActionProfile) => {
    cy.do([
      nameField.fillIn(specialActionProfile.name),
      actionSelect.choose(specialActionProfile.action || ACTION_NAMES_IN_ACTION_PROFILE.CREATE),
      recordTypeselect.choose(
        specialActionProfile.typeValue || FOLIO_RECORD_TYPE.MARCBIBLIOGRAPHIC,
      ),
    ]);
  },

  fillName: (profileName = defaultActionProfile.name) => cy.do(nameField.fillIn(profileName)),
  chooseRecordType: (profileRecordType = defaultActionProfile.typeValue) =>
    cy.do(recordTypeselect.choose(profileRecordType)),
  chooseAction: (profileAction = action) => cy.do(actionSelect.choose(profileAction)),

  verifyActionOptions(options) {
    cy.do(actionSelect.click());
    options.forEach((option) => {
      cy.expect(actionSelect.has({ allOptionsText: including(option) }));
    });
  },

  verifyActionOptionSelected(option) {
    cy.expect(actionSelect.has({ checkedOptionText: option }));
  },

  saveProfile: () => {
    cy.wait(1000);
    cy.do(Button('Save as profile & Close').click());
  },

  // isSaved = false: the save is expected to be rejected (the form stays open with an error callout)
  linkMappingProfile: (specialMappingProfileName, { isSaved = true } = {}) => {
    clickLinkProfileButton();
    SelectMappingProfile.waitLoading();
    SelectMappingProfile.searchProfile(specialMappingProfileName);
    cy.wait(1000);
    SelectMappingProfile.selectProfile(specialMappingProfileName);
    cy.wait(1000);
    cy.expect(profileLinkSection.find(profileLinkButton).has({ disabled: true }));
    cy.do(Button('Save as profile & Close').click());
    if (isSaved) {
      cy.wait(1000);
      cy.expect(Pane('Action profiles').find(Button('Actions')).exists());
    }
  },

  createActionProfileViaApi: (profile, mappingProfileId) => {
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'data-import-profiles/actionProfiles',
        body: {
          profile: {
            name: profile.name,
            action: profile.action,
            folioRecord: profile.folioRecordType,
          },
          addedRelations: [
            {
              masterProfileId: null,
              masterProfileType: PROFILE_TYPE_NAMES.ACTION_PROFILE,
              detailProfileId: mappingProfileId,
              detailProfileType: PROFILE_TYPE_NAMES.MAPPING_PROFILE,
            },
          ],
          deletedRelations: [],
        },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ response }) => {
        return response;
      });
  },

  verifyPreviouslyCreatedDataIsDisplayed: (profile) => {
    cy.expect([
      Pane('New action profile').exists(),
      nameField.has({ value: profile.name }),
      actionSelect.has({ content: including(profile.action) }),
      recordTypeselect.has({ content: including(profile.typeValue) }),
    ]);
  },

  verifyPreviouslyPopulatedDataIsDisplayed(profile) {
    this.verifyPreviouslyCreatedDataIsDisplayed(profile);
    cy.expect(profileLinkSection.find(profileLinkButton).has({ disabled: true }));
  },

  verifyCalloutMessage: (message) => {
    cy.expect(
      Callout({
        textContent: including(message),
      }).exists(),
    );
  },

  verifyNewActionProfileExists: () => {
    cy.expect(newActionProfile.exists());
  },

  verifyFOLIORecordTypeOptionExists(type) {
    cy.expect(recordTypeselect.find(Option(type)).exists());
  },

  verifyFolioRecordTypeOptions: (options) => {
    options.forEach((option) => {
      cy.expect(recordTypeselect.has({ allOptionsText: including(option) }));
    });
  },

  verifyFolioRecordTypeOptionsDoesNotContainText: (text) => {
    cy.wait(1000);
    cy.then(() => recordTypeselect.allOptionsText()).then((arrayOfOptions) => {
      const hasText = arrayOfOptions.some((option) => option.includes(text));
      expect(hasText, `Some of the "FOLIO record type" options contain text "${text}"`).to.equal(
        false,
      );
    });
  },

  verifySelectedFolioRecordType(option) {
    cy.wait(1000);
    cy.expect(recordTypeselect.has({ content: including(option) }));
  },

  clickClose: () => cy.do(closeButton.click()),

  closeProfileWithoutSaving: () => {
    cy.do(closeButton.click());
    cy.expect(
      Modal('Are you sure?')
        .find(Button('Close without saving'))
        .has({ visible: true, disabled: false }),
    );
    cy.do(Modal('Are you sure?').find(Button('Close without saving')).click());
    cy.expect(newActionProfile.absent());
  },
};
