import { FOLIO_RECORD_TYPE } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import { FieldMappingProfiles as SettingsFieldMappingProfiles } from '../../../support/fragments/settings/dataImport';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';

describe('Data Import', () => {
  describe('Settings', () => {
    const testData = {};

    before('Create user and login', () => {
      cy.getAdminToken();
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
      });
    });

    it(
      'C343281 UIDATIMP-887 bug: error screen when changing record types in field mapping profiles (promin)',
      { tags: ['edgeCases', 'promin', 'C343281'] },
      () => {
        // Step 1: Settings > Data import > Field mapping profiles - the profiles are listed
        SettingsFieldMappingProfiles.checkListOfExistingProfilesIsDisplayed();

        // Step 2: Actions > New field mapping profile - the form is opened
        SettingsFieldMappingProfiles.clickCreateNewFieldMappingProfile();
        SettingsFieldMappingProfiles.checkNewMappingProfileFormIsOpened();

        // Steps 3-5: FOLIO record type Instance -> Holdings -> Item: the mapping details of the
        // selected type are displayed, no error screen
        [FOLIO_RECORD_TYPE.INSTANCE, FOLIO_RECORD_TYPE.HOLDINGS, FOLIO_RECORD_TYPE.ITEM].forEach(
          (recordType) => {
            NewFieldMappingProfile.addFolioRecordType(recordType);
            NewFieldMappingProfile.verifyMappingDetailsOfRecordType(recordType);
          },
        );

        // Step 6: Close the form without saving - the list of profiles is displayed
        NewFieldMappingProfile.clickClose();
        NewFieldMappingProfile.confirmCloseWithoutSaving();
        SettingsFieldMappingProfiles.checkListOfExistingProfilesIsDisplayed();
      },
    );
  });
});
