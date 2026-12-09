import { DEFAULT_JOB_PROFILE_NAMES, JOB_STATUS_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventoryViewSource from '../../../support/fragments/inventory/inventoryViewSource';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const instanceTitle = `AT_C366551_MarcBibInstance_${postfix}`;
    const marcFileName = `C366551_marcBib_${postfix}.mrc`;
    const personalNameType = 'Personal name';
    const corporateNameType = 'Corporate name';
    const authorName = `AT_C366551_Author_${postfix}`;
    // 720 fields with the first indicator "2" - the names of corporate bodies
    const corporateNames = [1, 2, 3, 4].map((number) => `AT_C366551_Choir_${postfix}_${number}`);
    const testData = {};

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C366551_');

      // The file from the precondition: the record has 4 fields 720 with the first indicator "2"
      // (like the third record of "720samples.mrc"), the first contributor is from the 100 field
      DataImport.createMarcFile({
        fileName: marcFileName,
        fields: [
          { tag: '100', indicators: ['1', '\\'], content: `$a ${authorName}` },
          { tag: '245', indicators: ['1', '0'], content: `$a ${instanceTitle}` },
          ...corporateNames.map((name) => ({
            tag: '720',
            indicators: ['2', '\\'],
            content: `$a ${name}`,
          })),
        ],
      });

      // Steps 1-2: import of the file with the default job profile
      DataImport.uploadFileViaApi(
        marcFileName,
        marcFileName,
        DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
      ).then((response) => {
        testData.instanceId = response[0].instance.id;
      });

      cy.createTempUser([
        Permissions.moduleDataImportEnabled.gui,
        Permissions.inventoryAll.gui,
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
      cy.getAdminToken(false).then(() => {
        Users.deleteViaApi(testData.user.userId);
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
        FileManager.deleteFile(`cypress/fixtures/${marcFileName}`);
      });
    });

    it(
      'C366551 Verify that 720s with 1st indicator of 2 have Instance Contributor value of Corporate name (promin)',
      { tags: ['edgeCases', 'promin', 'C366551'] },
      () => {
        // Step 3: the job is completed, SRS MARC and Instance have status "Created"
        Logs.waitFileIsImported(marcFileName);
        Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
        Logs.openFileDetails(marcFileName);
        FileDetails.checkStatusInColumn(
          FileDetails.status.created,
          FileDetails.columnNameInResultList.srsMarc,
        );
        FileDetails.checkStatusInColumn(
          FileDetails.status.created,
          FileDetails.columnNameInResultList.instance,
        );

        // Step 4: the "Created" hotlink in the Instance column opens the Instance in Inventory
        FileDetails.openInstanceInInventory(FileDetails.status.created);
        InventoryInstance.waitLoading();
        InventoryInstance.waitInstanceRecordViewOpened();
        InventoryInstance.checkInstanceTitle(instanceTitle);

        // Step 5: the "Contributor" accordion is expanded, the contributors are listed
        InstanceRecordView.expandContributorAccordion();
        InventoryInstance.verifyContributor(0, 1, authorName);

        // Step 6: "Name type" of the contributors from the 720 fields is "Corporate name"
        // (the one from the 100 field is a personal name)
        InventoryInstance.verifyContributor(0, 0, personalNameType);
        corporateNames.forEach((name, index) => {
          InventoryInstance.verifyContributor(index + 1, 0, corporateNameType);
          InventoryInstance.verifyContributor(index + 1, 1, name);
        });

        // Step 7: "View source" - the first indicator of each 720 field is "2" (the second one is
        // blank, shown as a space, so the indicators are followed by 4 spaces before the subfield)
        InstanceRecordView.viewSource();
        InventoryViewSource.waitLoading();
        corporateNames.forEach((name) => {
          InventoryViewSource.checkRowExistsWithTagAndValue('720', `2    $a ${name}`);
        });
      },
    );
  });
});
