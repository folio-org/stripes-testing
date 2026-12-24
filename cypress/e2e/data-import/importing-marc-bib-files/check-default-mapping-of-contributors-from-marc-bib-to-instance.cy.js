import { DEFAULT_JOB_PROFILE_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import ContributorTypes from '../../../support/fragments/settings/inventory/instances/contributorTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const marcFileName = `C6695_marcBib_${postfix}.mrc`;
    const noValue = 'No value set-';
    const primaryValue = 'Primary';
    const nameTypes = {
      personal: 'Personal name',
      corporate: 'Corporate name',
      meeting: 'Meeting name',
    };
    const freeText = 'Quizzical operator';
    const unknownCode = 'zzz';
    const contributorTypeCodes = { author: 'aut', illustrator: 'ill', editor: 'edt' };
    const testData = { instanceIds: [] };
    // Every record has one contributor: the title of the record = its variant
    let variants;
    const getTitle = (key) => `AT_C6695_${key}_${postfix}`;
    const contributorName = (key) => `AT_C6695_Contributor_${key}_${postfix}`;

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C6695_');

      // The contributor types of the tenant: the names of the ones used by the variants below
      ContributorTypes.getViaApi({ limit: 500, query: 'cql.allRecords=1' }).then((types) => {
        const typeNames = {};
        Object.entries(contributorTypeCodes).forEach(([key, code]) => {
          const type = types.find((contributorType) => contributorType.code === code);
          expect(type, `contributor type with code "${code}"`).to.not.equal(undefined);
          typeNames[key] = type.name;
        });

        // $4 - the code, $e/$j - the spelled out value (in lower case it has to match the name of a
        // contributor type too, the punctuation at its end is ignored)
        variants = [
          {
            key: 'Code4Only',
            field: { tag: '100', indicators: ['1', '\\'] },
            subfields: `$4 ${contributorTypeCodes.author}`,
            expected: {
              nameType: nameTypes.personal,
              type: typeNames.author,
              freeText: noValue,
              primary: primaryValue,
            },
          },
          {
            key: 'SpelledOutE',
            field: { tag: '700', indicators: ['1', '\\'] },
            subfields: `$e ${typeNames.illustrator.toLowerCase()}.`,
            expected: {
              nameType: nameTypes.personal,
              type: typeNames.illustrator,
              freeText: noValue,
              primary: noValue,
            },
          },
          {
            key: 'FreeTextE',
            field: { tag: '110', indicators: ['2', '\\'] },
            subfields: `$e ${freeText}`,
            expected: {
              nameType: nameTypes.corporate,
              type: noValue,
              freeText,
              primary: primaryValue,
            },
          },
          {
            key: 'InvalidCode4ValidE',
            field: { tag: '710', indicators: ['2', '\\'] },
            subfields: `$4 ${unknownCode} $e ${typeNames.editor.toLowerCase()}`,
            expected: {
              nameType: nameTypes.corporate,
              type: typeNames.editor,
              freeText: noValue,
              primary: noValue,
            },
          },
          {
            // MODSOURMAN-837 changed the precedence on purpose (the case still says that "$e" goes
            // first): the code of $4 wins over a different valid value of $e
            key: 'Code4BeatsE',
            field: { tag: '700', indicators: ['1', '\\'] },
            subfields: `$4 ${contributorTypeCodes.editor} $e ${typeNames.illustrator.toLowerCase()}`,
            expected: {
              nameType: nameTypes.personal,
              type: typeNames.editor,
              freeText: noValue,
              primary: noValue,
            },
          },
          {
            // MODSOURMAN-837: the first VALID repeated $4 is mapped (the case says "the first
            // occurrence")
            key: 'RepeatedCode4',
            field: { tag: '700', indicators: ['1', '\\'] },
            subfields: `$4 ${unknownCode} $4 ${contributorTypeCodes.illustrator}`,
            expected: {
              nameType: nameTypes.personal,
              type: typeNames.illustrator,
              freeText: noValue,
              primary: noValue,
            },
          },
          {
            key: 'NoTypeAtAll',
            field: { tag: '700', indicators: ['1', '\\'] },
            subfields: '',
            expected: {
              nameType: nameTypes.personal,
              type: noValue,
              freeText: noValue,
              primary: noValue,
            },
          },
          {
            key: 'MeetingFreeTextJ',
            field: { tag: '111', indicators: ['2', '\\'] },
            subfields: `$j ${freeText}`,
            expected: {
              nameType: nameTypes.meeting,
              type: noValue,
              freeText,
              primary: primaryValue,
            },
          },
          {
            key: 'MeetingSpelledOutJ',
            field: { tag: '711', indicators: ['2', '\\'] },
            subfields: `$j ${typeNames.author.toLowerCase()}`,
            expected: {
              nameType: nameTypes.meeting,
              type: typeNames.author,
              freeText: noValue,
              primary: noValue,
            },
          },
        ];

        // Step 2 (via API): the file of the records is imported with the default job profile
        DataImport.createMarcFile({
          fileName: marcFileName,
          records: variants.map(({ key, field, subfields }) => [
            { tag: '245', indicators: ['1', '0'], content: `$a ${getTitle(key)}` },
            {
              ...field,
              content: `$a ${contributorName(key)}${subfields ? ` ${subfields}` : ''}`,
            },
          ]),
        });
        DataImport.uploadFileViaApi(
          marcFileName,
          marcFileName,
          DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
        ).then((response) => {
          testData.instanceIds = response.map(({ instance }) => instance.id);
          expect(testData.instanceIds).to.have.lengthOf(variants.length);
        });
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
      'C6695 Check the default mapping of Contributors from the MARC record to the Inventory Instance record (promin)',
      { tags: ['edgeCases', 'promin', 'C6695'] },
      () => {
        // Steps 1-3: the import is done in "before" via API (it is the same job profile), then
        // Inventory is opened
        // Step 4: Search for the titles one by one: the Contributor of every Instance
        // (the order of the columns: Name type, Name, Type, Free text, Primary)
        variants.forEach(({ key, expected }) => {
          InventoryInstances.searchByTitle(getTitle(key));
          InventoryInstances.selectInstance();
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened();
          InventoryInstance.verifyContributor(0, 0, expected.nameType);
          InventoryInstance.verifyContributor(0, 1, contributorName(key));
          InventoryInstance.verifyContributor(0, 2, expected.type);
          InventoryInstance.verifyContributor(0, 3, expected.freeText);
          InventoryInstance.verifyContributor(0, 4, expected.primary);
        });
      },
    );
  });
});
