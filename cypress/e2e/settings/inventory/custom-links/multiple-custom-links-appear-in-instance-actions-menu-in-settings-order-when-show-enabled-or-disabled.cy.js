import { Permissions } from '../../../../support/dictionary';
import InstanceRecordView from '../../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix, { getRandomLetters } from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Custom links', () => {
      const postfix = getRandomPostfix();
      // custom link name and text are limited to 40 characters, so a short suffix is used for them
      const linkSuffix = getRandomLetters(6);
      const testData = {
        user: {},
        instanceTitle: `AT_C1538613_Instance_${postfix}`,
        linkA: {
          name: `AT_C1538613_Link A_${linkSuffix}`,
          linkText: `View in Catalog A ${linkSuffix}`,
          link: `https://catalog-a.example.com/${postfix}/{{UUID}}`,
          show: true,
          source: 'local',
        },
        linkB: {
          name: `AT_C1538613_Link B_${linkSuffix}`,
          linkText: `View in Catalog B ${linkSuffix}`,
          link: `https://catalog-b.example.com/${postfix}/{{UUID}}`,
          show: false,
          source: 'local',
        },
        linkC: {
          name: `AT_C1538613_Link C_${linkSuffix}`,
          linkText: `Catalog C ${linkSuffix}`,
          link: `https://catalog-c.example.com/${postfix}/{{UUID}}`,
          show: true,
          source: 'local',
        },
      };

      before('Create test data', () => {
        cy.getAdminToken();
        // links are created one by one to keep the configuration order: A, B, C
        CustomLinks.createViaApi(testData.linkA).then(({ id }) => {
          testData.linkA.id = id;
          CustomLinks.createViaApi(testData.linkB).then(({ id: linkBId }) => {
            testData.linkB.id = linkBId;
            CustomLinks.createViaApi(testData.linkC).then(({ id: linkCId }) => {
              testData.linkC.id = linkCId;
            });
          });
        });
        InventoryInstance.createInstanceViaApi({ instanceTitle: testData.instanceTitle }).then(
          ({ instanceData }) => {
            testData.instanceId = instanceData.instanceId;
          },
        );
        cy.createTempUser([
          Permissions.uiSettingsInventoryManageInstanceCustomLinks.gui,
          Permissions.uiInventoryViewInstances.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;
          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.inventoryPath,
            waiter: InventoryInstances.waitContentLoading,
          });
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(testData.user.userId);
        InventoryInstance.deleteInstanceViaApi(testData.instanceId);
        CustomLinks.deleteViaApi(testData.linkA.id);
        CustomLinks.deleteViaApi(testData.linkB.id);
        CustomLinks.deleteViaApi(testData.linkC.id);
      });

      it(
        'C1538613 Multiple custom links appear in Instance Actions menu in Settings configuration order when some links have Show enabled and others have Show disabled (promin)',
        { tags: ['criticalPath', 'promin', 'C1538613'] },
        () => {
          // Step 1: Open any Instance record, click the "Actions" menu
          InventoryInstances.searchByTitle(testData.instanceTitle);
          InventoryInstances.selectInstance();
          InstanceRecordView.verifyInstanceRecordViewOpened();
          InstanceRecordView.verifyExternalLinksSection({
            orderedLinkTexts: [testData.linkA.linkText, testData.linkC.linkText],
            absentLinkTexts: [testData.linkB.linkText],
          });
        },
      );
    });
  });
});
