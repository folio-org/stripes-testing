import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  ORDER_FORMAT_NAMES,
  ORDER_TYPES,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
import NewOrderModal from '../../../support/fragments/inventory/modals/newOrderModal';
import BrowseContributors from '../../../support/fragments/inventory/search/browseContributors';
import {
  OrderDetails,
  OrderEditForm,
  OrderLineDetails,
  OrderLineEditForm,
  OrderLines,
  Orders,
} from '../../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Orders', () => {
  describe('Consortium (Orders)', () => {
    const centralCapabilitySets = [CapabilitySets.uiInventoryInstanceView];
    const memberCapabilitySets = [
      CapabilitySets.uiInventoryHoldingsCreate,
      CapabilitySets.uiInventoryInstanceCreate,
      CapabilitySets.uiInventoryInstanceOrderCreate,
      CapabilitySets.uiInventoryItemCreate,
      CapabilitySets.uiOrdersOrdersCreate,
    ];
    const testData = {};

    before('Create test data', () => {
      const postfix = getRandomPostfix();

      testData.instanceTitle = `AT_C417048_FolioInstance_${postfix}`;
      testData.contributorName = `AT_C417048_Contributor_${postfix}`;
      testData.publisherName = `AT_C417048_Publisher_${postfix}`;
      testData.organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C417048_Organization_${postfix}`,
      };

      cy.clearLocalStorage();
      cy.resetTenant();
      cy.getAdminToken();

      // Preconditions 3, 4: shared FOLIO instance in central tenant with contributor and publisher
      cy.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
        BrowseContributors.getContributorNameTypes().then(([contributorNameType]) => {
          cy.createInstance({
            instance: {
              instanceTypeId: instanceTypes[0].id,
              title: testData.instanceTitle,
              contributors: [
                {
                  name: testData.contributorName,
                  contributorNameTypeId: contributorNameType.id,
                  primary: true,
                },
              ],
              publication: [{ publisher: testData.publisherName }],
            },
          }).then((instanceId) => {
            testData.instanceId = instanceId;
            cy.getInstanceById(instanceId).then((instance) => {
              testData.instanceHrid = instance.hrid;
            });
          });
        });
      });

      // Vendor organization in the member tenant (college)
      cy.setTenant(Affiliations.College);
      Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
        testData.organization.id = organizationId;
      });
      cy.resetTenant();

      // Preconditions 2, 5: user is created in central tenant and affiliated with the member tenant
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], centralCapabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.user.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.user.userId, [], memberCapabilitySets);
        cy.resetTenant();
      });

      // Preconditions 5, 6: user switched the active affiliation to the member tenant
      // and is on "Inventory" app with search results for the shared instance
      cy.then(() => {
        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        InventorySearchAndFilter.clearDefaultHeldbyFilter();
        InventorySearchAndFilter.searchInstanceByTitle(testData.instanceTitle);
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);

      cy.setTenant(Affiliations.College);
      if (testData.poNumber) {
        Orders.getOrdersApi({ query: `"poNumber"=="${testData.poNumber}"` }).then((orders) => {
          if (orders.length) {
            Orders.deleteOrderViaApi(orders[0].id);
          }
        });
      }
      Organizations.deleteOrganizationViaApi(testData.organization.id);

      cy.resetTenant();
      InventoryInstance.deleteInstanceViaApi(testData.instanceId);
    });

    it(
      'C417048 User can create order from shared instance in Member tenant (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C417048'] },
      () => {
        // Step 1: Open record with shared Instance from Precondition #3 by clicking on it
        InventoryInstances.selectInstance();
        InstanceRecordView.waitLoading();
        InventoryInstance.checkSharedTextInDetailView();

        // Step 2: Click "Actions" button => Select "New order" option
        InventoryInstance.openCreateNewOrderModal();

        // Step 3: Leave "PO number" field empty and click "Create" button
        NewOrderModal.clickCreateButton();
        OrderEditForm.checkButtonsConditions([
          { label: 'Cancel', conditions: { disabled: false } },
          { label: 'Add POL', conditions: { disabled: true } },
        ]);
        OrderEditForm.getOrderNumber().then((poNumber) => {
          testData.poNumber = poNumber;

          // Step 4: Fill in all mandatory fields with valid data
          OrderEditForm.fillOrderFields({
            orderInfo: {
              orderType: ORDER_TYPES.ONE_TIME,
              organizationName: testData.organization.name,
            },
          });
          OrderEditForm.checkButtonsConditions([
            { label: 'Add POL', conditions: { disabled: false } },
          ]);

          // Step 5: Click "Add POL" button
          OrderEditForm.clickAddPolButton();
          OrderLineEditForm.checkButtonsConditions([
            { label: 'Cancel', conditions: { disabled: false } },
            { label: 'Save & close', conditions: { disabled: false } },
          ]);

          // Step 6: Fill in all mandatory fields with valid data
          OrderLineEditForm.fillOrderLineFields({
            poLineDetails: {
              acquisitionMethod: ACQUISITION_METHOD_NAMES_IN_PROFILE.APPROVAL_PLAN,
              orderFormat: ORDER_FORMAT_NAMES.OTHER,
            },
            costDetails: {
              physicalUnitPrice: '10',
              quantityPhysical: '1',
            },
          });

          // Step 7: Click "Save & close" button
          OrderLineEditForm.clickSaveButton({ orderLineCreated: true, orderLineUpdated: false });
          OrderDetails.verifyOrderTitle(`Purchase order - ${poNumber}`);
          OrderDetails.verifyPOLCount(1);
          OrderDetails.checkOrderLinesTableContent([{ poLineTitle: testData.instanceTitle }]);

          // Step 8: Click on a record with PO line in "PO lines" accordion
          OrderDetails.openPolDetails(testData.instanceTitle);
          OrderLineDetails.verifyLinesDetailTitle(`PO Line details - ${poNumber}-1`);
          OrderLineDetails.checkLinkedInstancesTableContent([
            {
              title: testData.instanceTitle,
              contributors: testData.contributorName,
              publisher: testData.publisherName,
            },
          ]);
          OrderLines.verifyPackageTitlesCount(1);

          // Step 9: Click on a link in record with Instance from Precondition #3
          OrderLines.openLinkedInstance({ shouldExpand: false });
          InstanceRecordView.verifyInstanceIsOpened(testData.instanceTitle);
          InstanceRecordView.verifyInstanceHridValue(testData.instanceHrid);
          InstanceRecordView.openAcquisitionAccordion();
          InstanceRecordView.verifyMemberTenantSubAccordionInAcquisitionAccordion(
            `${testData.poNumber}-1`,
          );
        });
      },
    );
  });
});
