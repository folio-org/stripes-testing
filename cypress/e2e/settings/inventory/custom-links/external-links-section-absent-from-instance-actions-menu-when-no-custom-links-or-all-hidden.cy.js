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
      const linkNamePrefix = 'AT_C1538614_';
      const testData = {
        user: {},
        instanceTitle: `AT_C1538614_Instance_${postfix}`,
        hiddenLinks: [
          {
            name: `${linkNamePrefix}Hidden 1_${linkSuffix}`,
            linkText: `Hidden link 1 ${linkSuffix}`,
            link: `https://hidden1.example.com/${postfix}/{{UUID}}`,
            show: false,
            source: 'local',
          },
          {
            name: `${linkNamePrefix}Hidden 2_${linkSuffix}`,
            linkText: `Hidden link 2 ${linkSuffix}`,
            link: `https://hidden2.example.com/${postfix}/{{UUID}}`,
            show: false,
            source: 'local',
          },
        ],
      };

      // Precondition "no custom links are configured" is tenant-wide: all existing links are
      // deleted in "before" (the test is nonParallel)
      before('Create test data', () => {
        cy.getAdminToken();
        CustomLinks.getViaApi({ limit: 1000 }).then((links) => {
          links.forEach((existingLink) => CustomLinks.deleteViaApi(existingLink.id));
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
        CustomLinks.getViaApi({ limit: 1000 }).then((links) => {
          links
            .filter((link) => link.name.startsWith(linkNamePrefix))
            .forEach((testLink) => CustomLinks.deleteViaApi(testLink.id));
        });
      });

      it(
        'C1538614 External links section is absent from Instance Actions menu when no custom links are configured or all configured links have Show disabled (promin)',
        { tags: ['criticalPath', 'promin', 'C1538614', 'nonParallel'] },
        () => {
          // Step 1: Open any Instance record, click Actions
          InventoryInstances.searchByTitle(testData.instanceTitle);
          InventoryInstances.selectInstance();
          InstanceRecordView.verifyInstanceRecordViewOpened();
          InstanceRecordView.verifyNoExternalLinksSection();

          // Step 2: Create two custom links with Show unchecked (via API instead of Settings UI,
          // as the test user has the permission to manage custom links), reopen Inventory,
          // open any Instance record, click Actions
          CustomLinks.createViaApi(testData.hiddenLinks[0]);
          CustomLinks.createViaApi(testData.hiddenLinks[1]);
          cy.visit(TopMenu.inventoryPath);
          InventoryInstances.waitContentLoading();
          InventoryInstances.searchByTitle(testData.instanceTitle);
          InventoryInstances.selectInstance();
          InstanceRecordView.verifyInstanceRecordViewOpened();
          InstanceRecordView.verifyNoExternalLinksSection();
        },
      );
    });
  });
});
