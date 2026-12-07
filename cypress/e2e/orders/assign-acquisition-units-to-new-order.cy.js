import { ORDER_TYPES } from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { OrderEditForm, Orders } from '../../support/fragments/orders';
import AcquisitionUnits from '../../support/fragments/settings/acquisitionUnits/acquisitionUnits';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import InteractorsTools from '../../support/utils/interactorsTools';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Orders', () => {
  const testData = {
    organization: {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C3640_Organization_${getRandomPostfix()}`,
    },
    acquisitionUnit: AcquisitionUnits.getDefaultAcquisitionUnit({
      name: `AT_C3640_AcqUnit_${getRandomPostfix()}`,
    }),
  };

  before('Create test data', () => {
    cy.clearLocalStorage();
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization);
    AcquisitionUnits.createAcquisitionUnitViaApi(testData.acquisitionUnit);
    // The unit protects its orders, the admin must be a member to delete the order in "after"
    cy.getAdminUserDetails().then((adminUser) => {
      AcquisitionUnits.assignUserViaApi(adminUser.id, testData.acquisitionUnit.id);
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiOrdersOrdersCreate, CapabilitySets.uiOrdersOrdersAcquisitionsUnitsAssign],
      );
      AcquisitionUnits.assignUserViaApi(testData.user.userId, testData.acquisitionUnit.id);

      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Orders.deleteOrderViaApi(testData.orderId);
    Users.deleteViaApi(testData.user.userId);
    AcquisitionUnits.deleteAcquisitionUnitViaApi(testData.acquisitionUnit.id);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C3640 Orders: Assign acquisition units to new order (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C3640'] },
    () => {
      // Steps 1-3: Create a purchase order, assign the acquisition unit to it and save
      Orders.createOrderWithAU(
        { vendor: testData.organization.name, orderType: ORDER_TYPES.ONE_TIME },
        testData.acquisitionUnit.name,
      ).then(({ response }) => {
        testData.orderId = response.body.id;
        InteractorsTools.checkCalloutMessage(
          `The Purchase order - ${response.body.poNumber} has been successfully saved`,
        );
        Orders.checkOrderDetails({ acquisitionUnit: testData.acquisitionUnit.name });
      });

      // Step 4: Remove "Orders: Assign acquisition units to new order" from the user
      cy.logout();
      cy.getAdminToken();
      cy.getCapabilitySetIdViaApi(CapabilitySets.uiOrdersOrdersCreate).then((createSetId) => {
        cy.updateCapabilitySetsForUserApi(testData.user.userId, [createSetId]);
      });
      cy.wait(60_000); // Wait for the changes to take effect
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });

      // Steps 5-6: Create a purchase order, the acquisition units field is disabled
      Orders.clickCreateNewOrder();
      OrderEditForm.verifyOrderInformationSection([
        { label: 'acquisitionUnit', conditions: { disabled: true } },
      ]);
    },
  );
});
