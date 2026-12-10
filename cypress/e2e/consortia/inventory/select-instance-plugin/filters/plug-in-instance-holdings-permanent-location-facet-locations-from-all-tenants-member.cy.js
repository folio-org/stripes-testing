import {
  INVENTORY_SEARCH_HOLDINGS_FILTERS_MEMBER,
  ITEM_STATUS_NAMES,
} from '../../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../../support/dictionary/affiliations';
import Permissions from '../../../../../support/dictionary/permissions';
import InventoryHoldings from '../../../../../support/fragments/inventory/holdings/inventoryHoldings';
import InventoryInstances from '../../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../../support/fragments/inventory/inventorySearchAndFilter';
import InventoryItems from '../../../../../support/fragments/inventory/item/inventoryItems';
import QuickMarcEditor from '../../../../../support/fragments/quickMarcEditor';
import { NewOrder, Orders } from '../../../../../support/fragments/orders';
import OrderDetails from '../../../../../support/fragments/orders/orderDetails';
import OrderLineEditForm from '../../../../../support/fragments/orders/orderLineEditForm';
import SelectInstanceModal from '../../../../../support/fragments/orders/modals/selectInstanceModal';
import { NewOrganization, Organizations } from '../../../../../support/fragments/organizations';
import ConsortiumManager from '../../../../../support/fragments/settings/consortium-manager/consortium-manager';
import Locations from '../../../../../support/fragments/settings/tenant/location-setup/locations';
import ServicePoints from '../../../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import TopMenu from '../../../../../support/fragments/topMenu';
import Users from '../../../../../support/fragments/users/users';
import getRandomPostfix, { getRandomLetters } from '../../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Search in "Select instance" plugin', () => {
    describe('Filters', () => {
      describe('Consortia', () => {
        const randomPostfix = getRandomPostfix();
        const randomLetters = getRandomLetters(5);
        const instancePrefix = `AT_C423642_Instance_${randomPostfix}`;
        const folioInstanceTitle = `${instancePrefix}_1_FOLIO`;
        const marcInstanceTitle = `${instancePrefix}_2_MARC`;
        const organization = NewOrganization.getDefaultOrganization();
        organization.name = `AT_C423642_Org_${randomPostfix}`;
        const locationAccordionName =
          INVENTORY_SEARCH_HOLDINGS_FILTERS_MEMBER.HOLDINGS_PERMANENT_LOCATION;
        const heldbyAccordionName = INVENTORY_SEARCH_HOLDINGS_FILTERS_MEMBER.HELD_BY;
        const userPermissions = [
          Permissions.uiInventoryViewInstances.gui,
          Permissions.uiOrdersCreate.gui,
          Permissions.uiOrdersEdit.gui,
        ];
        // Own locations: 1A/1B/1C - Member 1 (College), 2A/2B/2C - Member 2 (University). The
        // "Holdings permanent location" facet has the locations of the Holdings: 1A, 1B and 2A, 2B
        // (1C and 2C are the own locations of the Items of instance 2, they are not in this facet)
        const locationKeys = {
          [Affiliations.College]: ['1A', '1B', '1C'],
          [Affiliations.University]: ['2A', '2B', '2C'],
        };
        const locations = { [Affiliations.College]: {}, [Affiliations.University]: {} };
        const servicePoints = {};
        const referenceData = {};
        const createdOrders = {};
        const testData = {};

        // Instance 1 (FOLIO): Holdings in 1A/2A, Items without an own location. Instance 2 (MARC):
        // Holdings in 1B/2B, Items in 1C/2C
        const memberTenantData = [
          {
            affiliation: Affiliations.College,
            tenantName: tenantNames.college,
            folioLocationKey: '1A',
            marcLocationKey: '1B',
            itemLocationKey: '1C',
          },
          {
            affiliation: Affiliations.University,
            tenantName: tenantNames.university,
            folioLocationKey: '2A',
            marcLocationKey: '2B',
            itemLocationKey: '2C',
          },
        ];

        const createLocation = (affiliation, key) => {
          const { location } = Locations.getDefaultLocation({
            servicePointId: servicePoints[affiliation].id,
            locationName: `ATC423642${key}${randomLetters}`,
          });

          Locations.createViaApi(location).then((createdLocation) => {
            locations[affiliation][key] = createdLocation;
          });
        };

        // Holdings with the own location for an instance and an Item in them; an Item without an
        // own permanent location has the location of its Holdings as the effective location
        const createHoldingsAndItem = ({
          instanceId,
          affiliation,
          locationKey,
          itemLocationKey,
        }) => {
          cy.setTenant(affiliation);
          InventoryHoldings.getHoldingsFolioSource().then((folioSource) => {
            InventoryHoldings.createHoldingRecordViaApi({
              instanceId,
              permanentLocationId: locations[affiliation][locationKey].id,
              sourceId: folioSource.id,
            }).then((createdHoldings) => {
              InventoryItems.createItemViaApi({
                holdingsRecordId: createdHoldings.id,
                materialType: { id: referenceData[affiliation].materialTypeId },
                permanentLoanType: { id: referenceData[affiliation].loanTypeId },
                status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                ...(itemLocationKey
                  ? { permanentLocation: { id: locations[affiliation][itemLocationKey].id } }
                  : {}),
              });
            });
          });
        };

        // The facet has the permanent locations of the Holdings of the found instances
        const verifyHoldingsLocationsInFacet = () => {
          [
            [Affiliations.College, ['1A', '1B'], tenantNames.college],
            [Affiliations.University, ['2A', '2B'], tenantNames.university],
          ].forEach(([affiliation, keys, tenantName]) => {
            keys.forEach((key) => {
              SelectInstanceModal.verifyEcsLocationFilterOptionAvailable(
                locationAccordionName,
                locations[affiliation][key].name,
                tenantName,
              );
            });
          });
        };

        before('Create test data and user', () => {
          cy.resetTenant();
          cy.getAdminToken();
          [Affiliations.College, Affiliations.University, Affiliations.Consortia].forEach(
            (affiliation) => {
              cy.withinTenant(affiliation, () => {
                InventoryInstances.deleteFullInstancesByTitleViaApi('C423642_');
              });
            },
          );

          // Reference data and the own locations of the Member tenants
          memberTenantData.forEach(({ affiliation }) => {
            cy.setTenant(affiliation);
            referenceData[affiliation] = {};
            ServicePoints.getViaApi({ limit: 1, query: 'name<>"*auto*"' }).then((points) => {
              [servicePoints[affiliation]] = points;
              locationKeys[affiliation].forEach((key) => createLocation(affiliation, key));
            });
            cy.getLoanTypes({ limit: 1, query: 'name<>"AT_*"' }).then((loanTypes) => {
              referenceData[affiliation].loanTypeId = loanTypes[0].id;
            });
            cy.getMaterialTypes({ limit: 1, query: 'source<>local' }).then((materialType) => {
              referenceData[affiliation].materialTypeId = materialType.id;
            });
          });

          // The order of Member 1 in the status "Pending" (the TestRail precondition)
          cy.setTenant(Affiliations.College);
          Organizations.createOrganizationViaApi(organization).then(() => {
            Orders.createOrderViaApi(
              NewOrder.getDefaultOngoingOrder({ vendorId: organization.id }),
            ).then((createdOrder) => {
              createdOrders.collegeOrder = createdOrder;
            });
          });

          // Shared instances: FOLIO and MARC, created in Central
          cy.resetTenant();
          cy.getInstanceTypes({ limit: 1, query: 'source<>local' }).then((instanceTypes) => {
            InventoryInstances.createFolioInstanceViaApi({
              instance: { instanceTypeId: instanceTypes[0].id, title: folioInstanceTitle },
            }).then((createdInstance) => {
              testData.folioInstanceId = createdInstance.instanceId;
            });
          });
          cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, [
            { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
            { tag: '245', content: `$a ${marcInstanceTitle}`, indicators: ['1', '1'] },
          ]).then((instanceId) => {
            testData.marcInstanceId = instanceId;
          });

          // Holdings and Items of the Member tenants (the table of the precondition):
          // instance 1 - an Item without an own location, instance 2 - an Item with an own location
          cy.then(() => {
            memberTenantData.forEach((data) => {
              createHoldingsAndItem({
                instanceId: testData.folioInstanceId,
                affiliation: data.affiliation,
                locationKey: data.folioLocationKey,
              });
              createHoldingsAndItem({
                instanceId: testData.marcInstanceId,
                affiliation: data.affiliation,
                locationKey: data.marcLocationKey,
                itemLocationKey: data.itemLocationKey,
              });
            });
          });

          // The user: created in Member 1 (the test starts there), with the affiliation to
          // Central (automatic) and the permissions in Central and Member 1
          cy.then(() => {
            cy.setTenant(Affiliations.College);
            cy.createTempUser(userPermissions).then((userProperties) => {
              testData.user = userProperties;

              cy.resetTenant();
              cy.assignPermissionsToExistingUser(testData.user.userId, userPermissions);
            });
          }).then(() => {
            cy.setTenant(Affiliations.College);
            cy.login(testData.user.username, testData.user.password, {
              path: TopMenu.ordersPath,
              waiter: Orders.waitLoading,
            });
            ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college);
          });
        });

        after('Delete user and test data', () => {
          cy.resetTenant();
          cy.getAdminToken(false);

          cy.setTenant(Affiliations.College);
          Orders.deleteOrderViaApi(createdOrders.collegeOrder.id);
          Organizations.deleteOrganizationViaApi(organization.id);
          Users.deleteViaApi(testData.user.userId);

          // Holdings and Items of the Member tenants are removed before the shared instances
          memberTenantData.forEach(({ affiliation }) => {
            cy.setTenant(affiliation);
            InventoryInstances.deleteFullInstancesByTitleViaApi(instancePrefix);
            Object.values(locations[affiliation]).forEach((location) => {
              Locations.deleteViaApi(location);
            });
          });
        });

        it(
          'C423642 Locations from all existing tenants displays in "Holdings permanent location" facet of "Select instance" plug-in opened from "Member" tenant (promin)',
          { tags: ['extendedPathECS', 'promin', 'C423642'] },
          () => {
            // The location of another Member tenant: the Holdings of the MARC instance are there
            const otherTenantLocation = locations[Affiliations.University]['2B'];
            const otherTenantName = tenantNames.university;

            // Steps 1-2: the order in the status "Pending" - Actions > "Add PO line" - the
            // "Title look-up" link opens the "Select instance" plug-in
            Orders.selectOrderByPONumber(createdOrders.collegeOrder.poNumber);
            OrderDetails.selectAddPOLine();
            OrderLineEditForm.clickTitleLookUpButton();

            // Step 3: the "Holdings" tab - it is selected, the accordion is collapsed
            SelectInstanceModal.switchToHoldings();
            InventorySearchAndFilter.holdingsTabIsDefault();
            InventorySearchAndFilter.verifyAccordionByNameExpanded(locationAccordionName, false);

            // Step 4: uncheck the selected option of the "Held by" facet
            InventorySearchAndFilter.clearDefaultFilter(heldbyAccordionName);
            InventorySearchAndFilter.toggleAccordionByName(heldbyAccordionName);
            InventorySearchAndFilter.verifyNumberOfSelectedOptionsInMultiSelectFilter(
              heldbyAccordionName,
              0,
            );

            // Step 5: expand the "Holdings permanent location" accordion - the locations are shown
            InventorySearchAndFilter.toggleAccordionByName(locationAccordionName);
            SelectInstanceModal.checkOptionsWithCountersExistInAccordion(locationAccordionName);

            // Step 6: type a location name of another Member tenant - it is displayed
            SelectInstanceModal.typeNotFullValueInMultiSelectFilterFieldAndCheck(
              locationAccordionName,
              otherTenantLocation.name,
              `${otherTenantLocation.name} (${otherTenantName})`,
            );

            // Step 7: clear the input, search for both instances - the permanent locations of the
            // Holdings of the current and the other Member tenants are in the facet (1A, 2A, 1B, 2B)
            SelectInstanceModal.clearMultiSelectFilterInput(locationAccordionName);
            SelectInstanceModal.searchByName(instancePrefix);
            InventorySearchAndFilter.verifySearchResult(folioInstanceTitle);
            InventorySearchAndFilter.verifySearchResult(marcInstanceTitle);
            verifyHoldingsLocationsInFacet();

            // Step 8: select the location of the other tenant - the instance with the Holdings in
            // this location is displayed
            InventorySearchAndFilter.verifyNumberOfSelectedOptionsInMultiSelectFilter(
              locationAccordionName,
              0,
            );
            SelectInstanceModal.selectEcsLocationFilterOption(
              locationAccordionName,
              otherTenantLocation.name,
              otherTenantName,
            );
            InventorySearchAndFilter.verifyNumberOfSearchResults(1);
            InventorySearchAndFilter.verifySearchResult(marcInstanceTitle);

            // Step 9: the "Item" tab - the search box, the results and the facet are cleared
            InventorySearchAndFilter.switchToItem();
            InventorySearchAndFilter.itemTabIsDefault();
            SelectInstanceModal.checkTableContent();
            SelectInstanceModal.checkSearchInputCleared();

            // Steps 10-11: uncheck the "Held by" option; expand the accordion - the locations are
            // shown, nothing is selected in the facet
            InventorySearchAndFilter.clearDefaultFilter(heldbyAccordionName);
            InventorySearchAndFilter.toggleAccordionByName(heldbyAccordionName);
            InventorySearchAndFilter.toggleAccordionByName(locationAccordionName);
            SelectInstanceModal.checkOptionsWithCountersExistInAccordion(locationAccordionName);
            InventorySearchAndFilter.verifyNumberOfSelectedOptionsInMultiSelectFilter(
              locationAccordionName,
              0,
            );

            // Step 12: the same search - the locations of the current and other tenants are there
            SelectInstanceModal.searchByName(instancePrefix);
            InventorySearchAndFilter.verifySearchResult(folioInstanceTitle);
            InventorySearchAndFilter.verifySearchResult(marcInstanceTitle);
            verifyHoldingsLocationsInFacet();

            // Step 13: the location of the other tenant finds the instance with the Holdings in it
            SelectInstanceModal.selectEcsLocationFilterOption(
              locationAccordionName,
              otherTenantLocation.name,
              otherTenantName,
            );
            InventorySearchAndFilter.verifyNumberOfSearchResults(1);
            InventorySearchAndFilter.verifySearchResult(marcInstanceTitle);
          },
        );
      });
    });
  });
});
