import { APPLICATION_NAMES } from '../../../../support/constants';
import { Permissions } from '../../../../support/dictionary';
import InstanceRecordView from '../../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import CustomLinks from '../../../../support/fragments/settings/inventory/instances/customLinks';
import SettingsInventory, {
  INVENTORY_SETTINGS_TABS,
} from '../../../../support/fragments/settings/inventory/settingsInventory';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Settings', () => {
    describe('Custom links', () => {
      const postfix = getRandomPostfix();
      const testData = {
        user: {},
        instanceTitle: `Custom link resource ${postfix}`,
        indexTitle: `CustomLinkIndexTitle_${postfix}`,
        linkName: `Custom link ${postfix}`,
        linkText: `External link ${postfix}`,
      };

      const customLinkUrls = (instanceId, hrid, instanceTitle) => [
        {
          link: 'https://example.com/id={{UUID}}&hrid={{HRID}}',
          expectedUrl: `https://example.com/id=${instanceId}&hrid=${hrid}`,
        },
        {
          link: 'https://example.com/id={{UUID}}&title={{indexTitle}}',
          expectedUrl: `https://example.com/id=${instanceId}&title=${encodeURI(instanceTitle)}`,
        },
        {
          link: 'https://example.com/hrid={{HRID}}&title={{indexTitle}}',
          expectedUrl: `https://example.com/hrid=${hrid}&title=${encodeURI(instanceTitle)}`,
        },
        {
          link: 'https://example.com/id={{UUID}}&hrid={{HRID}}&title={{indexTitle}}',
          expectedUrl: `https://example.com/id=${instanceId}&hrid=${hrid}&title=${encodeURI(instanceTitle)}`,
        },
      ];

      function openCustomLinksSettings() {
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS);
        SettingsInventory.goToSettingsInventory();
        SettingsInventory.selectSettingsTab(INVENTORY_SETTINGS_TABS.CUSTOM_LINKS);
        CustomLinks.waitLoading();
      }

      function openInstanceRecord() {
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVENTORY);
        InventoryInstances.searchByTitle(testData.instanceId);
        InventoryInstances.selectInstance();
        InstanceRecordView.verifyInstanceRecordViewOpened();
      }

      before('Create custom link, instance and user', () => {
        cy.getAdminToken();
        InventoryInstance.createInstanceViaApi({ instanceTitle: testData.instanceTitle }).then(
          ({ instanceData }) => {
            testData.instanceId = instanceData.instanceId;

            cy.getInstanceById(testData.instanceId).then((instance) => {
              testData.hrid = instance.hrid;
              return cy.updateInstance({ ...instance, indexTitle: testData.indexTitle });
            });
          },
        );

        cy.createTempUser([
          Permissions.uiSettingsInventoryManageInstanceCustomLinks.gui,
          Permissions.uiInventoryViewCreateEditInstances.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;
          cy.login(testData.user.username, testData.user.password);
          openCustomLinksSettings();
          CustomLinks.create({
            name: testData.linkName,
            linkText: testData.linkText,
            link: customLinkUrls(testData.instanceId, testData.hrid, testData.instanceTitle)[0]
              .link,
          });
          CustomLinks.verifyCreated(testData.linkName);
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        if (testData.user.userId) Users.deleteViaApi(testData.user.userId);
        if (testData.instanceId) InventoryInstance.deleteInstanceViaApi(testData.instanceId);
        CustomLinks.getViaApi({ limit: 100 }).then((links) => {
          const testLink = links.find((link) => link.name === testData.linkName);
          if (testLink) return CustomLinks.deleteViaApi(testLink.id);
        });
      });

      it(
        'Custom link URL resolves multi-parameter combinations in the Instance Actions menu when Query string is updated in Settings',
        { tags: ['extendedPath', 'promin', 'C1464349'] },
        () => {
          const scenarios = customLinkUrls(
            testData.instanceId,
            testData.hrid,
            testData.instanceTitle,
          );
          cy.window().then((window) => {
            cy.stub(window, 'open').as('openCustomLink');
          });

          scenarios.forEach(({ link, expectedUrl }, index) => {
            if (index > 0) {
              openCustomLinksSettings();
              CustomLinks.updateLink(testData.linkName, link);
            }

            openInstanceRecord();
            InstanceRecordView.verifyInstanceHridValue(testData.hrid);
            InstanceRecordView.verifyIndexTitle(testData.indexTitle);
            cy.get('@openCustomLink').then((openWindow) => openWindow.resetHistory());
            InstanceRecordView.clickCustomLink(testData.linkText);
            cy.get('@openCustomLink').should('have.been.calledWith', expectedUrl, '_blank');
            InventoryInstance.closeInstancePage(testData.instanceTitle, true);
          });
        },
      );
    });
  });
});
