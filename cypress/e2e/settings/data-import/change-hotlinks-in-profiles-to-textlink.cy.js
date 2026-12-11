import { APPLICATION_NAMES, EXISTING_RECORD_NAMES } from '../../../support/constants';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
  MatchProfiles as SettingsMatchProfiles,
} from '../../../support/fragments/settings/dataImport';
import ActionProfileView from '../../../support/fragments/settings/dataImport/actionProfiles/actionProfileView';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import FieldMappingProfileView from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import MatchProfileView from '../../../support/fragments/settings/dataImport/matchProfiles/matchProfileView';
import NewMatchProfile from '../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../support/fragments/settings/dataImport/settingsDataImport';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    const postfix = getRandomPostfix();
    // Precondition: the profiles are linked, so each details pane has associated profiles
    const mappingProfile = { name: `AT_C353990_MappingProfile_${postfix}` };
    const actionProfile = {
      name: `AT_C353990_ActionProfile_${postfix}`,
      action: 'CREATE',
      folioRecordType: EXISTING_RECORD_NAMES.INSTANCE,
    };
    const matchProfile = {
      profileName: `AT_C353990_MatchProfile_${postfix}`,
      incomingRecordFields: { field: '001', in1: '', in2: '', subfield: '' },
      existingRecordFields: { field: '001', in1: '', in2: '', subfield: '' },
      recordType: EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
    };
    const jobProfileName = `AT_C353990_JobProfile_${postfix}`;

    before('Create test data and login', () => {
      cy.getAdminToken();
      NewFieldMappingProfile.createInstanceMappingProfileViaApi(mappingProfile).then(
        (mappingProfileResponse) => {
          NewActionProfile.createActionProfileViaApi(
            actionProfile,
            mappingProfileResponse.body.id,
          ).then((actionProfileResponse) => {
            NewMatchProfile.createMatchProfileWithIncomingAndExistingRecordsViaApi(
              matchProfile,
            ).then((matchProfileResponse) => {
              NewJobProfile.createJobProfileWithLinkedMatchAndActionProfilesViaApi(
                jobProfileName,
                matchProfileResponse.body.id,
                actionProfileResponse.body.id,
              );
            });
          });
        },
      );
      // Precondition: the user is authorized with all permissions
      cy.loginAsAdmin();
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfileName);
      SettingsMatchProfiles.deleteMatchProfileByNameViaApi(matchProfile.profileName);
      SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
      SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
    });

    it(
      'C353990 Check: Change hotlinks in Match, Action, Field mapping profiles to textLink, in Settings/Data import (promin)',
      { tags: ['edgeCases', 'promin', 'C353990'] },
      () => {
        // Step 1: Go to the Settings app
        TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.SETTINGS);
        SettingsDataImport.goToSettingsDataImport();

        // Steps 2-3: Match profiles - the "Name" cells are normal text; in the details pane the
        // link from "Associated job profiles" is a textLink (normal text, underlined)
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.MATCH_PROFILES);
        SettingsMatchProfiles.search(matchProfile.profileName);
        SettingsMatchProfiles.verifyProfileNameIsNormalText(matchProfile.profileName);
        SettingsMatchProfiles.selectMatchProfileFromList(matchProfile.profileName);
        MatchProfileView.verifyMatchProfileOpened();
        MatchProfileView.verifyAssociatedJobProfileIsTextLink(jobProfileName);

        // Steps 4-5: Action profiles - the same for "Associated field mapping profile" and
        // "Associated job profiles"
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
        SettingsActionProfiles.search(actionProfile.name);
        SettingsActionProfiles.verifyProfileNameIsNormalText(actionProfile.name);
        SettingsActionProfiles.selectActionProfileFromList(actionProfile.name);
        SettingsActionProfiles.verifyActionProfileOpened();
        ActionProfileView.verifyAssociatedMappingProfileIsTextLink(mappingProfile.name);
        ActionProfileView.verifyAssociatedJobProfileIsTextLink(jobProfileName);

        // Steps 6-7: Field mapping profiles - the same for "Associated action profiles"
        // (the details of a field mapping profile are shown in the full-screen view)
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.FIELD_MAPPING_PROFILES);
        SettingsFieldMappingProfiles.search(mappingProfile.name);
        SettingsFieldMappingProfiles.verifyProfileNameIsNormalText(mappingProfile.name);
        SettingsFieldMappingProfiles.selectMappingProfileFromList(mappingProfile.name);
        FieldMappingProfileView.verifyAssociatedActionProfileIsTextLink(actionProfile.name);
      },
    );
  });
});
