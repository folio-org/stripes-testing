import { DEFAULT_JOB_PROFILE_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InstanceNoteTypes from '../../../support/fragments/settings/inventory/instance-note-types/instanceNoteTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const marcFileName = `C6698_marcBib_${postfix}.mrc`;
    // MARC field -> note type of the default mapping rules
    const getNotes = (recordKey, fields) =>
      fields.map(({ tag, noteType }) => ({
        tag,
        noteType,
        value: `AT_C6698_${recordKey}_${tag}_Note`,
      }));
    const records = [
      {
        title: `AT_C6698_FirstRecord_${postfix}`,
        notes: getNotes('First', [
          { tag: '255', noteType: 'Cartographic Mathematical Data' },
          { tag: '500', noteType: 'General note' },
          { tag: '504', noteType: 'Bibliography note' },
          { tag: '505', noteType: 'Formatted Contents Note' },
          { tag: '520', noteType: 'Summary' },
          { tag: '590', noteType: 'Local notes' },
        ]),
      },
      {
        title: `AT_C6698_SecondRecord_${postfix}`,
        notes: getNotes('Second', [
          { tag: '502', noteType: 'Dissertation note' },
          { tag: '533', noteType: 'Reproduction note' },
          { tag: '546', noteType: 'Language note' },
        ]),
      },
    ];
    const testData = { instanceIds: [] };

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C6698_');

      // Step 1: the default note types must not be replaced with local ones
      InstanceNoteTypes.getInstanceNoteTypesViaApi({ limit: 200, query: 'cql.allRecords=1' }).then(
        ({ instanceNoteTypes }) => {
          records.forEach(({ notes }) => {
            notes.forEach(({ noteType }) => {
              const tenantNoteTypes = instanceNoteTypes.filter(({ name }) => name === noteType);

              expect(tenantNoteTypes, `Note type "${noteType}"`).to.have.lengthOf(1);
              expect(tenantNoteTypes[0].source, `Source of "${noteType}"`).to.equal('folio');
            });
          });
        },
      );

      // Steps 2-3 (via API): the file of the records is imported with the default job profile
      DataImport.createMarcFile({
        fileName: marcFileName,
        records: records.map(({ title, notes }) => [
          { tag: '245', indicators: ['1', '0'], content: `$a ${title}` },
          ...notes.map(({ tag, value }) => ({
            tag,
            indicators: ['\\', '\\'],
            content: `$a ${value}`,
          })),
        ]),
      });
      DataImport.uploadFileViaApi(
        marcFileName,
        marcFileName,
        DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
      ).then((response) => {
        testData.instanceIds = response.map(({ instance }) => instance.id);
        expect(testData.instanceIds).to.have.lengthOf(records.length);
      });

      cy.createTempUser([Permissions.inventoryAll.gui]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(testData.user.userId);
      testData.instanceIds.forEach((instanceId) => {
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instanceId);
      });
      FileManager.deleteFile(`cypress/fixtures/${marcFileName}`);
    });

    it(
      'C6698 Check the default mapping of Notes from the MARC record to the Inventory Instance record (promin)',
      { tags: ['edgeCases', 'promin', 'C6698'] },
      () => {
        // Steps 2-3: the import is done in "before" via API (it is the same job profile)
        // Step 4: Go to Inventory -> find the imported instances
        // Step 5: Check the Instance notes section: it contains the notes of the incoming file
        records.forEach(({ title, notes }) => {
          InventoryInstances.searchByTitle(title);
          InventoryInstances.selectInstance();
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened();
          notes.forEach(({ noteType, value }) => {
            InventoryInstance.checkInstanceNotes(noteType, value);
          });
        });
      },
    );
  });
});
