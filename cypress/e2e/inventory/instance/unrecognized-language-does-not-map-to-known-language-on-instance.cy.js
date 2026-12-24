import { Permissions } from '../../../support/dictionary';
import InstanceRecordEdit from '../../../support/fragments/inventory/instanceRecordEdit';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Instance', () => {
    const postfix = getRandomPostfix();
    const noValue = 'No value set-';
    const undeterminedLanguage = 'Undetermined';
    const languageToChoose = 'Afar';
    // DEVIATION FROM TESTRAIL: the case creates an instance with `"languages": [""]` and expects
    // "Undetermined" in the view and an empty required "Language" field in "Edit". The storage drops
    // the empty string now (`[""]` is saved as `[]`), so such an instance has no language at all
    // and its "Edit" form has no "Language" row. The case is covered with the codes that are not
    // known languages and still reach the UI ("zyx" looks like an ISO code, "Astronaut123" is not
    // a code at all); the empty-string body of the case is checked too (no language, no
    // "Undetermined").
    const instances = [
      {
        key: 'EmptyString',
        languages: [''],
        expectedStoredLanguages: [],
      },
      {
        key: 'UnknownCode',
        languages: ['zyx'],
        expectedStoredLanguages: ['zyx'],
      },
      {
        key: 'NotACode',
        languages: ['Astronaut123'],
        expectedStoredLanguages: ['Astronaut123'],
      },
    ].map((instance) => ({
      ...instance,
      title: `AT_C825432_${instance.key}_${postfix}`,
    }));
    const testData = { instanceIds: [] };

    before('Create test data', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C825432_');

      // Step 1: the instances are created via API (POST /instance-storage/instances)
      cy.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
        instances.forEach(({ title, languages }) => {
          InventoryInstances.createFolioInstanceViaApi({
            instance: { instanceTypeId: instanceTypes[0].id, title, languages },
          }).then(({ instanceId }) => {
            testData.instanceIds.push(instanceId);
          });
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
    });

    it(
      'C825432 Unrecognizable "Language" don\'t transfer into known language on Instance (promin)',
      { tags: ['edgeCases', 'promin', 'C825432'] },
      () => {
        instances.forEach(({ title, expectedStoredLanguages }, index) => {
          // Step 1: the created instance has the expected languages in the storage
          cy.getInstanceById(testData.instanceIds[index]).then((instance) => {
            expect(instance.languages).to.deep.equal(expectedStoredLanguages);
          });

          // Step 2: find and open the instance: "Undetermined" language (none for the empty string)
          InventoryInstances.searchByTitle(title);
          InventoryInstances.selectInstanceByTitle(title);
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened();
          InventoryInstance.verifyInstanceLanguage(
            expectedStoredLanguages.length ? undeterminedLanguage : noValue,
          );

          // Step 3: Actions >> Edit
          InventoryInstance.editInstance();
          InstanceRecordEdit.waitLoading();
          InstanceRecordEdit.expandDescriptiveDataAccordion();
          if (expectedStoredLanguages.length) {
            // The "Language" field is empty, the instance can't be saved until a language is chosen
            InstanceRecordEdit.verifyLanguageNotChosen();
            InstanceRecordEdit.checkSaveAndCloseButtonDisabledOrNotShown();
            InstanceRecordEdit.chooseLanguage(languageToChoose);
            InstanceRecordEdit.checkButtonsEnabled({ saveAndClose: true });
            InstanceRecordEdit.clickCancelButtonAndCloseWithoutSaving();
          } else {
            // No language, no "Language" row
            InstanceRecordEdit.verifyNoLanguageRows();
            InstanceRecordEdit.clickCancelButton();
          }
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened();
        });
      },
    );
  });
});
