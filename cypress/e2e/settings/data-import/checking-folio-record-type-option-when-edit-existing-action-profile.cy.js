import {
  ACTION_NAMES_IN_ACTION_PROFILE,
  EXISTING_RECORD_NAMES,
  FOLIO_RECORD_TYPE,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import { ActionProfiles as SettingsActionProfiles } from '../../../support/fragments/settings/dataImport';
import ActionProfileEdit from '../../../support/fragments/settings/dataImport/actionProfiles/actionProfileEdit';
import ActionProfileEditForm from '../../../support/fragments/settings/dataImport/actionProfiles/actionProfileEditForm';
import ActionProfileView from '../../../support/fragments/settings/dataImport/actionProfiles/actionProfileView';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    const { CREATE, MODIFY, UPDATE } = ACTION_NAMES_IN_ACTION_PROFILE;
    // The action profile of the case: the "Create" action, the "Instance" FOLIO record type
    const actionProfile = {
      profile: {
        name: `AT_C358983_ActionProfile_${getRandomPostfix()}`,
        action: 'CREATE',
        folioRecord: EXISTING_RECORD_NAMES.INSTANCE,
      },
      addedRelations: [],
      deletedRelations: [],
    };
    const testData = {};

    // The record types which can be both created and updated: each action can be selected
    const verifyRecordTypeWithCreateAndUpdate = (recordType) => {
      ActionProfileEdit.changeRecordType(recordType);
      ActionProfileEdit.verifyRecordTypeSelected(recordType);
      ActionProfileEdit.verifyActionOptions([CREATE, UPDATE]);
      [UPDATE, CREATE].forEach((action) => {
        ActionProfileEdit.changeAction(action);
        ActionProfileEdit.verifyActionSelected(action);
      });
    };

    before('Create user, action profile and login', () => {
      cy.getAdminToken();
      SettingsActionProfiles.createActionProfileViaApi(actionProfile);
      cy.createTempUser([Permissions.settingsDataImportEnabled.gui]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: SettingsMenu.actionProfilePath,
          waiter: SettingsActionProfiles.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false).then(() => {
        Users.deleteViaApi(testData.user.userId);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.profile.name);
      });
    });

    it(
      'C358983 Checking "FOLIO record type" option when edit an existing action profile (promin)',
      { tags: ['edgeCases', 'promin', 'C358983'] },
      () => {
        // Step 1: Settings > Data import > Action profiles - the profiles are listed
        SettingsActionProfiles.checkListOfExistingProfilesIsDisplayed();

        // Step 2: the action profile with the "Create" action and the Instance record type
        // is opened in the 4th pane
        SettingsActionProfiles.search(actionProfile.profile.name);
        SettingsActionProfiles.selectActionProfileFromList(actionProfile.profile.name);
        ActionProfileView.verifyActionProfileTitleName(actionProfile.profile.name);
        cy.wait(2000);

        // Step 3: Actions > Edit - the edit form is opened, the Instance record type is selected
        ActionProfileView.edit();
        ActionProfileEdit.verifyScreenName(actionProfile.profile.name);
        ActionProfileEdit.changeRecordType(FOLIO_RECORD_TYPE.INSTANCE);
        ActionProfileEdit.verifyRecordTypeSelected(FOLIO_RECORD_TYPE.INSTANCE);

        // Steps 4-5: Instance - "Create" and "Update" are available and can be selected
        ActionProfileEdit.verifyActionOptions([CREATE, UPDATE]);
        [UPDATE, CREATE].forEach((action) => {
          ActionProfileEdit.changeAction(action);
          ActionProfileEdit.verifyActionSelected(action);
        });

        // Steps 6-7: Holdings - "Create" and "Update" are available and can be selected
        verifyRecordTypeWithCreateAndUpdate(FOLIO_RECORD_TYPE.HOLDINGS);

        // Steps 8-9: Item - "Create" and "Update" are available and can be selected; "Create" is
        // left selected, so the Invoice can be selected next
        verifyRecordTypeWithCreateAndUpdate(FOLIO_RECORD_TYPE.ITEM);

        // Step 10: Invoice - only "Create"
        ActionProfileEdit.changeRecordType(FOLIO_RECORD_TYPE.INVOICE);
        ActionProfileEdit.verifyRecordTypeSelected(FOLIO_RECORD_TYPE.INVOICE);
        ActionProfileEdit.verifyActionOptions([CREATE]);
        ActionProfileEdit.verifyActionOptionsAbsent([UPDATE, MODIFY]);

        // Not in the case: the record types depend on the selected action - with "Create" there
        // are no MARC records in the list, and the Invoice allows nothing but "Create". So the
        // Instance is selected back (it has "Update"), then the action is changed to "Update"
        ActionProfileEdit.changeRecordType(FOLIO_RECORD_TYPE.INSTANCE);
        ActionProfileEdit.verifyRecordTypeSelected(FOLIO_RECORD_TYPE.INSTANCE);
        ActionProfileEdit.changeAction(UPDATE);
        ActionProfileEdit.verifyActionSelected(UPDATE);

        // Step 11: MARC Bibliographic - "Modify" (the list has "Create" and "Update" as well)
        ActionProfileEdit.changeRecordType(FOLIO_RECORD_TYPE.MARCBIBLIOGRAPHIC);
        ActionProfileEdit.verifyRecordTypeSelected(FOLIO_RECORD_TYPE.MARCBIBLIOGRAPHIC);
        ActionProfileEdit.verifyActionOptions([MODIFY]);

        // Step 12: MARC Authority - only "Update"
        ActionProfileEdit.changeRecordType(FOLIO_RECORD_TYPE.MARCAUTHORITY);
        ActionProfileEdit.verifyRecordTypeSelected(FOLIO_RECORD_TYPE.MARCAUTHORITY);
        ActionProfileEdit.verifyActionOptions([UPDATE]);
        ActionProfileEdit.verifyActionOptionsAbsent([CREATE, MODIFY]);

        // Step 13: Close > Close without saving - the form is closed, nothing is saved
        ActionProfileEditForm.clickCloseButton({ closeWoSaving: true });
        ActionProfileView.verifyActionProfileOpened();
      },
    );
  });
});
