import { DEFAULT_JOB_PROFILE_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import Formats from '../../../support/fragments/settings/inventory/instances/formats';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const marcFileName = `C6696_marcBib_${postfix}.mrc`;
    const titles = {
      oneFormat: `AT_C6696_OneFormat_${postfix}`,
      twoFormats: `AT_C6696_TwoFormats_${postfix}`,
      unknownCode: `AT_C6696_UnknownCode_${postfix}`,
    };
    const unknownFormatCode = 'zzzzz';
    const testData = { instanceIds: [] };

    // The format of the tenant is "<category> -- <term>"; 337 $a = the category, 338 $a = the term,
    // 338 $b = the code, 338 $2 = the source
    const getFormatFields = ({ name, code, source }) => {
      const [category, term] = name.split(' -- ');
      return {
        category,
        term,
        code,
        source,
        field337: { tag: '337', indicators: ['\\', '\\'], content: `$a ${category} $2 rdamedia` },
        field338: {
          tag: '338',
          indicators: ['\\', '\\'],
          content: `$a ${term} $b ${code} $2 ${source}`,
        },
      };
    };
    let formats;

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C6696_');

      // Two formats of the tenant (RDA carrier ones) are used by the records
      Formats.getViaApi({ limit: 500, query: 'cql.allRecords=1' }).then((tenantFormats) => {
        const rdaFormats = tenantFormats.filter(
          ({ name, source }) => source === 'rdacarrier' && name.includes(' -- '),
        );
        expect(rdaFormats.length, 'RDA carrier formats of the tenant').to.be.greaterThan(1);
        formats = rdaFormats.slice(0, 2).map(getFormatFields);

        // Step 2 (via API): the file of the records is imported with the default job profile
        DataImport.createMarcFile({
          fileName: marcFileName,
          records: [
            [
              { tag: '245', indicators: ['1', '0'], content: `$a ${titles.oneFormat}` },
              formats[0].field337,
              formats[0].field338,
            ],
            [
              { tag: '245', indicators: ['1', '0'], content: `$a ${titles.twoFormats}` },
              formats[0].field337,
              formats[1].field337,
              formats[0].field338,
              formats[1].field338,
            ],
            [
              { tag: '245', indicators: ['1', '0'], content: `$a ${titles.unknownCode}` },
              { tag: '337', indicators: ['\\', '\\'], content: '$a unmediated $2 rdamedia' },
              {
                tag: '338',
                indicators: ['\\', '\\'],
                content: `$a unknown carrier $b ${unknownFormatCode} $2 rdacarrier`,
              },
            ],
          ],
        });
        DataImport.uploadFileViaApi(
          marcFileName,
          marcFileName,
          DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
        ).then((response) => {
          testData.instanceIds = response.map(({ instance }) => instance.id);
          expect(testData.instanceIds).to.have.lengthOf(Object.keys(titles).length);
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

    const openInstance = (title) => {
      InventoryInstances.searchByTitle(title);
      InventoryInstances.selectInstance();
      InventoryInstance.waitLoading();
      InventoryInstance.waitInstanceRecordViewOpened();
    };

    it(
      'C6696 Check the default mapping of Format from the MARC record to the Inventory Instance record (promin)',
      { tags: ['edgeCases', 'promin', 'C6696'] },
      () => {
        // Steps 1-3: the import is done in "before" via API (it is the same job profile), then
        // Inventory is opened
        // Step 4: Search for the titles one by one: the "Format" of every Instance
        // (the view shows Category, Term, Code and Source of the format)
        // NOTE: the case says that 337 $a / 338 $a are paired by order. Actually the format is
        // looked up by the 338 $b code in the formats of the tenant, and its Category, Term, Code
        // and Source are displayed (337 is not mapped). With consistent RDA data the result is the
        // same as in the case, so the records have such data only.
        // One 337 + one 338
        openInstance(titles.oneFormat);
        InstanceRecordView.verifyInstanceFormat(
          formats[0].category,
          formats[0].term,
          formats[0].code,
          formats[0].source,
        );

        // Two 337 + two 338: two formats
        openInstance(titles.twoFormats);
        formats.forEach(({ category, term, code, source }) => {
          InstanceRecordView.verifyInstanceFormat(category, term, code, source);
        });

        // 338 with a code that isn't in the formats of the tenant: no format
        openInstance(titles.unknownCode);
        InstanceRecordView.verifyInstanceFormat('No value set-');
      },
    );
  });
});
