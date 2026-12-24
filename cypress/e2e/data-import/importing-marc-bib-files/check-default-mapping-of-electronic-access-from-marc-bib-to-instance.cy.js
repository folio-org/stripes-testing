import { DEFAULT_JOB_PROFILE_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import UrlRelationship from '../../../support/fragments/settings/inventory/instance-holdings-item/urlRelationship';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const marcFileName = `C6697_marcBib_${postfix}.mrc`;
    // 856 2nd indicator -> relationship (a blank or any other value -> "No information provided")
    const variants = [
      { indicator: '0', relationship: 'Resource', titleWord: 'Zero' },
      { indicator: '1', relationship: 'Version of resource', titleWord: 'One' },
      { indicator: '2', relationship: 'Related resource', titleWord: 'Two' },
      { indicator: '\\', relationship: 'No information provided', titleWord: 'Blank' },
      { indicator: '8', relationship: 'No information provided', titleWord: 'Eight' },
    ].map((variant, index) => ({
      ...variant,
      // a distinct word in every title: the keyword search doesn't tell apart the digits only
      title: `AT_C6697_Ind2${variant.titleWord}_${postfix}`,
      uri: `https://example.org/AT_C6697_${index}_${postfix}`,
      linkText: `AT_C6697_LinkText_${index}`,
      materialsSpecified: `AT_C6697_Materials_${index}`,
      urlPublicNote: `AT_C6697_PublicNote_${index}`,
    }));
    const testData = { instanceIds: [] };

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C6697_');

      // The relationships of the case are the defaults of the tenant
      UrlRelationship.getViaApi({ limit: 100, query: 'cql.allRecords=1' }).then((relationships) => {
        const names = relationships.map(({ name }) => name);
        expect(names, 'URL relationships of the tenant').to.include.members(
          variants.map(({ relationship }) => relationship),
        );
      });

      // Steps 1-2 (via API): the file of the records is imported with the default job profile
      DataImport.createMarcFile({
        fileName: marcFileName,
        records: variants.map(
          ({ indicator, title, uri, linkText, materialsSpecified, urlPublicNote }) => [
            { tag: '245', indicators: ['1', '0'], content: `$a ${title}` },
            {
              tag: '856',
              indicators: ['4', indicator],
              content: `$u ${uri} $y ${linkText} $3 ${materialsSpecified} $z ${urlPublicNote}`,
            },
          ],
        ),
      });
      DataImport.uploadFileViaApi(
        marcFileName,
        marcFileName,
        DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
      ).then((response) => {
        testData.instanceIds = response.map(({ instance }) => instance.id);
        expect(testData.instanceIds).to.have.lengthOf(variants.length);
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
      'C6697 Check the default mapping of Electronic access from the MARC record to the Inventory Instance record (promin)',
      { tags: ['edgeCases', 'promin', 'C6697'] },
      () => {
        // Steps 1-3: the import is done in "before" via API (it is the same job profile), then
        // Inventory is opened
        // Step 4: Search for the titles one by one and check the Electronic access section:
        // Relationship (856 2nd indicator), URI ($u), Link text ($y), Materials specified ($3),
        // URL public note ($z)
        variants.forEach(
          ({ title, relationship, uri, linkText, materialsSpecified, urlPublicNote }) => {
            InventoryInstances.searchByTitle(title);
            InventoryInstances.selectInstance();
            InventoryInstance.waitLoading();
            InventoryInstance.waitInstanceRecordViewOpened();
            InventoryInstance.checkElectronicAccessValues(
              relationship,
              uri,
              linkText,
              materialsSpecified,
              urlPublicNote,
            );
          },
        );
      },
    );
  });
});
