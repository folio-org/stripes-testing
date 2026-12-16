import CapabilitySets from '../../support/dictionary/capabilitySets';
import { NewOrder, OrderDetails, OrderEditForm, Orders } from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import AcquisitionUnits from '../../support/fragments/settings/acquisitionUnits/acquisitionUnits';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Orders', () => {
  const testData = {
    organization: {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C3641_Organization_${getRandomPostfix()}`,
    },
    acquisitionUnit: AcquisitionUnits.getDefaultAcquisitionUnit({
      name: `AT_C3641_AcqUnit_${getRandomPostfix()}`,
    }),
  };

  before('Create test data', () => {
    cy.clearLocalStorage();
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization);
    AcquisitionUnits.createAcquisitionUnitViaApi(testData.acquisitionUnit);
    // The unit protects its orders, the admin must be a member to create and delete the order
    cy.getAdminUserDetails().then((adminUser) => {
      AcquisitionUnits.assignUserViaApi(adminUser.id, testData.acquisitionUnit.id);
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [
          CapabilitySets.uiOrdersOrdersCreate,
          CapabilitySets.uiOrdersOrdersEdit,
          CapabilitySets.uiOrdersOrdersAcquisitionsUnitsManage,
        ],
      );
      AcquisitionUnits.assignUserViaApi(testData.user.userId, testData.acquisitionUnit.id);
    });

    // Step 1: Create an order with the admin user and assign it to the acquisition unit
    cy.then(() => {
      Orders.createOrderViaApi({
        ...NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
        acqUnitIds: [testData.acquisitionUnit.id],
      }).then((order) => {
        testData.order = order;
      });
    });

    cy.then(() => {
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Orders.deleteOrderViaApi(testData.order.id);
    Users.deleteViaApi(testData.user.userId);
    AcquisitionUnits.deleteAcquisitionUnitViaApi(testData.acquisitionUnit.id);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C3641 Orders: Manage acquisition units (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C3641'] },
    () => {
      // Step 2: Edit the order, the "Acquisition units" field is editable
      Orders.selectOrderByPONumber(testData.order.poNumber);
      OrderDetails.openOrderEditForm();
      OrderEditForm.verifyOrderInformationSection([
        {
          label: 'acquisitionUnit',
          conditions: { disabled: false, selected: [testData.acquisitionUnit.name] },
        },
      ]);

      // Step 3: Remove "Orders: Manage acquisitions units" from the user, log out and log back in
      cy.logout();
      cy.getAdminToken();
      cy.getCapabilitySetIdViaApi(CapabilitySets.uiOrdersOrdersCreate).then((createSetId) => {
        cy.getCapabilitySetIdViaApi(CapabilitySets.uiOrdersOrdersEdit).then((editSetId) => {
          cy.updateCapabilitySetsForUserApi(testData.user.userId, [createSetId, editSetId]);
        });
      });
      cy.wait(60_000); // Wait for the changes to take effect
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.ordersPath,
        waiter: Orders.waitLoading,
      });

      // Step 4: Edit the order again, the field is inactive but displays the assigned unit
      Orders.selectOrderByPONumber(testData.order.poNumber);
      OrderDetails.openOrderEditForm();
      OrderEditForm.verifyOrderInformationSection([
        {
          label: 'acquisitionUnit',
          conditions: { disabled: true, selected: [testData.acquisitionUnit.name] },
        },
      ]);
    },
  );
});
