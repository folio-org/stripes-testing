import { DEFAULT_JOB_PROFILE_NAMES, JOB_STATUS_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventoryViewSource from '../../../support/fragments/inventory/inventoryViewSource';
import QuickMarcEditor from '../../../support/fragments/quickMarcEditor';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix, { randomNDigitNumber } from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const instanceTitle = `AT_C466255_MarcBibInstance_${postfix}`;
    const marcFileName = `C466255_marcBib_${postfix}.mrc`;
    const controlNumber = `${randomNDigitNumber(9)}`;
    const organizationCode = 'LTSCA';
    const isbn = `${randomNDigitNumber(13)}`;
    // 035$a with "(OCoLC)", but with no prefixes or leading zeros in the number
    const oclcNumber = `(OCoLC)466255${randomNDigitNumber(9)}`;
    // The 035 generated from 001 and 003 of the imported record
    const generated035 = `(${organizationCode})${controlNumber}`;
    // The rows of the imported record (the leader is the row 0): the fields are sorted by tag,
    // the 003 is removed - LEADER, 001, 005, 008, 020, 035, 035, 040, 245, 999.
    // Both 035 (the original and the generated one) are between 020 and 040
    const fieldsToCheck = [
      { row: 4, tag: '020', content: `$a ${isbn}` },
      { row: 5, tag: '035', content: `$a ${oclcNumber}` },
      { row: 6, tag: '035', content: `$a ${generated035}` },
      { row: 7, tag: '040', content: '$a BTCTA' },
    ];
    const testData = {};

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C466255_');

      // The file from the precondition: only the fields which the case checks
      DataImport.createMarcFile({
        fileName: marcFileName,
        fields: [
          { tag: '001', content: controlNumber },
          { tag: '003', content: organizationCode },
          { tag: '005', content: '20220713063434.0' },
          { tag: '020', content: `$a ${isbn}` },
          { tag: '035', content: `$a ${oclcNumber}` },
          { tag: '040', content: '$a BTCTA' },
          { tag: '245', indicators: ['1', '0'], content: `$a ${instanceTitle}` },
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
        Permissions.settingsDataImportEnabled.gui,
        Permissions.moduleDataImportEnabled.gui,
        Permissions.inventoryAll.gui,
        Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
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
      'C466255 Import of file with 035 OCLC field with no prefixes or leading zeros (promin)',
      { tags: ['edgeCases', 'promin', 'C466255'] },
      () => {
        // Step 3: the job is completed without errors, Instance and SRS MARC have status "Created"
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

        // Step 5: "Resource identifier" - the 035$a is not changed, the 035 from 001 and 003 is added
        InstanceRecordView.verifyResourceIdentifierInList('OCLC', oclcNumber);
        InstanceRecordView.verifyResourceIdentifierInList(null, generated035);

        // Step 6: "View source" - both 035 fields are between 020 and 040
        InstanceRecordView.viewSource();
        InventoryViewSource.waitLoading();
        fieldsToCheck.forEach(({ row, tag, content }) => {
          // Blank indicators of the field are shown as spaces: 7 of them between the tag and content
          InventoryViewSource.rowEquals(row, `${tag}${' '.repeat(7)}${content}`);
        });

        // Step 7: close "View source" - the Instance details are opened
        InventoryViewSource.close();
        InventoryInstance.waitInstanceRecordViewOpened();

        // Step 8: "Edit MARC bibliographic record" - the same 035 fields in the same order
        InstanceRecordView.editMarcBibliographicRecord();
        QuickMarcEditor.waitLoading();
        fieldsToCheck.forEach(({ row, tag, content }) => {
          QuickMarcEditor.verifyTagValue(row, tag);
          QuickMarcEditor.checkContent(content, row);
        });
      },
    );
  });
});
