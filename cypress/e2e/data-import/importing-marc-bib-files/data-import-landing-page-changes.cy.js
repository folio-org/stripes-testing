import { APPLICATION_NAMES, DEFAULT_JOB_PROFILE_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../support/fragments/data_import/job_profiles/jobProfiles';
import Logs, { LOGS_LIST_COLUMNS } from '../../../support/fragments/data_import/logs/logs';
import LogsViewAll from '../../../support/fragments/data_import/logs/logsViewAll';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const maxRowsOnLandingPage = 25;
    const testData = {
      // Own logs, so that the lists are not empty and there is more than one row to check the sort
      importedFiles: ['A', 'B'].map((letter) => ({
        title: `AT_C17020_MarcBibInstance_${letter}_${postfix}`,
        fileName: `AT_C17020_MarcFile_${letter}_${postfix}.mrc`,
        instanceId: null,
      })),
      fileForUpload: `AT_C17020_MarcFileForUpload_${postfix}.mrc`,
      uploadedFileName: `AT_C17020_UploadedFile_${postfix}.mrc`,
      user: {},
    };
    const { FILE_NAME, STATUS, RECORDS, JOB_PROFILE, STARTED_RUNNING, ENDED_RUNNING, RUN_BY, ID } =
      LOGS_LIST_COLUMNS;
    // The columns of the logs lists (the checkbox column has no text)
    let expectedColumns;

    before('Create test data and login', () => {
      cy.getAdminToken();

      testData.importedFiles.forEach((file) => {
        DataImport.createMarcFile({
          fileName: file.fileName,
          fields: [{ tag: '245', content: `$a ${file.title}`, indicators: ['1', '0'] }],
        });
        DataImport.uploadFileViaApi(
          file.fileName,
          file.fileName,
          DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
        ).then((response) => {
          file.instanceId = response[0].instance.id;
        });
      });
      DataImport.createMarcFile({
        fileName: testData.fileForUpload,
        fields: [
          {
            tag: '245',
            content: `$a AT_C17020_MarcBibInstance_Upload_${postfix}`,
            indicators: ['1', '0'],
          },
        ],
      });
      // "Job parts" is a column of the logs lists only when the file splitting is enabled
      DataImport.getSplitStatus().then(({ body: { splitStatus } }) => {
        expectedColumns = [
          FILE_NAME,
          STATUS,
          RECORDS,
          ...(splitStatus ? ['Job parts'] : []),
          JOB_PROFILE,
          STARTED_RUNNING,
          ENDED_RUNNING,
          RUN_BY,
          ID,
        ];
      });

      // Precondition: the user has the "Data import" permissions
      cy.createTempUser([
        Permissions.moduleDataImportEnabled.gui,
        Permissions.dataImportUploadAll.gui,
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
      Users.deleteViaApi(testData.user.userId);
      testData.importedFiles.forEach(({ instanceId, fileName }) => {
        InventoryInstance.deleteInstanceViaApi(instanceId);
        FileManager.deleteFile(`cypress/fixtures/${fileName}`);
      });
      FileManager.deleteFile(`cypress/fixtures/${testData.fileForUpload}`);
    });

    it(
      'C17020 Data Import landing page changes (promin)',
      { tags: ['edgeCases', 'promin', 'C17020'] },
      () => {
        // Step 1: the Data import app - the landing page
        DataImport.waitLoading();
        DataImport.checkIsLandingPageOpened();

        // Step 2: the file upload area is at the top left (the "Jobs" pane, the first one)
        DataImport.verifyUploadAreaInJobsPane();

        // Step 3: upload a file with the upload area, then delete it with the trashcan
        // (no import) - the upload area has no files again
        DataImport.verifyUploadState();
        DataImport.uploadFile(testData.fileForUpload, testData.uploadedFileName);
        JobProfiles.waitFileIsUploaded();
        DataImport.deleteUploadedFileWithTrashcan();
        DataImport.checkIsLandingPageOpened();

        // Step 4: back to the landing page with the "Data import" icon
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
        DataImport.waitLoading();

        // Step 5: there is no "Manage" button at the top left
        DataImport.verifyManageButtonAbsent();

        // Step 6: the columns of the list of the imported files (the live UI order wins over the
        // case's text: "Job parts" is there when the file splitting is on); the default sort is
        // "Ended running", the most recent at the top; only the most recent 25 logs are shown
        Logs.verifyLandingPageColumns(expectedColumns);
        Logs.verifyLogsListIsSortedByColumn(ENDED_RUNNING, { descending: true });
        Logs.verifyLandingPageRowsCountNotMoreThan(maxRowsOnLandingPage);

        // Steps 7-8: "View all" - the complete list, with the same columns in the same order
        Logs.openViewAllLogs();
        LogsViewAll.viewAllIsOpened();
        LogsViewAll.verifyColumns(expectedColumns);
      },
    );
  });
});
