import {
  FOLIO_RECORD_TYPE,
  ITEM_MAPPING_PROFILE_ACCORDION_NAMES,
  ITEM_MAPPING_PROFILE_INFO_MESSAGES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_LINE_ACCORDION_NAMES,
  ORDER_MAPPING_PROFILE_INFO_MESSAGES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import FieldMappingProfileEditForm from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileEditForm';
import FieldMappingProfiles from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    let user;
    const mappingProfileName = `AT_C367953_MappingProfile_${getRandomPostfix()}`;

    const verifyInfoIcons = (accordionName, infoMessages) => {
      infoMessages[accordionName].forEach(({ field, message }) => {
        NewFieldMappingProfile.verifyInfoIconClickable(accordionName, field, message);
      });
    };

    before('Create test user and login', () => {
      cy.createTempUser([Permissions.settingsDataImportEnabled.gui]).then((userProperties) => {
        user = userProperties;

        cy.login(user.username, user.password, {
          path: SettingsMenu.mappingProfilePath,
          waiter: FieldMappingProfiles.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user.userId);
    });

    it(
      'C367953 Field mapping profile: Check info icons when creating field mapping profile for Orders (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C367953'] },
      () => {
        // Step 1: Open "New field mapping profile" page
        FieldMappingProfiles.openNewMappingProfileForm();
        NewFieldMappingProfile.waitLoading();

        // Step 2: Populate Name, Incoming record type, FOLIO record type and Order format
        NewFieldMappingProfile.addName(mappingProfileName);
        NewFieldMappingProfile.addIncomingRecordType(FOLIO_RECORD_TYPE.MARCBIBLIOGRAPHIC);
        NewFieldMappingProfile.addFolioRecordType(FOLIO_RECORD_TYPE.ORDER);
        NewFieldMappingProfile.fillOrderFormat(`"${ORDER_FORMAT_NAMES_IN_PROFILE.PE_MIX}"`);

        // Step 3: Check "Cost details" accordion
        verifyInfoIcons(
          ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          ORDER_MAPPING_PROFILE_INFO_MESSAGES,
        );

        // Step 4: Click "Add fund distribution" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION,
          'Add fund distribution',
          ['Fund ID', 'Expense class', 'Value', 'Type'],
        );

        // Step 5: Check "Fund distribution" accordion
        verifyInfoIcons(
          ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION,
          ORDER_MAPPING_PROFILE_INFO_MESSAGES,
        );

        // Step 6: Click "Add location" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.LOCATION,
          'Add location',
          ['Name (code)', 'Quantity physical', 'Quantity electronic'],
        );

        // Step 7: Check "Location" accordion
        verifyInfoIcons(ORDER_LINE_ACCORDION_NAMES.LOCATION, ORDER_MAPPING_PROFILE_INFO_MESSAGES);

        // Step 8: Check "Physical resource details" accordion
        verifyInfoIcons(
          ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
          ORDER_MAPPING_PROFILE_INFO_MESSAGES,
        );

        // Step 9: Check "E-resources details" accordion
        verifyInfoIcons(
          ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
          ORDER_MAPPING_PROFILE_INFO_MESSAGES,
        );

        // Step 10: Change FOLIO record type to "Item"
        NewFieldMappingProfile.addFolioRecordType(FOLIO_RECORD_TYPE.ITEM);
        FieldMappingProfileEditForm.verifyFormView({ type: 'ITEM' });

        // Step 11: Check "Item data" accordion
        verifyInfoIcons(
          ITEM_MAPPING_PROFILE_ACCORDION_NAMES.ITEM_DATA,
          ITEM_MAPPING_PROFILE_INFO_MESSAGES,
        );

        // Step 12: Check "Loan and availability" accordion
        verifyInfoIcons(
          ITEM_MAPPING_PROFILE_ACCORDION_NAMES.LOAN_AND_AVAILABILITY,
          ITEM_MAPPING_PROFILE_INFO_MESSAGES,
        );
      },
    );
  });
});
