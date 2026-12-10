import {
  APPLICATION_NAMES,
  EXISTING_RECORD_NAMES,
  FOLIO_RECORD_TYPE,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import { MatchProfiles as SettingsMatchProfiles } from '../../../support/fragments/settings/dataImport';
import MatchProfileEdit from '../../../support/fragments/settings/dataImport/matchProfiles/matchProfileEditForm';
import MatchProfileView from '../../../support/fragments/settings/dataImport/matchProfiles/matchProfileView';
import MatchProfiles from '../../../support/fragments/settings/dataImport/matchProfiles/matchProfiles';
import NewMatchProfile from '../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../support/fragments/settings/dataImport/settingsDataImport';
import SettingsPane from '../../../support/fragments/settings/settingsPane';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    const incomingRecordType = FOLIO_RECORD_TYPE.MARCBIBLIOGRAPHIC;
    const matchProfile = {
      profileName: `AT_C367993_MatchProfile_${getRandomPostfix()}`,
      incomingRecordFields: {
        field: '924',
        in1: '*',
        in2: '*',
        subfield: 'a',
      },
      matchCriterion: 'Exactly matches',
      existingRecordType: EXISTING_RECORD_NAMES.INSTANCE,
      // Identifiers of the Instance which are not UUID/HRID: the one selected on creation and
      // the other one, selected on editing
      instanceOption: NewMatchProfile.optionsList.identifierOCLC,
    };
    const changedInstanceOption = NewMatchProfile.optionsList.systemControlNumber;
    const testData = {};

    before('Create user and login', () => {
      cy.getAdminToken();
      cy.createTempUser([Permissions.settingsDataImportEnabled.gui]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.settingsPath,
          waiter: SettingsPane.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false).then(() => {
        Users.deleteViaApi(testData.user.userId);
        SettingsMatchProfiles.deleteMatchProfileByNameViaApi(matchProfile.profileName);
      });
    });

    it(
      'C367993 Create and edit a match profile for an Instance non-UUID/HRID identifier type (promin)',
      { tags: ['edgeCases', 'promin', 'C367993'] },
      () => {
        // Step 1: Settings > Data import > Match profiles - the profiles are listed
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS, APPLICATION_NAMES.DATA_IMPORT);
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.MATCH_PROFILES);
        MatchProfiles.verifyListOfExistingProfilesIsDisplayed();

        // Step 2: Actions > New match profile - the form is opened
        MatchProfiles.clickCreateNewMatchProfile();

        // Step 3: the name, existing record = Instance, incoming 924 * * a, exactly matches,
        // the existing instance record field is an identifier
        NewMatchProfile.fillName(matchProfile.profileName);
        NewMatchProfile.selectExistingRecordType(matchProfile.existingRecordType);
        NewMatchProfile.verifyExistingRecordTypeIsSelected(matchProfile.existingRecordType);
        NewMatchProfile.fillIncomingRecordSections(matchProfile);
        NewMatchProfile.selectExistingRecordField(matchProfile.instanceOption);

        // Step 4: Save as profile & Close - the profile is created (callout), opened in the 4th
        // pane and found in the list
        MatchProfileEdit.clickSaveAndCloseButton({ profileCreated: true });
        MatchProfileView.verifyMatchProfileOpened();
        MatchProfileView.verifyMatchProfileWithFolioRecordValue(matchProfile, incomingRecordType);
        MatchProfiles.checkMatchProfilePresented(matchProfile.profileName);

        // Step 5: Actions > Edit - the editable form is opened
        MatchProfiles.selectMatchProfileFromList(matchProfile.profileName);
        MatchProfileView.edit();
        MatchProfileEdit.verifyScreenName(matchProfile.profileName);

        // Step 6: the existing instance record field is changed to another identifier
        MatchProfileEdit.changeExistingInstanceRecordField(changedInstanceOption);

        // Step 7: Save as profile & Close - the profile is updated (callout), the 4th pane shows
        // the new identifier
        MatchProfileEdit.clickSaveAndCloseButton({ profileCreated: false, profileUpdated: true });
        MatchProfileView.verifyExistingInstanceRecordField(changedInstanceOption);
      },
    );
  });
});
