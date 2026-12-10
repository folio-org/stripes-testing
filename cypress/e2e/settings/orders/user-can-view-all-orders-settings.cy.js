import CapabilitySets from '../../../support/dictionary/capabilitySets';
import ListConfiguration from '../../../support/fragments/settings/orders/listConfiguration';
import RoutingAddress from '../../../support/fragments/settings/orders/routingAddress';
import SettingOrdersNavigationMenu from '../../../support/fragments/settings/orders/settingOrdersNavigationMenu';
import SettingsOrders from '../../../support/fragments/settings/orders/settingsOrders';
import SettingsPane from '../../../support/fragments/settings/settingsPane';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('Orders', () => {
  describe('Settings (Orders)', () => {
    let user;

    before('Create test data', () => {
      cy.createTempUser([]).then((userProperties) => {
        user = userProperties;

        cy.assignCapabilitiesToExistingUser(user.userId, [], [CapabilitySets.uiOrdersSettingsView]);

        cy.login(user.username, user.password, {
          path: TopMenu.settingsOrdersPath,
          waiter: SettingsOrders.waitLoadingOrderSettings,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user.userId);
    });

    it(
      'C512 Settings (Orders): Can view all settings (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C512'] },
      () => {
        // Step 6: Confirm the user can open every Orders settings heading and view its pane
        // General
        SettingOrdersNavigationMenu.selectApprovals();
        SettingsPane.checkPaneIsOpened('Approvals');
        SettingOrdersNavigationMenu.selectClosingPurchaseOrderReasons();
        SettingsPane.checkPaneIsOpened('Closing purchase order reasons');
        SettingOrdersNavigationMenu.selectOrderTemplates();
        SettingsPane.checkPaneIsOpened('Order templates');
        SettingOrdersNavigationMenu.selectOrderTemplateCategories();
        SettingsPane.checkPaneIsOpened('Order template categories');
        SettingOrdersNavigationMenu.selectPurchaseOrderLinesLimit();
        SettingsOrders.waitLoadingPurchaseOrderLinesLimit();
        SettingOrdersNavigationMenu.selectOpeningPurchaseOrders();
        SettingsOrders.waitLoadingOpeningPurchaseOrders();
        SettingOrdersNavigationMenu.selectAcquisitionMethods();
        SettingsPane.checkPaneIsOpened('Acquisition methods');
        SettingOrdersNavigationMenu.selectCustomFieldsPurchaseOrders();
        SettingsPane.checkPaneIsOpened('Custom fields');
        SettingOrdersNavigationMenu.selectCustomFieldsPurchaseOrderLines();
        SettingsPane.checkPaneIsOpened('Custom fields');

        // PO Number
        SettingOrdersNavigationMenu.selectPONumberEdit();
        SettingsOrders.waitLoadingEditPONumber();
        SettingOrdersNavigationMenu.selectPrefixes();
        SettingsPane.checkPaneIsOpened('Prefixes');
        SettingOrdersNavigationMenu.selectSuffixes();
        SettingsPane.checkPaneIsOpened('Suffixes');

        // Inventory interactions
        SettingOrdersNavigationMenu.selectInstanceMatching();
        SettingsPane.checkPaneIsOpened('Instance matching');
        SettingOrdersNavigationMenu.selectInventoryInteractionsDefaults();
        SettingsPane.checkPaneIsOpened('Inventory interactions defaults');
        SettingOrdersNavigationMenu.selectInstanceStatus();
        SettingsOrders.waitLoadingInstanceStatus();
        SettingOrdersNavigationMenu.selectInstanceType();
        SettingsOrders.waitLoadingInstanceType();
        SettingOrdersNavigationMenu.selectLoanType();
        SettingsOrders.waitLoadingLoanType();

        // Routing
        SettingOrdersNavigationMenu.selectRoutingAddress();
        RoutingAddress.waitLoading();
        SettingOrdersNavigationMenu.selectListConfiguration();
        ListConfiguration.waitLoading();
      },
    );
  });
});
