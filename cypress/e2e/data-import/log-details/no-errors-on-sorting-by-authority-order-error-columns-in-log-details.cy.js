import { DEFAULT_JOB_PROFILE_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Log details', () => {
    const randomPostfix = getRandomPostfix();
    const fileName = `AT_C466277_oneMarcBib_${randomPostfix}.mrc`;
    // The columns of the Log details list, sorted twice each: ascending, then descending
    const columnsToSort = ['Authority', 'Order', 'Error'];
    const testData = {};

    before('Create user and a log', () => {
      cy.getAdminToken();

      // The own import is the log of the precondition ("at least 1 log exists")
      DataImport.uploadFileViaApi(
        'oneMarcBib.mrc',
        fileName,
        DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
      ).then((response) => {
        testData.instanceId = response[0].instance.id;
      });

      cy.createTempUser([Permissions.moduleDataImportEnabled.gui]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.dataImportPath,
          waiter: DataImport.waitLoading,
        });
      });
    });

    after('Delete user and test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(testData.user.userId);
      InventoryInstance.deleteInstanceViaApi(testData.instanceId);
    });

    it(
      'C466277 No errors found on sorting by Authority/Order/Error columns in DI Log (promin)',
      { tags: ['extendedPath', 'promin', 'C466277'] },
      () => {
        // Step 1: the filename of the log - the "Log details" page opens
        Logs.openFileDetails(fileName);

        // Step 2: the "Network" tab of the DevTools is replaced by the intercept of the requests
        FileDetails.interceptRecordsRequests();

        // Steps 3-8: the header of each column twice - ascending, then descending, no server error
        columnsToSort.forEach((name) => {
          FileDetails.sortResultsListByColumn(name, 'ascending');
          FileDetails.verifySortRequestsSucceeded();

          FileDetails.sortResultsListByColumn(name, 'descending');
          FileDetails.verifySortRequestsSucceeded();
        });
      },
    );
  });
});
