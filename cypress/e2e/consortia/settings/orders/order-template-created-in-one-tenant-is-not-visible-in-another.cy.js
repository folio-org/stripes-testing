import { APPLICATION_NAMES } from '../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import OrderEditForm from '../../../../support/fragments/orders/orderEditForm';
import Orders from '../../../../support/fragments/orders/orders';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import OrderTemplateForm from '../../../../support/fragments/settings/orders/orderTemplateForm';
import OrderTemplates from '../../../../support/fragments/settings/orders/orderTemplates';
import SettingOrdersNavigationMenu from '../../../../support/fragments/settings/orders/settingOrdersNavigationMenu';
import TopMenu from '../../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Settings (Orders)', () => {
    const capabilitySets = [
      CapabilitySets.uiOrdersOrdersCreate,
      CapabilitySets.uiOrdersSettingsOrderTemplatesCreate,
    ];
    const testData = {};

    before('Create test data', () => {
      const postfix = getRandomPostfix();

      testData.collegeTemplateName = `AT_C356789_OrderTemplate_college_${postfix}`;
      testData.universityTemplateName = `AT_C356789_OrderTemplate_university_${postfix}`;

      cy.clearLocalStorage();

      cy.resetTenant();
      cy.getAdminToken();

      // Precondition: User #1 is created in central tenant and affiliated with Tenant A (college)
      cy.createTempUser([]).then((userProperties) => {
        testData.collegeUser = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.collegeUser.userId, [], capabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.collegeUser.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.collegeUser.userId, [], capabilitySets);
        cy.resetTenant();
      });

      // Precondition: User #2 is created in central tenant and affiliated with Tenant B (university)
      cy.createTempUser([]).then((userProperties) => {
        testData.universityUser = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.universityUser.userId, [], capabilitySets);
        cy.assignAffiliationToUser(Affiliations.University, testData.universityUser.userId);
        cy.setTenant(Affiliations.University);
        cy.assignCapabilitiesToExistingUser(testData.universityUser.userId, [], capabilitySets);
        cy.resetTenant();
      });

      // Precondition: User #1 is on "Orders" pane in "Settings" app of Tenant A (college)
      cy.then(() => {
        cy.login(testData.collegeUser.username, testData.collegeUser.password, {
          path: TopMenu.settingsOrdersPath,
          waiter: Orders.waitSettingsPageLoading,
        });
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.collegeUser.userId);
      Users.deleteViaApi(testData.universityUser.userId);

      cy.setTenant(Affiliations.College);
      OrderTemplates.getOrderTemplateByNameViaApi(testData.collegeTemplateName).then((template) => {
        if (template) OrderTemplates.deleteOrderTemplateViaApi(template.id);
      });

      cy.setTenant(Affiliations.University);
      OrderTemplates.getOrderTemplateByNameViaApi(testData.universityTemplateName).then(
        (template) => {
          if (template) OrderTemplates.deleteOrderTemplateViaApi(template.id);
        },
      );
    });

    it(
      'C356789 ECS | A user can not view order template created by another tenant user and vice versa (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C356789'] },
      () => {
        // Step 1: User #1 clicks General->Order templates on "Orders" pane
        SettingOrdersNavigationMenu.selectOrderTemplates();
        OrderTemplates.waitLoading();

        // Step 2: User #1 clicks "New" button
        OrderTemplates.clickNewOrderTemplateButton();

        // Step 3: User #1 fills all mandatory fields and clicks "Save"
        OrderTemplateForm.fillInfoSectionFields({ templateName: testData.collegeTemplateName });
        OrderTemplateForm.clickSaveButton();
        OrderTemplates.checkTemplateCreated(testData.collegeTemplateName);

        // Step 4: User #2 clicks General->Order templates on "Orders" pane
        cy.logout();
        cy.login(testData.universityUser.username, testData.universityUser.password, {
          path: TopMenu.settingsOrdersPath,
          waiter: Orders.waitSettingsPageLoading,
        });
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.university);
        SettingOrdersNavigationMenu.selectOrderTemplates();
        OrderTemplates.waitLoading();
        OrderTemplates.checkTemplateAbsent(testData.collegeTemplateName);

        // Step 5: User #2 clicks "New" button
        OrderTemplates.clickNewOrderTemplateButton();

        // Step 6: User #2 fills all mandatory fields and clicks "Save"
        OrderTemplateForm.fillInfoSectionFields({ templateName: testData.universityTemplateName });
        OrderTemplateForm.clickSaveButton();
        OrderTemplates.checkTemplateCreated(testData.universityTemplateName);

        // Step 7: User #2 goes to "Orders" app and clicks "Order" button on "Search & filter" pane
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();

        // Step 8: User #2 clicks Actions->New on "Orders" pane
        Orders.clickCreateNewOrder();

        // Step 9: User #2 clicks "Template name" dropdown
        OrderEditForm.checkOrderTemplateOptions({
          present: [testData.universityTemplateName],
          absent: [testData.collegeTemplateName],
        });

        // Step 10: User #1 goes to "Orders" app and clicks "Order" button on "Search & filter" pane
        cy.logout();
        cy.login(testData.collegeUser.username, testData.collegeUser.password, {
          path: TopMenu.settingsOrdersPath,
          waiter: Orders.waitSettingsPageLoading,
        });
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();

        // Step 11: User #1 clicks Actions->New on "Orders" pane
        Orders.clickCreateNewOrder();

        // Step 12: User #1 clicks "Template name" dropdown
        OrderEditForm.checkOrderTemplateOptions({
          present: [testData.collegeTemplateName],
          absent: [testData.universityTemplateName],
        });
      },
    );
  });
});
