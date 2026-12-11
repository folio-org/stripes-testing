import { APPLICATION_NAMES, EXISTING_RECORD_NAMES } from '../../../support/constants';
import { MatchProfiles as SettingsMatchProfiles } from '../../../support/fragments/settings/dataImport';
import MatchProfileView from '../../../support/fragments/settings/dataImport/matchProfiles/matchProfileView';
import NewMatchProfile from '../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../support/fragments/settings/dataImport/settingsDataImport';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    const postfix = getRandomPostfix();
    // tags are tenant-wide data: own unique tags (lower case, as the tags are stored)
    const existingTags = ['a', 'b'].map((letter) => `at_c2338_tag_${letter}_${postfix}`);
    const newTag = `at_c2338_tag_new_${postfix}`;
    const [firstTag, secondTag] = existingTags;
    const calloutMessage = 'New tag created';
    const matchProfile = {
      profileName: `AT_C2338_MatchProfile_${postfix}`,
      incomingRecordFields: { field: '001', in1: '', in2: '', subfield: '' },
      existingRecordFields: { field: '001', in1: '', in2: '', subfield: '' },
      recordType: EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
    };

    const deleteOwnTagsViaApi = () => {
      [...existingTags, newTag].forEach((label) => {
        cy.getTagsApi({ query: `label=="${label}"` }).then(({ body }) => {
          (body.tags || []).forEach(({ id }) => cy.deleteTagApi(id, true));
        });
      });
    };

    before('Create test data and login', () => {
      cy.getAdminToken();
      existingTags.forEach((label) => cy.createTagApi({ label, description: label }));
      NewMatchProfile.createMatchProfileWithIncomingAndExistingRecordsViaApi(matchProfile);
      cy.loginAsAdmin();
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      SettingsMatchProfiles.deleteMatchProfileByNameViaApi(matchProfile.profileName);
      deleteOwnTagsViaApi();
    });

    it(
      'C2338 Add tags to a match profile, then remove some (promin)',
      { tags: ['edgeCases', 'promin', 'C2338'] },
      () => {
        // Step 1: Settings > Data import > Match profiles
        TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.SETTINGS);
        SettingsDataImport.goToSettingsDataImport();
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.MATCH_PROFILES);

        // Step 2: open the match profile - its details pane opens next to the list
        SettingsMatchProfiles.search(matchProfile.profileName);
        SettingsMatchProfiles.selectMatchProfileFromList(matchProfile.profileName);
        MatchProfileView.verifyMatchProfileOpened();
        // the profile is loaded (a tag saved before that is sent without the profile data)
        MatchProfileView.verifyMatchProfileTitleName(matchProfile.profileName);

        // Step 3: select tags from the dropdown - they are in the details pane and in the list
        MatchProfileView.openTagsAccordion();
        MatchProfileView.addExistingTag(firstTag);
        MatchProfileView.addExistingTag(secondTag);
        MatchProfileView.verifyAssignedTags(existingTags);
        SettingsMatchProfiles.verifyProfileTagsInList(matchProfile.profileName, {
          present: existingTags,
        });
        // the selected tags are highlighted in the dropdown
        MatchProfileView.verifyTagOptionsSelectedInDropdown({ selected: existingTags });

        // Step 4: a tag that is not in the list - "Add tag for: ..." - a banner confirms it
        MatchProfileView.addNewTag(newTag);
        InteractorsTools.checkCalloutMessage(calloutMessage);
        MatchProfileView.verifyAssignedTags([...existingTags, newTag]);
        SettingsMatchProfiles.verifyProfileTagsInList(matchProfile.profileName, {
          present: [...existingTags, newTag],
        });

        // Step 5: remove a tag - it is gone from the dropdown field and from the list column
        MatchProfileView.removeTag(firstTag);
        MatchProfileView.verifyAssignedTags([secondTag, newTag]);
        MatchProfileView.verifyTagIsAbsent(firstTag);
        SettingsMatchProfiles.verifyProfileTagsInList(matchProfile.profileName, {
          present: [secondTag, newTag],
          absent: [firstTag],
        });
      },
    );
  });
});
