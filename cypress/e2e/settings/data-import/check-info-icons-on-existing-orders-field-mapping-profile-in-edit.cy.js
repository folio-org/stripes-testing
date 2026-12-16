import {
  ACQUISITION_METHOD_NAMES,
  FOLIO_RECORD_TYPE,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_LINE_ACCORDION_NAMES,
  ORDER_MAPPING_PROFILE_INFO_MESSAGES,
  ORDER_STATUSES,
  VENDOR_NAMES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import FieldMappingProfileEditForm from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileEditForm';
import FieldMappingProfileView from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import FieldMappingProfiles from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    let user;
    const mappingProfile = {
      name: `AT_C367954_MappingProfile_${getRandomPostfix()}`,
      incomingRecordType: FOLIO_RECORD_TYPE.MARCBIBLIOGRAPHIC,
      typeValue: FOLIO_RECORD_TYPE.ORDER,
      orderStatus: ORDER_STATUSES.PENDING,
      vendor: VENDOR_NAMES.GOBI,
      title: '245$a',
      acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
      orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
      currency: 'USD',
      receivingWorkflow: 'Synchronized',
      physicalUnitPrice: '"20"',
      quantityPhysical: '"1"',
    };

    const verifyInfoIcons = (accordionName) => {
      ORDER_MAPPING_PROFILE_INFO_MESSAGES[accordionName].forEach(({ field, message }) => {
        NewFieldMappingProfile.verifyInfoIconClickable(accordionName, field, message);
      });
    };

    before('Create mapping profile as admin, create test user and login', () => {
      cy.loginAsAdmin({
        path: SettingsMenu.mappingProfilePath,
        waiter: FieldMappingProfiles.waitLoading,
      });
      FieldMappingProfiles.openNewMappingProfileForm();
      NewFieldMappingProfile.fillOrderMappingProfile(mappingProfile);
      NewFieldMappingProfile.save();
      FieldMappingProfileView.verifyMappingProfileOpened();
      FieldMappingProfileView.closeViewMode(mappingProfile.name);
      FieldMappingProfiles.waitLoading();
      cy.logout();

      cy.getAdminToken();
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
      FieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
    });

    it(
      'C367954 Orders field mapping profile: Check info icons and their text on existing field mapping profile that is being edited (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C367954'] },
      () => {
        // Step 1: Open the existing field mapping profile and click "Actions" -> "Edit"
        FieldMappingProfiles.search(mappingProfile.name);
        FieldMappingProfiles.selectMappingProfileFromList(mappingProfile.name);
        FieldMappingProfileView.verifyMappingProfileOpened();
        cy.wait(1000); // wait for the screen to be fully loaded before clicking "Edit"
        FieldMappingProfileView.edit();
        FieldMappingProfileEditForm.verifyScreenName(mappingProfile.name);

        // Step 2: Check "Cost details" accordion
        verifyInfoIcons(ORDER_LINE_ACCORDION_NAMES.COST_DETAILS);

        // Step 3: Click "Add fund distribution" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION,
          'Add fund distribution',
          ['Fund ID', 'Expense class', 'Value', 'Type'],
        );

        // Step 4: Check "Fund distribution" accordion
        verifyInfoIcons(ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION);

        // Step 5: Click "Add location" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.LOCATION,
          'Add location',
          ['Name (code)', 'Quantity physical', 'Quantity electronic'],
        );

        // Step 6: Check "Location" accordion
        verifyInfoIcons(ORDER_LINE_ACCORDION_NAMES.LOCATION);

        // Step 7: Check "Physical resource details" accordion
        verifyInfoIcons(ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS);

        // Step 8: Check "E-resources details" accordion
        verifyInfoIcons(ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS);
      },
    );
  });
});
