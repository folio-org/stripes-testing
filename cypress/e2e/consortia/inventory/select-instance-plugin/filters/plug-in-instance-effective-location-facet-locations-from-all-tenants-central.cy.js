import {
  INVENTORY_SEARCH_INSTANCE_FILTERS_CENTRAL,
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
        const instancePrefix = `AT_C471482_Instance_${randomPostfix}`;
        const folioInstanceTitle = `${instancePrefix}_1_FOLIO`;
        const marcInstanceTitle = `${instancePrefix}_2_MARC`;
        const organization = NewOrganization.getDefaultOrganization();
        organization.name = `AT_C471482_Org_${randomPostfix}`;
        const locationAccordionName =
          INVENTORY_SEARCH_INSTANCE_FILTERS_CENTRAL.EFFECTIVE_LOCATION_ITEM;
        const userPermissions = [
          Permissions.uiInventoryViewInstances.gui,
          Permissions.uiOrdersCreate.gui,
          Permissions.uiOrdersEdit.gui,
        ];
        // Own locations: 1A/1B/1C - Member 1 (College), 2A/2B/2C - Member 2 (University). The
        // "Effective location (item)" facet has 1A and 2A (Items without an own location - the
        // location of their Holdings is used) and 1C and 2C (Items with an own location, which
        // overrides the location of their Holdings: 1B and 2B)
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
            locationName: `ATC471482${key}${randomLetters}`,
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

        // The facet has the effective locations of the Items: 1A, 2A (the Holdings location of the
        // Items without an own one) and 1C, 2C (the own location of the Items)
        const verifyEffectiveLocationsInFacet = () => {
          [
            [Affiliations.College, ['1A', '1C'], tenantNames.college],
            [Affiliations.University, ['2A', '2C'], tenantNames.university],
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
                InventoryInstances.deleteFullInstancesByTitleViaApi('C471482_');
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

          // The order of Central in the status "Pending" (the TestRail precondition)
          cy.resetTenant();
          Organizations.createOrganizationViaApi(organization).then(() => {
            Orders.createOrderViaApi(
              NewOrder.getDefaultOngoingOrder({ vendorId: organization.id }),
            ).then((createdOrder) => {
              createdOrders.centralOrder = createdOrder;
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

          // The user: created in Central (the test starts there), the affiliation and the
          // permissions are in Central only
          cy.then(() => {
            cy.resetTenant();
            cy.createTempUser(userPermissions).then((userProperties) => {
              testData.user = userProperties;
            });
          }).then(() => {
            cy.login(testData.user.username, testData.user.password, {
              path: TopMenu.ordersPath,
              waiter: Orders.waitLoading,
            });
            ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
          });
        });

        after('Delete user and test data', () => {
          cy.resetTenant();
          cy.getAdminToken(false);

          Orders.deleteOrderViaApi(createdOrders.centralOrder.id);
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
          'C471482 Locations from all existing tenants displays in "Effective location (item)" facet of "Select instance" plug-in opened from "Central" tenant (promin)',
          { tags: ['extendedPathECS', 'promin', 'C471482'] },
          () => {
            // The location of a Member tenant: the Item of the MARC instance is there
            const memberTenantLocation = locations[Affiliations.University]['2C'];
            const memberTenantName = tenantNames.university;

            // Searches for both instances of the preconditions; the effective locations of their
            // Items are in the facet (1A, 2A, 1C, 2C)
            const searchForBothInstances = () => {
              SelectInstanceModal.searchByName(instancePrefix);
              InventorySearchAndFilter.verifySearchResult(folioInstanceTitle);
              InventorySearchAndFilter.verifySearchResult(marcInstanceTitle);
            };
            // Selects the location of the Member tenant - the instance with the Item in it is shown
            const selectMemberTenantLocation = () => {
              InventorySearchAndFilter.verifyNumberOfSelectedOptionsInMultiSelectFilter(
                locationAccordionName,
                0,
              );
              SelectInstanceModal.selectEcsLocationFilterOption(
                locationAccordionName,
                memberTenantLocation.name,
                memberTenantName,
              );
              InventorySearchAndFilter.verifyNumberOfSearchResults(1);
              InventorySearchAndFilter.verifySearchResult(marcInstanceTitle);
            };

            // Steps 1-2: the order in the status "Pending" - Actions > "Add PO line" - the
            // "Title look-up" link opens the "Select instance" plug-in
            Orders.selectOrderByPONumber(createdOrders.centralOrder.poNumber);
            OrderDetails.selectAddPOLine();
            OrderLineEditForm.clickTitleLookUpButton();

            // Step 3: expand the "Effective location (item)" accordion - the locations are shown
            InventorySearchAndFilter.toggleAccordionByName(locationAccordionName);
            SelectInstanceModal.checkOptionsWithCountersExistInAccordion(locationAccordionName);

            // Step 4: type a location name of a Member tenant - it is displayed
            SelectInstanceModal.typeNotFullValueInMultiSelectFilterFieldAndCheck(
              locationAccordionName,
              memberTenantLocation.name,
              `${memberTenantLocation.name} (${memberTenantName})`,
            );

            // Steps 5-6: clear the input, search for both instances - the effective locations of
            // the Items of the Member tenants are in the facet
            SelectInstanceModal.clearMultiSelectFilterInput(locationAccordionName);
            searchForBothInstances();
            verifyEffectiveLocationsInFacet();

            // Step 7: select the location - the instance with the Item in it is displayed
            selectMemberTenantLocation();

            // Step 8: the "Holdings" tab - the search box, the results and the facet are cleared
            SelectInstanceModal.switchToHoldings();
            InventorySearchAndFilter.holdingsTabIsDefault();
            SelectInstanceModal.checkTableContent();
            SelectInstanceModal.checkSearchInputCleared();

            // Steps 9-11: the same search; the locations are in the facet; the location finds the
            // instance
            searchForBothInstances();
            InventorySearchAndFilter.toggleAccordionByName(locationAccordionName);
            verifyEffectiveLocationsInFacet();
            selectMemberTenantLocation();

            // Step 12: the "Item" tab - the search box, the results and the facet are cleared
            InventorySearchAndFilter.switchToItem();
            InventorySearchAndFilter.itemTabIsDefault();
            SelectInstanceModal.checkTableContent();
            SelectInstanceModal.checkSearchInputCleared();

            // Steps 13-15: the same search; the locations are in the facet; the location finds the
            // instance
            searchForBothInstances();
            InventorySearchAndFilter.toggleAccordionByName(locationAccordionName);
            verifyEffectiveLocationsInFacet();
            selectMemberTenantLocation();
          },
        );
      });
    });
  });
});
