import {
  APPLICATION_NAMES,
  DEFAULT_ACTION_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
  JOB_STATUS_NAMES,
  RECORD_STATUSES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
import InventoryViewSource from '../../../support/fragments/inventory/inventoryViewSource';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../support/fragments/settings/dataImport';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import MarcFieldProtection from '../../../support/fragments/settings/dataImport/marcFieldProtection';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../support/fragments/settings/dataImport/settingsDataImport';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const fieldsForDelete = ['977', '978', '979'];
    const testData = {
      instanceTitle: `AT_C359188_MarcBibInstance_${postfix}`,
      marcFileName: `AT_C359188_MarcFile_${postfix}.mrc`,
      uploadedFileName: `AT_C359188_Upload_${postfix}.mrc`,
      user: {},
    };
    // The protection settings of the case: the broad one ("*", subfield $5 = NcD) and the one of 979
    const protectedFields = [
      { protectedField: '*', in1: '*', in2: '*', subfield: '5', data: 'NcD' },
      { protectedField: '979', in1: '*', in2: '*', subfield: '*', data: '*' },
    ];
    const mappingProfile = { name: `AT_C359188_MappingProfile_${postfix}` };
    const actionProfile = {
      name: `AT_C359188_ActionProfile_${postfix}`,
      action: 'MODIFY',
      folioRecordType: EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
    };
    const jobProfile = { name: `AT_C359188_JobProfile_${postfix}` };

    const deleteProtectedFieldsViaApi = () => {
      protectedFields.forEach(({ protectedField }) => {
        MarcFieldProtection.getListViaApi({ query: `"field"=="${protectedField}"` }).then(
          (list) => {
            list.forEach(({ id }) => MarcFieldProtection.deleteViaApi(id, true));
          },
        );
      });
    };

    before('Create test data and login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C359188_');
      deleteProtectedFieldsViaApi();

      // Precondition: the file with 1 record without 001/999 and with the fields 977, 978, 979
      DataImport.createMarcFile({
        fileName: testData.marcFileName,
        fields: [
          { tag: '245', content: `$a ${testData.instanceTitle}`, indicators: ['1', '0'] },
          { tag: '977', content: '$a Test NON-protection based on Field 977' },
          {
            tag: '978',
            content: '$a Test protection based on subfield5 $5 NcD',
          },
          { tag: '979', content: '$a Test protection based on field 979' },
        ],
      });

      // Steps 2-4: the profiles - "Delete" 977/978/979, "Modify" action, after "Create instance"
      NewFieldMappingProfile.createDeleteFieldsMarcBibMappingProfileViaApi({
        name: mappingProfile.name,
        deleteFields: fieldsForDelete,
      }).then((mappingProfileResponse) => {
        NewActionProfile.createActionProfileViaApi(
          actionProfile,
          mappingProfileResponse.body.id,
        ).then((actionProfileResponse) => {
          SettingsActionProfiles.getActionProfilesViaApi({
            query: `name=="${DEFAULT_ACTION_PROFILE_NAMES.CREATE_INSTANCE}"`,
          }).then(({ actionProfiles }) => {
            NewJobProfile.createJobProfileWithLinkedTwoActionProfilesViaApi(
              jobProfile,
              actionProfiles[0].id,
              actionProfileResponse.body.id,
            );
          });
        });
      });

      cy.createTempUser([
        Permissions.inventoryAll.gui,
        Permissions.moduleDataImportEnabled.gui,
        Permissions.settingsDataImportEnabled.gui,
        Permissions.uiQuickMarcQuickMarcBibliographicEditorView.gui,
      ]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.dataImportPath,
          waiter: DataImport.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      deleteProtectedFieldsViaApi();
      SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.name);
      SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
      SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
      Users.deleteViaApi(testData.user.userId);
      InventoryInstances.deleteFullInstancesByTitleViaApi('C359188_');
      FileManager.deleteFile(`cypress/fixtures/${testData.marcFileName}`);
    });

    it(
      'C359188 MARC field protections apply to MARC modifications of incoming records when they should not: Scenario 2 (promin)',
      { tags: ['edgeCases', 'promin', 'nonParallel', 'C359188'] },
      () => {
        // Step 1: create the protection settings (tenant-wide, removed in after()); they are
        // created via API (the "New" button flow is covered by its own case) and shown in the UI
        protectedFields.forEach(({ protectedField, in1, in2, subfield, data }) => {
          MarcFieldProtection.createViaApi({
            field: protectedField,
            indicator1: in1,
            indicator2: in2,
            subfield,
            data,
          });
        });
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS, APPLICATION_NAMES.DATA_IMPORT);
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.MARC_FIELD_PROTECTION);
        MarcFieldProtection.verifyListOfExistingSettingsIsDisplayed();
        // "*" is in several cells: the new rows are found by their own values
        MarcFieldProtection.verifyFieldProtectionIsCreated('NcD');
        MarcFieldProtection.verifyFieldProtectionIsCreated('979');

        // Steps 2-4: the field mapping, action and job profiles are created via API in before()

        // Steps 5-6: upload the file, run the job profile
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
        DataImport.verifyUploadState();
        DataImport.uploadFile(testData.marcFileName, testData.uploadedFileName);
        JobProfiles.waitFileIsUploaded();
        JobProfiles.search(jobProfile.name);
        JobProfiles.runImportFile();

        // Step 7: the job is completed, 1 SRS MARC and 1 Instance are "Created", nothing "Updated"
        Logs.waitFileIsImported(testData.uploadedFileName);
        Logs.checkJobStatus(testData.uploadedFileName, JOB_STATUS_NAMES.COMPLETED);
        Logs.waitForJobLogEntriesViaApi(testData.uploadedFileName);
        Logs.openFileDetails(testData.uploadedFileName);
        [
          FileDetails.columnNameInResultList.srsMarc,
          FileDetails.columnNameInResultList.instance,
        ].forEach((columnName) => {
          FileDetails.checkStatusInColumn(RECORD_STATUSES.CREATED, columnName);
        });
        FileDetails.checkSrsRecordQuantityInSummaryTable('1', 0);
        FileDetails.checkInstanceQuantityInSummaryTable('1', 0);
        FileDetails.checkSrsRecordQuantityInSummaryTable('0', 1);
        FileDetails.checkInstanceQuantityInSummaryTable('0', 1);

        // Step 8: the Instance HRID (the instance is opened by the "Created" hotlink)
        FileDetails.openInstanceInInventory(RECORD_STATUSES.CREATED);
        InventoryInstance.getAssignedHRID().then((instanceHrid) => {
          // Step 9: search the instance by the HRID
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
          InventorySearchAndFilter.searchInstanceByHRID(instanceHrid);
          InstanceRecordView.verifyInstancePaneExists();

          // Step 10: "View source"
          InstanceRecordView.viewSource();
          InventoryViewSource.waitLoading();
          // the source is loaded: the title is there
          InventoryViewSource.contains(testData.instanceTitle);

          // Step 11: the fields 977, 978 and 979 are not in the record (the protections apply only
          // to the records that already exist in FOLIO)
          fieldsForDelete.forEach((fieldNumber) => {
            InventoryViewSource.notContains(`${fieldNumber}\t`);
          });
        });
      },
    );
  });
});
