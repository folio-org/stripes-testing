import { DEFAULT_JOB_PROFILE_NAMES, JOB_STATUS_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import JobProfileView from '../../../support/fragments/data_import/job_profiles/jobProfileView';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Log details', () => {
    const postfix = getRandomPostfix();
    const instanceTitles = [
      `AT_C386868_MarcBibInstance_${postfix}_1`,
      `AT_C386868_MarcBibInstance_${postfix}_2`,
    ];
    const marcFileName = `C386868_marcBib_${postfix}.mrc`;
    const jobProfileName = DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS;
    const testData = { instanceIds: [] };

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C386868_');

      // The file for import: 2 records, only with the titles
      DataImport.createMarcFile({
        fileName: marcFileName,
        records: instanceTitles.map((title) => [
          { tag: '245', indicators: ['1', '1'], content: `$a ${title}` },
        ]),
      });

      // Steps 1-2: import of the file with the default job profile
      DataImport.uploadFileViaApi(marcFileName, marcFileName, jobProfileName).then((response) => {
        testData.instanceIds = response.map(({ instance }) => instance.id);
      });

      cy.createTempUser([
        Permissions.moduleDataImportEnabled.gui,
        Permissions.settingsDataImportCanViewOnly.gui,
      ]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.dataImportPath,
          waiter: DataImport.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false).then(() => {
        Users.deleteViaApi(testData.user.userId);
        testData.instanceIds.forEach((instanceId) => {
          InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instanceId);
        });
        FileManager.deleteFile(`cypress/fixtures/${marcFileName}`);
      });
    });

    it(
      'C386868 Check that DI log contains hotlink for the job profile in header and have number of Job ID (promin)',
      { tags: ['edgeCases', 'promin', 'C386868'] },
      () => {
        // Step 3: the job is completed (not stuck in "Run" column), no errors
        Logs.waitFileIsImported(marcFileName);
        Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
        // The ID of the log in the logs list is the Job ID of the log details header
        Logs.getJobIdByFileName(marcFileName).then((jobId) => {
          testData.jobId = jobId;
        });
        Logs.openFileDetails(marcFileName);
        FileDetails.checkStatusInColumn(
          FileDetails.status.created,
          FileDetails.columnNameInResultList.srsMarc,
        );
        FileDetails.checkStatusInColumn(
          FileDetails.status.created,
          FileDetails.columnNameInResultList.instance,
        );

        // Step 4: the header - the file name, "Job ID • number of records", the job profile hotlink
        FileDetails.verifyHeader(marcFileName, instanceTitles.length);
        cy.then(() => {
          FileDetails.verifyJobIdAndRecordsNumberInHeader(testData.jobId, instanceTitles.length);
        });
        FileDetails.verifyJobProfileHotlink(jobProfileName);

        // Step 5: the hotlink opens the job profile view in Settings > Data import > Job profiles
        FileDetails.clickJobProfileHotlink(jobProfileName);
        JobProfileView.verifyJobProfileOpened();
        JobProfileView.verifyJobProfileName(jobProfileName);
      },
    );
  });
});
