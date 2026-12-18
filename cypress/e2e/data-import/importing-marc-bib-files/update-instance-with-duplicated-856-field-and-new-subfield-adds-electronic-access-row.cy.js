import {
  DEFAULT_JOB_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
  JOB_STATUS_NAMES,
  RECORD_STATUSES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import ExportFile from '../../../support/fragments/data-export/exportFile';
import DataImport from '../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
  MatchProfiles as SettingsMatchProfiles,
} from '../../../support/fragments/settings/dataImport';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import NewMatchProfile from '../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const testData = {
      instanceTitle: `AT_C552374_MarcBibInstance_${postfix}`,
      uri: `https://at-c552373.example.org/${postfix}`,
      linkText: `AT_C552374_LinkText_${postfix}`,
      createFileName: `AT_C552374_Create_${postfix}.mrc`,
      csvFile: `AT_C552374_export_${postfix}.csv`,
      exportedMarcFile: `AT_C552374_exported_${postfix}.mrc`,
      editedMarcFile: `AT_C552374_edited_${postfix}.mrc`,
      uploadedFileName: `AT_C552374_Update_${postfix}.mrc`,
      instanceId: null,
      user: {},
    };
    const mappingProfile = {
      name: `AT_C552374_MappingProfile_${postfix}`,
      catalogedDate: '###TODAY###',
    };
    const actionProfile = {
      name: `AT_C552374_ActionProfile_${postfix}`,
      action: 'UPDATE',
      folioRecordType: EXISTING_RECORD_NAMES.INSTANCE,
    };
    const matchProfile = {
      profileName: `AT_C552374_MatchProfile_${postfix}`,
      incomingRecordFields: { field: '001', in1: '', in2: '', subfield: '' },
      existingRecordFields: { field: '001', in1: '', in2: '', subfield: '' },
      recordType: EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
    };
    const jobProfile = { profileName: `AT_C552374_JobProfile_${postfix}` };
    // The original 856 has only $u; its copy added in step 3 also gets the new subfield $y
    const originalField856 = {
      tag: '856',
      content: `$u ${testData.uri}`,
      indicators: ['4', '0'],
    };
    const addedField856 = {
      tag: '856',
      content: `$u ${testData.uri} $y ${testData.linkText}`,
      indicators: ['4', '0'],
    };

    before('Create test data and login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteInstanceByTitleViaApi('C552374_');

      // Precondition: the instance with the 856 field is imported with the default create profile
      DataImport.createMarcFile({
        fileName: testData.createFileName,
        fields: [
          { tag: '245', content: `$a ${testData.instanceTitle}`, indicators: ['1', '0'] },
          originalField856,
        ],
      });
      DataImport.uploadFileViaApi(
        testData.createFileName,
        testData.createFileName,
        DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
      )
        .then((response) => {
          testData.instanceId = response[0].instance.id;
          // Steps 1-2: the instance is exported (API instead of the UI/Data export app)
          FileManager.createFile(`cypress/fixtures/${testData.csvFile}`, testData.instanceId);
        })
        .then(() => {
          ExportFile.exportFileViaApi(testData.csvFile).then((exportJob) => {
            ExportFile.downloadExportedMarcFile(testData.exportedMarcFile, exportJob);
          });
        })
        .then(() => {
          // Step 3: the 856 field is copied with the new $y subfield (the file is edited via marcjs
          // instead of MarcEdit, the new field is appended to the end of the record)
          DataImport.editMarcFieldsInAllRecords(
            testData.exportedMarcFile,
            testData.editedMarcFile,
            {
              addFields: [addedField856],
            },
          );
        })
        .then(() => {
          // Steps 4-11: the profiles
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
                    jobProfile.profileName,
                    matchProfileResponse.body.id,
                    actionProfileResponse.body.id,
                  );
                });
              });
            },
          );
        })
        .then(() => {
          cy.createTempUser([
            Permissions.settingsDataImportEnabled.gui,
            Permissions.moduleDataImportEnabled.gui,
            Permissions.dataImportUploadAll.gui,
            Permissions.inventoryAll.gui,
          ]).then((userProperties) => {
            testData.user = userProperties;
            cy.login(testData.user.username, testData.user.password, {
              path: TopMenu.dataImportPath,
              waiter: DataImport.waitLoading,
            });
          });
        });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      FileManager.deleteFile(`cypress/fixtures/${testData.createFileName}`);
      FileManager.deleteFile(`cypress/fixtures/${testData.csvFile}`);
      FileManager.deleteFile(`cypress/downloads/${testData.exportedMarcFile}`);
      FileManager.deleteFile(`cypress/fixtures/${testData.exportedMarcFile}`);
      FileManager.deleteFile(`cypress/fixtures/${testData.editedMarcFile}`);
      Users.deleteViaApi(testData.user.userId);
      SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
      SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
      SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
      SettingsMatchProfiles.deleteMatchProfileByNameViaApi(matchProfile.profileName);
      InventoryInstance.deleteInstanceViaApi(testData.instanceId);
    });

    it(
      'C552374 Updating 856 field with the adding duplicated field and new subfield to the instance (promin)',
      { tags: ['edgeCases', 'promin', 'C552374'] },
      () => {
        // Steps 12-13: upload the edited file, run the import with the update job profile
        DataImport.verifyUploadState();
        DataImport.uploadFile(testData.editedMarcFile, testData.uploadedFileName);
        JobProfiles.waitFileIsUploaded();
        JobProfiles.search(jobProfile.profileName);
        JobProfiles.selectJobProfile();
        JobProfiles.runImportFile();

        // Step 14: the job is completed without errors, the instance is "Updated"
        Logs.waitFileIsImported(testData.uploadedFileName);
        Logs.checkJobStatus(testData.uploadedFileName, JOB_STATUS_NAMES.COMPLETED);
        Logs.waitForJobLogEntriesViaApi(testData.uploadedFileName);
        Logs.openFileDetails(testData.uploadedFileName);
        FileDetails.checkStatusInColumn(
          RECORD_STATUSES.UPDATED,
          FileDetails.columnNameInResultList.instance,
        );

        // Step 15: the "Updated" hotlink - the instance is opened in Inventory
        FileDetails.openInstanceInInventory(RECORD_STATUSES.UPDATED);
        InventoryInstance.waitLoading();

        // Step 16: "Electronic access" has as many rows as 856 fields in the incoming file (2);
        // the added row has the values entered in step 3 (the link text from the new $y)
        InstanceRecordView.verifyElectronicAccess(testData.uri, undefined, 0);
        InstanceRecordView.verifyElectronicAccess(testData.uri, testData.linkText, 1);
        InstanceRecordView.verifyElectronicAccessAbsent(2);
      },
    );
  });
});
