import { FOLIO_RECORD_TYPE, ITEM_STATUS_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import { FieldMappingProfiles as SettingsFieldMappingProfiles } from '../../../support/fragments/settings/dataImport';
import FieldMappingProfileView from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    const randomPostfix = getRandomPostfix();
    const staffOnlyOption = 'Mark for all affected records';
    const holdingsProfile = {
      name: `AT_C343271_HoldingsMappingProfile_${randomPostfix}`,
      typeValue: FOLIO_RECORD_TYPE.HOLDINGS,
    };
    const itemProfile = {
      name: `AT_C343271_ItemMappingProfile_${randomPostfix}`,
      typeValue: FOLIO_RECORD_TYPE.ITEM,
    };
    const testData = {};

    before('Create user and login', () => {
      cy.getAdminToken();
      // The required fields of the Item profile, which the case doesn't fill in (the "Staff only"
      // fields must be the only ones which are not filled in)
      cy.getMaterialTypes({ limit: 1, query: 'source<>local' }).then((materialType) => {
        testData.materialTypeName = materialType.name;
      });
      cy.getLoanTypes({ limit: 1 }).then((loanTypes) => {
        testData.loanTypeName = loanTypes[0].name;
      });

      cy.createTempUser([
        Permissions.moduleDataImportEnabled.gui,
        Permissions.settingsDataImportEnabled.gui,
      ]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: SettingsMenu.mappingProfilePath,
          waiter: SettingsFieldMappingProfiles.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false).then(() => {
        Users.deleteViaApi(testData.user.userId);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(holdingsProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(itemProfile.name);
      });
    });

    it(
      'C343271 Check validation of "staff only" portion of Holdings and Item Notes in the Field mapping profiles (promin)',
      { tags: ['edgeCases', 'promin', 'C343271'] },
      () => {
        // Step 1: Settings > Data import > Field mapping profiles - the profiles are listed
        SettingsFieldMappingProfiles.checkListOfExistingProfilesIsDisplayed();

        // Step 2: Actions > New field mapping profile - the form is opened
        SettingsFieldMappingProfiles.clickCreateNewFieldMappingProfile();

        // Steps 3-4: the Holdings profile; a holdings note ("Add these to existing", the note
        // type, the note) without "Staff only"
        NewFieldMappingProfile.fillSummaryInMappingProfile(holdingsProfile);
        NewFieldMappingProfile.addHoldingsNotes('"Binding"', 'test');
        NewFieldMappingProfile.selectNoteAction('holdingsNotes');

        // Step 5: Save - the profile is not saved, "Staff only" is required
        NewFieldMappingProfile.save();
        NewFieldMappingProfile.verifyStaffOnlyRequired('holdingsNotes');
        SettingsFieldMappingProfiles.checkNewMappingProfileFormIsOpened();

        // Step 6: "Staff only" is selected, Save - the profile is saved and listed
        NewFieldMappingProfile.selectStaffOnly('holdingsNotes', staffOnlyOption);
        NewFieldMappingProfile.save();
        FieldMappingProfileView.closeViewMode(holdingsProfile.name);
        SettingsFieldMappingProfiles.checkListOfExistingProfilesIsDisplayed();

        // Steps 7-8: the new profile for Item
        SettingsFieldMappingProfiles.clickCreateNewFieldMappingProfile();
        NewFieldMappingProfile.fillSummaryInMappingProfile(itemProfile);
        NewFieldMappingProfile.fillMaterialType(`"${testData.materialTypeName}"`);
        NewFieldMappingProfile.fillPermanentLoanType(testData.loanTypeName);
        NewFieldMappingProfile.fillStatus(`"${ITEM_STATUS_NAMES.AVAILABLE}"`);

        // Step 9: an item note without "Staff only"
        NewFieldMappingProfile.addItemNotes('"Note"', '"test"');
        NewFieldMappingProfile.selectNoteAction('itemNotes');

        // Step 10: a check in / check out note without "Staff only"
        NewFieldMappingProfile.addCheckInCheckOutNote('"Check in note"', '"test"');
        NewFieldMappingProfile.selectNoteAction('checkInCheckOutNotes');

        // Step 11: Save - the profile is not saved, "Staff only" of the item note is required
        NewFieldMappingProfile.save();
        NewFieldMappingProfile.verifyStaffOnlyRequired('itemNotes');
        SettingsFieldMappingProfiles.checkNewMappingProfileFormIsOpened();

        // Step 12: "Staff only" of the item note is selected, Save - the profile is not saved,
        // "Staff only" of the check in / check out note is required
        NewFieldMappingProfile.selectStaffOnly('itemNotes', staffOnlyOption);
        NewFieldMappingProfile.save();
        NewFieldMappingProfile.verifyStaffOnlyRequired('checkInCheckOutNotes');
        SettingsFieldMappingProfiles.checkNewMappingProfileFormIsOpened();

        // Step 13: "Staff only" of the check in / check out note is selected, Save - the profile
        // is saved (its view is opened) - closed, the profile is listed
        NewFieldMappingProfile.selectStaffOnly('checkInCheckOutNotes', staffOnlyOption);
        NewFieldMappingProfile.save();
        FieldMappingProfileView.closeViewMode(itemProfile.name);
        SettingsFieldMappingProfiles.checkListOfExistingProfilesIsDisplayed();

        // Both profiles are listed (searched at the end: a search while another profile is being
        // filled in changes the page and the "unsaved changes" confirmation interrupts the form).
        // The single-result search opens the profile full screen, so it is closed before the next
        [holdingsProfile, itemProfile].forEach(({ name }) => {
          SettingsFieldMappingProfiles.checkMappingProfilePresented(name);
        });
      },
    );
  });
});
