import {
  DEFAULT_JOB_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
  JOB_STATUS_NAMES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import LogsViewAll from '../../../support/fragments/data_import/logs/logsViewAll';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Log details', () => {
    const randomPostfix = getRandomPostfix();
    const testData = {
      // Holdings records imported with a job profile which doesn't support them -
      // "Completed with errors"
      errorImports: [1, 2].map((number) => ({
        fileName: `AT_C357022_MarcHoldings_${number}_${randomPostfix}.mrc`,
        jobStatus: JOB_STATUS_NAMES.COMPLETED_WITH_ERRORS,
      })),
      successfulImport: {
        fileName: `AT_C357022_MarcBib_${randomPostfix}.mrc`,
        title: `AT_C357022_MarcBibInstance_${randomPostfix}`,
        jobStatus: JOB_STATUS_NAMES.COMPLETED,
      },
      jobProfileName: DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
    };
    const allFileNames = [
      ...testData.errorImports.map(({ fileName }) => fileName),
      testData.successfulImport.fileName,
    ];

    before('Create test data and login', () => {
      cy.getAdminToken();

      testData.errorImports.forEach(({ fileName }, index) => {
        DataImport.createMarcFile({
          fileName,
          recordType: EXISTING_RECORD_NAMES.MARC_HOLDINGS,
          fields: [
            { tag: '004', content: `AT_C357022_${randomPostfix}_${index}` },
            { tag: '852', content: `$b AT_C357022_${randomPostfix}` },
          ],
        });
      });
      DataImport.createMarcFile({
        fileName: testData.successfulImport.fileName,
        fields: [{ tag: '245', content: `$a ${testData.successfulImport.title}` }],
      });

      cy.createTempUser([
        Permissions.moduleDataImportEnabled.gui,
        Permissions.dataImportDeleteLogs.gui,
      ]).then((userProperties) => {
        testData.user = userProperties;
        testData.userFullName = `${userProperties.firstName} ${userProperties.lastName}`;

        // The imports are run by the test user: the "User" filter of the logs list then contains
        // exactly these 3 logs
        cy.getToken(testData.user.username, testData.user.password);
        testData.errorImports.forEach(({ fileName }) => {
          DataImport.uploadFileViaApi(fileName, fileName, testData.jobProfileName, {
            expectErrors: true,
          });
        });
        DataImport.uploadFileViaApi(
          testData.successfulImport.fileName,
          testData.successfulImport.fileName,
          testData.jobProfileName,
        ).then((response) => {
          testData.instanceId = response[0].instance.id;
        });
        cy.getAdminToken();

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.dataImportPath,
          waiter: DataImport.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      allFileNames.forEach((fileName) => FileManager.deleteFile(`cypress/fixtures/${fileName}`));
      Users.deleteViaApi(testData.user.userId);
      InventoryInstance.deleteInstanceViaApi(testData.instanceId);
    });

    it(
      'C357022 Check that the user is returned to the Data Import View All page from the Log, and that checkboxes and filters are not (promin)',
      { tags: ['edgeCases', 'promin', 'C357022'] },
      () => {
        // Step 1: the "Data import" page is displayed
        DataImport.waitLoading();

        // Step 2: Actions > View all - the logs list is opened
        Logs.openViewAllLogs();
        LogsViewAll.viewAllIsOpened();

        // Step 3: "Errors in import" = Yes - the list is limited to imports with errors
        LogsViewAll.selectYesfilterJobsByErrors();
        LogsViewAll.waitUIToBeFiltered();

        // Step 4: "User" = the user who run the imports - the list is limited to this user
        LogsViewAll.openUserIdAccordion();
        LogsViewAll.filterJobsByUser(testData.userFullName);
        LogsViewAll.waitUIToBeFiltered();
        LogsViewAll.verifyQuantityOfLogs(testData.errorImports.length);
        testData.errorImports.forEach(({ fileName, jobStatus }) => {
          LogsViewAll.verifyLogStatus(fileName, jobStatus);
        });

        // Step 5: the checkbox for the search results is marked - subtitle with both numbers
        LogsViewAll.selectAllLogs();
        LogsViewAll.checkIsLogsSelected(testData.errorImports.length);
        LogsViewAll.verifyLogsFoundAndSelected(
          testData.errorImports.length,
          testData.errorImports.length,
        );

        // Step 6: a file name hotlink - the log details are opened
        LogsViewAll.openFileDetails(testData.errorImports[0].fileName);
        FileDetails.verifyLogDetailsPageIsOpened(testData.errorImports[0].fileName);

        // Step 7: "X" of the log details - back to View all, the filters and the search results are
        // kept. The checkboxes are NOT: since UIDATIMP-1593 they are reset after navigating away
        // from the View all page (the case still expects them to stay marked)
        FileDetails.close();
        LogsViewAll.viewAllIsOpened();
        LogsViewAll.verifyErrorsInImportFilterSelected();
        LogsViewAll.verifyQuantityOfLogs(testData.errorImports.length);
        testData.errorImports.forEach(({ fileName, jobStatus }) => {
          LogsViewAll.verifyLogStatus(fileName, jobStatus);
        });
        LogsViewAll.verifyNoLogsSelected(testData.errorImports.length);
        LogsViewAll.verifyUserFilterSelected(testData.userFullName);
      },
    );
  });
});
