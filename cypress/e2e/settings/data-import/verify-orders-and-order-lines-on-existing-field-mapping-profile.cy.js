import {
  EXISTING_RECORD_NAMES,
  FOLIO_RECORD_TYPE,
  INCOMING_RECORD_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_LINE_ACCORDION_NAMES,
  ORDER_LINE_INFORMATION_SUB_ACCORDIONS,
  ORDER_MAPPING_PROFILE_ACCORDION_NAMES,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import ActionProfiles from '../../../support/fragments/settings/dataImport/actionProfiles/actionProfiles';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import FieldMappingProfileView from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import FieldMappingProfiles from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    let user;
    const mappingProfileName = `AT_C365634_MappingProfile_${getRandomPostfix()}`;
    const actionProfile = {
      name: `AT_C365634_ActionProfile_${getRandomPostfix()}`,
      action: 'CREATE',
      folioRecordType: EXISTING_RECORD_NAMES.ORDER,
    };
    const orderLineDetailsAccordions = [
      ...ORDER_LINE_INFORMATION_SUB_ACCORDIONS,
      ORDER_LINE_ACCORDION_NAMES.DONOR_INFORMATION,
    ];

    before('Create test data and login', () => {
      cy.getAdminToken();
      const mappingProfile = FieldMappingProfiles.getDefaultMappingProfile({
        incomingRecordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
        existingRecordType: EXISTING_RECORD_NAMES.ORDER,
        mappingFieldsData: [
          { name: 'orderFormat', value: `"${ORDER_FORMAT_NAMES_IN_PROFILE.PE_MIX}"` },
        ],
        name: mappingProfileName,
      });
      FieldMappingProfiles.createMappingProfileViaApi(mappingProfile);
      NewActionProfile.createActionProfileViaApi(actionProfile, mappingProfile.profile.id);

      cy.createTempUser([]).then((userProperties) => {
        user = userProperties;
        cy.assignCapabilitiesToExistingUser(
          user.userId,
          [],
          [CapabilitySets.uiDataImportSettingsManage],
        );

        cy.login(user.username, user.password, {
          path: SettingsMenu.mappingProfilePath,
          waiter: FieldMappingProfiles.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user.userId);
      ActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
      FieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfileName);
    });

    it(
      'C365634 Orders field mapping profile: Verify Orders and Order Lines on existing field mapping profile (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C365634'] },
      () => {
        // Step 1: Open the existing field mapping profile and verify it can't be edited
        FieldMappingProfiles.search(mappingProfileName);
        FieldMappingProfiles.selectMappingProfileFromList(mappingProfileName);
        FieldMappingProfileView.verifyMappingProfileOpened();
        FieldMappingProfileView.verifyViewIsReadOnly();

        // Step 2: Check header
        FieldMappingProfileView.verifyHeaderIcon();
        FieldMappingProfileView.verifyProfileName(mappingProfileName);

        // Step 3: Click "Actions" button and check available options
        FieldMappingProfiles.verifyActionMenu();
        FieldMappingProfiles.closeActionMenu();

        // Step 4: Check sub-header
        FieldMappingProfileView.verifyMappingProfileTitleName(mappingProfileName);

        // Step 5: Check "Summary" accordion
        FieldMappingProfileView.verifyAccordionByNameExpanded('Summary');
        FieldMappingProfileView.verifyRecordLastUpdatedCollapsed();
        FieldMappingProfileView.checkSummaryFieldsConditions([
          { label: 'Name', conditions: { value: mappingProfileName } },
          {
            label: 'Incoming record type',
            conditions: { value: FOLIO_RECORD_TYPE.MARCBIBLIOGRAPHIC },
          },
          { label: 'FOLIO record type', conditions: { value: FOLIO_RECORD_TYPE.ORDER } },
          { label: 'Description', conditions: {} },
        ]);

        // Step 6: Click "Tags" accordion
        FieldMappingProfileView.clickTagsAccordion();
        FieldMappingProfileView.verifyTagsMultiSelect();

        // Step 7: Check "Details" accordion
        FieldMappingProfileView.verifyDetailsSubtitle(FOLIO_RECORD_TYPE.ORDER);
        FieldMappingProfileView.verifyAccordionByNameExpanded(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
        );
        FieldMappingProfileView.verifyAccordionByNameExpanded(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_LINE_INFORMATION,
        );

        orderLineDetailsAccordions.forEach((accordionName) => {
          FieldMappingProfileView.verifyAccordionByNameExpanded(accordionName);
        });

        // Step 8: Click "Collapse all" button
        FieldMappingProfileView.collapseAll();

        // Step 9: Click "Expand all" button
        FieldMappingProfileView.expandAll();

        // Step 10: Check "Associated action profiles" accordion
        FieldMappingProfileView.verifyAssociatedActionProfilesSearchBox();
        FieldMappingProfileView.verifyLinkedActionProfile(actionProfile.name);

        // Step 11: Click "x" button at the top left side of page
        FieldMappingProfileView.clickCloseButton();
        FieldMappingProfiles.waitLoading();
      },
    );
  });
});
