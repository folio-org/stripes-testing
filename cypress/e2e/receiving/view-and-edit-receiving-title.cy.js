import { APPLICATION_NAMES, ORDER_STATUSES, POLINE_DETAILS_FIELDS } from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { BasicOrderLine, NewOrder, OrderLines, Orders } from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { ReceivingDetails, ReceivingEditForm, Receivings } from '../../support/fragments/receiving';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Receiving', () => {
  let testData;

  before('Create test data and login', () => {
    const postfix = getRandomPostfix();

    testData = {
      organization: {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C163337_Organization_${postfix}`,
      },
      orderLineTitle: `AT_C163337_Title_${postfix}`,
      editedPublisher: `AT_C163337_Publisher_${postfix}`,
    };

    cy.clearLocalStorage();
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    cy.getAcquisitionMethodsApi({ query: 'value="Other"' }).then(({ body }) => {
      [testData.acquisitionMethod] = body.acquisitionMethods;
    });

    cy.then(() => {
      Orders.createOrderViaApi(
        NewOrder.getDefaultOrder({ vendorId: testData.organization.id }),
      ).then((order) => {
        testData.order = order;

        OrderLines.createOrderLineViaApi(
          BasicOrderLine.getDefaultOrderLine({
            title: testData.orderLineTitle,
            purchaseOrderId: order.id,
            acquisitionMethod: testData.acquisitionMethod.id,
          }),
        );
        Orders.updateOrderViaApi({ ...order, workflowStatus: ORDER_STATUSES.OPEN });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiReceivingEdit],
      );

      cy.login(testData.user.username, testData.user.password);
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      Receivings.waitLoading();
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Orders.deleteOrderViaApi(testData.order.id);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C163337 Receiving: View, edit (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C163337'] },
    () => {
      // Step 5: Navigate to the Receiving app, find a title, open its details and check "Edit" button
      Receivings.searchByParameter({ value: testData.orderLineTitle });
      Receivings.assertReceivingResults([testData.orderLineTitle]);
      Receivings.selectFromResultsList(testData.orderLineTitle);
      ReceivingDetails.checkTitlePaneIsDisplayed(testData.orderLineTitle);
      ReceivingDetails.verifyEditButtonState({ disabled: false });

      // Step 6: Click "Edit" button, edit details and save changes
      ReceivingDetails.openReceivingEditForm();
      ReceivingEditForm.fillItemDetailsFields({ publisher: testData.editedPublisher });
      ReceivingEditForm.clickSaveButton();
      ReceivingDetails.checkTitlePaneIsDisplayed(testData.orderLineTitle);
      ReceivingDetails.checkReceivingDetails({
        information: [{ key: POLINE_DETAILS_FIELDS.PUBLISHER, value: testData.editedPublisher }],
      });
    },
  );
});
