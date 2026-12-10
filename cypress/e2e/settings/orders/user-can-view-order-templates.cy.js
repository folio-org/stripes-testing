import CapabilitySets from '../../../support/dictionary/capabilitySets';
import OrderTemplates from '../../../support/fragments/settings/orders/orderTemplates';
import { ORDERS_SETTINGS_LABELS } from '../../../support/fragments/settings/orders/settingOrdersNavigationMenu';
import SettingsOrders from '../../../support/fragments/settings/orders/settingsOrders';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

const otherOrdersSettings = Object.values(ORDERS_SETTINGS_LABELS).filter(
  (label) => label !== ORDERS_SETTINGS_LABELS.ORDER_TEMPLATES,
);

describe('Orders', () => {
  describe('Settings (Orders)', () => {
    const testData = {
      orderTemplate: OrderTemplates.getDefaultOrderTemplate({
        additionalProperties: {
          templateName: `AT_C163340_OrderTemplate_${getRandomPostfix()}`,
        },
      }),
    };

    before('Create test data', () => {
      cy.getAdminToken();
      OrderTemplates.createOrderTemplateViaApi(testData.orderTemplate);

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;

        cy.assignCapabilitiesToExistingUser(
          testData.user.userId,
          [],
          [CapabilitySets.uiOrdersSettingsOrderTemplatesView],
        );

        cy.login(testData.user.username, testData.user.password, {
          path: SettingsMenu.ordersOrderTemplatesPath,
          waiter: OrderTemplates.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      OrderTemplates.deleteOrderTemplateViaApi(testData.orderTemplate.id);
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      'C163340 Settings (Orders): Can view Order Templates (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C163340'] },
      () => {
        // List of order templates is visible, other Orders settings are not
        OrderTemplates.checkTemplateCreated(testData.orderTemplate.templateName);
        SettingsOrders.verifyOptionsAbsentInSettingsOrders(otherOrdersSettings);
      },
    );
  });
});
