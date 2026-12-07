import { INVENTORY_SEARCH_INSTANCE_FILTERS } from '../../../../support/constants';
import { Permissions } from '../../../../support/dictionary';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import { NewOrder, Orders } from '../../../../support/fragments/orders';
import SelectInstanceModal from '../../../../support/fragments/orders/modals/selectInstanceModal';
import OrderDetails from '../../../../support/fragments/orders/orderDetails';
import OrderLineEditForm from '../../../../support/fragments/orders/orderLineEditForm';
import { NewOrganization, Organizations } from '../../../../support/fragments/organizations';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Search in "Select instance" plugin', () => {
    describe('Filters', () => {
      const randomPostfix = getRandomPostfix();
      const dateUpdatedAccordion = INVENTORY_SEARCH_INSTANCE_FILTERS.DATE_UPDATED;
      const invalidDateError = SelectInstanceModal.dateCreatedErrorMessage;
      const instanceTitle = `AT_C594441_Instance_${randomPostfix}`;
      const organization = NewOrganization.getDefaultOrganization();
      organization.name = `AT_C594441_Org_${randomPostfix}`;
      const testData = {};

      before('Create user and test data', () => {
        cy.getAdminToken();
        InventoryInstances.deleteInstanceByTitleViaApi('C594441_');

        // The own record guarantees that the search has the only result
        InventoryInstance.createInstanceViaApi({ instanceTitle }).then(({ instanceData }) => {
          testData.instanceId = instanceData.instanceId;
        });

        // The order in the status "Pending": the "Select instance" plug-in is opened from its PO line
        Organizations.createOrganizationViaApi(organization).then(() => {
          Orders.createOrderViaApi(
            NewOrder.getDefaultOngoingOrder({ vendorId: organization.id }),
          ).then((createdOrder) => {
            testData.order = createdOrder;
          });
        });

        cy.createTempUser([
          Permissions.uiInventoryViewInstances.gui,
          Permissions.uiOrdersCreate.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;

          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.ordersPath,
            waiter: Orders.waitLoading,
          });
        });
      });

      after('Delete user and test data', () => {
        cy.getAdminToken(false);
        Orders.deleteOrderViaApi(testData.order.id);
        Organizations.deleteOrganizationViaApi(organization.id);
        InventoryInstance.deleteInstanceViaApi(testData.instanceId);
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C594441 "Select Instance" plugin | Validation of "From" / "To" boxes in "Date updated" filter (promin)',
        { tags: ['extendedPath', 'promin', 'C594441'] },
        () => {
          // Precondition: "Title look-up" on the PO line adding page opens the plug-in,
          // the "Instance" tab is selected
          Orders.selectOrderByPONumber(testData.order.poNumber);
          OrderDetails.selectAddPOLine();
          OrderLineEditForm.clickTitleLookUpButton();
          InventorySearchAndFilter.instanceTabIsDefault();

          // Step 1: search by the title of the own record (instead of "*") - the record is displayed
          SelectInstanceModal.searchByName(instanceTitle);
          InventorySearchAndFilter.verifyNumberOfSearchResults(1);
          InventorySearchAndFilter.verifySearchResult(instanceTitle);
          InventorySearchAndFilter.toggleAccordionByName(dateUpdatedAccordion);

          // Step 2: year only - both boxes are highlighted, "Please enter a valid date"
          InventorySearchAndFilter.fillDateFilterValues(dateUpdatedAccordion, '1923', '1925');
          InventorySearchAndFilter.checkErrorsForDateFilterFields(
            dateUpdatedAccordion,
            invalidDateError,
            invalidDateError,
          );

          // Step 3: Apply - the same errors
          InventorySearchAndFilter.clickApplyInDateFilter(dateUpdatedAccordion);
          InventorySearchAndFilter.checkErrorsForDateFilterFields(
            dateUpdatedAccordion,
            invalidDateError,
            invalidDateError,
          );

          // Step 4: dd-mm-yyyy - the "From" box is highlighted, the result list is not updated
          InventorySearchAndFilter.fillDateFilterValues(
            dateUpdatedAccordion,
            '10-01-1923',
            '30-01-1925',
          );
          InventorySearchAndFilter.checkErrorsForDateFilterFields(
            dateUpdatedAccordion,
            invalidDateError,
          );
          InventorySearchAndFilter.verifyNumberOfSearchResults(1);
          InventorySearchAndFilter.verifySearchResult(instanceTitle);

          // Step 5: Apply - both boxes are highlighted
          InventorySearchAndFilter.clickApplyInDateFilter(dateUpdatedAccordion);
          InventorySearchAndFilter.checkErrorsForDateFilterFields(
            dateUpdatedAccordion,
            invalidDateError,
            invalidDateError,
          );

          // Step 6: "From" is greater than "To"
          InventorySearchAndFilter.fillDateFilterValues(
            dateUpdatedAccordion,
            '2024-12-07',
            '2024-12-05',
          );

          // Step 7: Apply - "Start date is greater than end date", the result list is not updated
          InventorySearchAndFilter.clickApplyInDateFilter(dateUpdatedAccordion);
          InventorySearchAndFilter.checkDateOrderErrorInDateFilter(dateUpdatedAccordion);
          InventorySearchAndFilter.verifyNumberOfSearchResults(1);
          InventorySearchAndFilter.verifySearchResult(instanceTitle);

          // Step 8: Reset all - the search box and the "Date updated" boxes are cleared, no errors
          SelectInstanceModal.clickResetAllButton();
          SelectInstanceModal.checkSearchInputCleared();
          InventorySearchAndFilter.verifyDateFilterValues(dateUpdatedAccordion, '', '');
          InventorySearchAndFilter.verifyNoErrorsForDateFilterFields(dateUpdatedAccordion);
        },
      );
    });
  });
});
