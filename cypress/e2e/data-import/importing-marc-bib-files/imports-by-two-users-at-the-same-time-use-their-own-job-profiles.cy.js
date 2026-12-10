import {
  APPLICATION_NAMES,
  DEFAULT_JOB_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
  JOB_STATUS_NAMES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../support/fragments/settings/dataImport';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import InstanceStatusTypes from '../../../support/fragments/settings/inventory/instances/instanceStatusTypes/instanceStatusTypes';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const recordsInFile = 30;
    // User A imports with the default profile (instances), user B with an own one (instances and
    // holdings)
    const importA = {
      fixtureFile: `AT_C17046_FileA_${postfix}.mrc`,
      uploadedInUi: `AT_C17046_UiUploadA_${postfix}.mrc`,
      uploadedViaApi: `AT_C17046_UploadA_${postfix}.mrc`,
      titlePrefix: `AT_C17046_A_MarcBibInstance_${postfix}`,
      jobProfileName: DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
    };
    const importB = {
      fixtureFile: `AT_C17046_FileB_${postfix}.mrc`,
      uploadedViaApi: `AT_C17046_UploadB_${postfix}.mrc`,
      titlePrefix: `AT_C17046_B_MarcBibInstance_${postfix}`,
      jobProfileName: `AT_C17046_JobProfile_${postfix}`,
    };
    const mappingProfiles = {
      instance: { name: `AT_C17046_FMP_Instance_${postfix}` },
      holdings: { name: `AT_C17046_FMP_Holdings_${postfix}` },
    };
    const actionProfiles = {
      instance: {
        name: `AT_C17046_AP_Instance_${postfix}`,
        action: 'CREATE',
        folioRecordType: EXISTING_RECORD_NAMES.INSTANCE,
      },
      holdings: {
        name: `AT_C17046_AP_Holdings_${postfix}`,
        action: 'CREATE',
        folioRecordType: EXISTING_RECORD_NAMES.HOLDINGS,
      },
    };
    const testData = {};

    const createMarcFileWithTitles = ({ fixtureFile, titlePrefix }) => {
      DataImport.createMarcFile({
        fileName: fixtureFile,
        records: Array.from({ length: recordsInFile }, (_, index) => [
          { tag: '245', indicators: ['1', '0'], content: `$a ${titlePrefix}_${index + 1}` },
        ]),
      });
    };

    before('Create profiles, files and users', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C17046_');

      // Step 1: the job profile for user B - creates instances and holdings
      cy.getLocations({ limit: 1, query: 'isActive=true' }).then(() => {
        testData.locationName = Cypress.env('locations')[0].name;
      });
      InstanceStatusTypes.getViaApi({ limit: 1 }).then((statuses) => {
        testData.instanceStatusName = statuses[0].name;
      });

      cy.then(() => {
        NewFieldMappingProfile.createInstanceStatusTermMappingProfileViaApi({
          name: mappingProfiles.instance.name,
          statusTerm: testData.instanceStatusName,
          catalogedDate: '###TODAY###',
        }).then(({ body }) => {
          NewActionProfile.createActionProfileViaApi(actionProfiles.instance, body.id).then(
            (actionProfileResponse) => {
              testData.instanceActionProfileId = actionProfileResponse.body.id;
            },
          );
        });
        NewFieldMappingProfile.createHoldingsMappingProfileViaApi({
          name: mappingProfiles.holdings.name,
          permanentLocation: testData.locationName,
        })
          .then(({ body }) => {
            NewActionProfile.createActionProfileViaApi(actionProfiles.holdings, body.id).then(
              (actionProfileResponse) => {
                testData.holdingsActionProfileId = actionProfileResponse.body.id;
              },
            );
          })
          .then(() => {
            NewJobProfile.createJobProfileWithLinkedTwoActionProfilesViaApi(
              { name: importB.jobProfileName },
              testData.instanceActionProfileId,
              testData.holdingsActionProfileId,
            );
          });
      });

      createMarcFileWithTitles(importA);
      createMarcFileWithTitles(importB);

      const permissions = [
        Permissions.moduleDataImportEnabled.gui,
        Permissions.settingsDataImportEnabled.gui,
        Permissions.dataImportUploadAll.gui,
        Permissions.inventoryAll.gui,
      ];
      cy.createTempUser(permissions).then((userProperties) => {
        testData.userA = userProperties;
        testData.userAName = `${userProperties.firstName} ${userProperties.lastName}`;
      });
      cy.createTempUser(permissions).then((userProperties) => {
        testData.userB = userProperties;
        testData.userBName = `${userProperties.firstName} ${userProperties.lastName}`;
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      [importA, importB].forEach(({ fixtureFile }) => {
        FileManager.deleteFile(`cypress/fixtures/${fixtureFile}`);
      });
      Users.deleteViaApi(testData.userA.userId);
      Users.deleteViaApi(testData.userB.userId);
      SettingsJobProfiles.deleteJobProfileByNameViaApi(importB.jobProfileName);
      Object.values(actionProfiles).forEach(({ name }) => {
        SettingsActionProfiles.deleteActionProfileByNameViaApi(name);
      });
      Object.values(mappingProfiles).forEach(({ name }) => {
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(name);
      });
      InventoryInstances.deleteFullInstancesByTitleViaApi('C17046_');
    });

    it(
      'C17046 Test multiple imports by different users at the same time (promin)',
      { tags: ['edgeCases', 'promin', 'C17046'] },
      () => {
        // Step 2: user B has uploaded a file (it waits for the job profile); user A uploads own
        // file in the UI - only A's file is listed. Tokens are switched while nobody is logged in
        cy.getToken(testData.userB.username, testData.userB.password);
        DataImport.uploadFileOnlyViaApi(importB.fixtureFile, importB.uploadedViaApi).then(
          (uploadContext) => {
            testData.uploadContextB = uploadContext;
          },
        );
        cy.login(testData.userA.username, testData.userA.password, {
          path: TopMenu.dataImportPath,
          waiter: DataImport.waitLoading,
        });
        DataImport.uploadFile(importA.fixtureFile, importA.uploadedInUi);
        JobProfiles.waitFileIsUploaded();
        JobProfiles.verifyUploadedFileListed(importA.uploadedInUi);
        JobProfiles.verifyUploadedFileListed(importB.uploadedViaApi, false);
        // The imports are started via API (they must run at the same time): A's upload is removed
        JobProfiles.deleteUploadedFile(importA.uploadedInUi);
        JobProfiles.confirmDeleteUploadedFile();
        cy.logout();

        // Step 3: each user runs the import with the job profile - one right after another, no
        // waiting for the end of the first one
        cy.getToken(testData.userA.username, testData.userA.password);
        DataImport.uploadFileOnlyViaApi(importA.fixtureFile, importA.uploadedViaApi).then(
          (uploadContext) => {
            DataImport.startImportViaApi(uploadContext, importA.jobProfileName).then(
              (startedImport) => {
                testData.startedImportA = startedImport;
              },
            );
          },
        );
        cy.getToken(testData.userB.username, testData.userB.password);
        cy.then(() => {
          DataImport.startImportViaApi(testData.uploadContextB, importB.jobProfileName).then(
            (startedImport) => {
              testData.startedImportB = startedImport;
            },
          );
        });

        // The end of both imports
        cy.getAdminToken();
        cy.then(() => {
          DataImport.waitForImportCompletedViaApi(testData.startedImportA);
          DataImport.waitForImportCompletedViaApi(testData.startedImportB);
        });

        // Step 4: the landing page - both imports are listed as "Completed", run by their users
        cy.login(testData.userA.username, testData.userA.password, {
          path: TopMenu.dataImportPath,
          waiter: DataImport.waitLoading,
        });
        Logs.waitFileIsImported(importA.uploadedViaApi);
        Logs.waitFileIsImported(importB.uploadedViaApi);
        Logs.checkJobStatusByUser(
          importA.uploadedViaApi,
          testData.userAName,
          JOB_STATUS_NAMES.COMPLETED,
        );
        Logs.checkJobStatusByUser(
          importB.uploadedViaApi,
          testData.userBName,
          JOB_STATUS_NAMES.COMPLETED,
        );

        // Step 5: Inventory - the records reflect the job profile of their import:
        // A's (default profile) have no holdings, B's (own profile) have holdings
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
        InventoryInstances.waitContentLoading();
        InventoryInstances.searchByTitle(`${importA.titlePrefix}_1`);
        InventoryInstances.selectInstance();
        InventoryInstance.verifyHoldingsAbsent(testData.locationName);

        InventoryInstances.searchByTitle(`${importB.titlePrefix}_1`);
        InventoryInstances.selectInstance();
        InventoryInstance.checkIsHoldingsCreated([`${testData.locationName} >`]);
      },
    );
  });
});
