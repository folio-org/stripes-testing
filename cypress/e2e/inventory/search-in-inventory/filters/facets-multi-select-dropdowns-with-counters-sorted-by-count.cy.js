import {
  INVENTORY_SEARCH_HOLDINGS_FILTERS,
  INVENTORY_SEARCH_INSTANCE_FILTERS,
  INVENTORY_SEARCH_ITEM_FILTERS,
  ITEM_STATUS_NAMES,
} from '../../../../support/constants';
import Permissions from '../../../../support/dictionary/permissions';
import InventoryHoldings from '../../../../support/fragments/inventory/holdings/inventoryHoldings';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Search in Inventory', () => {
    describe('Filters', () => {
      const randomPostfix = getRandomPostfix();
      const groupPrefixes = {
        A: `AT_C345349_GroupA_${randomPostfix}`,
        B: `AT_C345349_GroupB_${randomPostfix}`,
      };
      // Two disjoint groups of 3 instances. The value X (the index 0) and the value Y (the index 1)
      // of the facet are distributed the other way round: A has X, X, Y; B has X, Y, Y - so the
      // counters of a search of a group are exact (2 and 1) and the first option is different
      const distribution = { A: [0, 0, 1], B: [0, 1, 1] };
      // The languages are fixed codes; the names of the Holdings types and the Material types are
      // taken from the reference data of the env
      const languageCodes = ['eng', 'fre'];
      const facets = {
        language: { accordion: INVENTORY_SEARCH_INSTANCE_FILTERS.LANGUAGE, names: [] },
        holdingsType: { accordion: INVENTORY_SEARCH_HOLDINGS_FILTERS.HOLDINGS_TYPE, names: [] },
        materialType: { accordion: INVENTORY_SEARCH_ITEM_FILTERS.MATERIAL_TYPE, names: [] },
      };
      // The facets of the TestRail steps 1, 4 and 7, which have a multi-select dropdown
      const multiSelectFacets = {
        instance: [
          INVENTORY_SEARCH_INSTANCE_FILTERS.EFFECTIVE_LOCATION_ITEM,
          INVENTORY_SEARCH_INSTANCE_FILTERS.LANGUAGE,
          INVENTORY_SEARCH_INSTANCE_FILTERS.RESOURCE_TYPE,
          INVENTORY_SEARCH_INSTANCE_FILTERS.FORMAT,
          INVENTORY_SEARCH_INSTANCE_FILTERS.MODE_OF_ISSUANCE,
          INVENTORY_SEARCH_INSTANCE_FILTERS.NATURE_OF_CONTENT,
          INVENTORY_SEARCH_INSTANCE_FILTERS.STATISTICAL_CODE,
          INVENTORY_SEARCH_INSTANCE_FILTERS.INSTANCE_STATUS,
          INVENTORY_SEARCH_INSTANCE_FILTERS.TAGS,
        ],
        holdings: [
          INVENTORY_SEARCH_HOLDINGS_FILTERS.EFFECTIVE_LOCATION_ITEM,
          INVENTORY_SEARCH_HOLDINGS_FILTERS.HOLDINGS_PERMANENT_LOCATION,
          INVENTORY_SEARCH_HOLDINGS_FILTERS.HOLDINGS_TYPE,
          INVENTORY_SEARCH_HOLDINGS_FILTERS.STATISTICAL_CODE,
          INVENTORY_SEARCH_HOLDINGS_FILTERS.TAGS,
        ],
        item: [
          INVENTORY_SEARCH_ITEM_FILTERS.ITEM_STATUS,
          INVENTORY_SEARCH_ITEM_FILTERS.EFFECTIVE_LOCATION_ITEM,
          INVENTORY_SEARCH_ITEM_FILTERS.HOLDINGS_PERMANENT_LOCATION,
          INVENTORY_SEARCH_ITEM_FILTERS.MATERIAL_TYPE,
          INVENTORY_SEARCH_ITEM_FILTERS.STATISTICAL_CODE,
          INVENTORY_SEARCH_ITEM_FILTERS.TAGS,
        ],
      };
      const testData = { createdInstances: [] };

      // The expected options of a search of a group: the value with more records is the first
      const getExpectedOptions = (facet, group) => {
        const [valueX, valueY] = facet.names;

        return group === 'A' ? [`${valueX}(2)`, `${valueY}(1)`] : [`${valueY}(2)`, `${valueX}(1)`];
      };

      // The counters come from the search index, which can be behind the data: the search is
      // repeated until the options of the facet are the expected ones
      const verifyFacetOptionsOfGroup = (facet, group) => {
        const expectedOptions = getExpectedOptions(facet, group);

        cy.recurse(
          () => {
            InventorySearchAndFilter.executeSearch(groupPrefixes[group]);
            InventorySearchAndFilter.expandAccordionIfCollapsed(facet.accordion);
            return InventorySearchAndFilter.getMultiSelectFilterOptions(facet.accordion);
          },
          (options) => {
            const actualOptions = options.map((option) => option.replace(/[+-]$/, '').trim());

            return actualOptions.join('|') === expectedOptions.join('|');
          },
          { limit: 6, delay: 5000, timeout: 120_000 },
        );
      };

      before('Create user and test data', () => {
        cy.getAdminToken();
        InventoryInstances.deleteFullInstancesByTitleViaApi('C345349_');

        cy.getInstanceTypes({ limit: 1, query: 'source<>local' }).then((instanceTypes) => {
          cy.getLocations({ limit: 1, query: 'isActive=true' }).then((location) => {
            cy.getHoldingTypes({ limit: 2, query: 'source=folio' }).then((holdingTypes) => {
              cy.getLoanTypes({ limit: 1, query: 'name<>"AT_*"' }).then((loanTypes) => {
                cy.getAllMaterialTypes({ limit: 2, query: 'source<>local' }).then(
                  (materialTypes) => {
                    expect(holdingTypes, 'Holdings types of the env').to.have.length(2);
                    expect(materialTypes, 'Material types of the env').to.have.length(2);
                    facets.language.names = ['English', 'French'];
                    facets.holdingsType.names = holdingTypes.map(({ name }) => name);
                    facets.materialType.names = materialTypes.map(({ name }) => name);

                    Object.entries(distribution).forEach(([group, valueIndexes]) => {
                      valueIndexes.forEach((valueIndex, index) => {
                        InventoryInstances.createFolioInstanceViaApi({
                          instance: {
                            instanceTypeId: instanceTypes[0].id,
                            title: `${groupPrefixes[group]}_${index + 1}`,
                            languages: [languageCodes[valueIndex]],
                          },
                          holdings: [
                            {
                              holdingsTypeId: holdingTypes[valueIndex].id,
                              permanentLocationId: location.id,
                            },
                          ],
                          items: [
                            {
                              status: { name: ITEM_STATUS_NAMES.AVAILABLE },
                              permanentLoanType: { id: loanTypes[0].id },
                              materialType: { id: materialTypes[valueIndex].id },
                            },
                          ],
                        }).then((createdInstance) => {
                          testData.createdInstances.push({
                            instanceId: createdInstance.instanceId,
                            holdingsId: createdInstance.holdingIds[0].id,
                          });
                        });
                      });
                    });
                  },
                );
              });
            });
          });
        });

        cy.createTempUser([Permissions.uiInventoryViewInstances.gui]).then((userProperties) => {
          testData.user = userProperties;

          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.inventoryPath,
            waiter: InventoryInstances.waitContentLoading,
          });
        });
      });

      after('Delete user and test data', () => {
        cy.getAdminToken(false);
        // By ids: the search index can be behind. Items, then holdings, then the instances
        testData.createdInstances.forEach(({ instanceId, holdingsId }) => {
          cy.deleteItemsByHoldingsIdViaApi(holdingsId);
          InventoryHoldings.deleteHoldingRecordViaApi(holdingsId);
          InventoryInstance.deleteInstanceViaApi(instanceId);
        });
        Users.deleteViaApi(testData.user.userId);
      });

      // The facets with a multi-select dropdown of a segment; the first facet shows the options
      // with the counters
      const verifyMultiSelectFacets = (accordionNames) => {
        accordionNames.forEach((accordionName) => {
          InventorySearchAndFilter.expandAccordionIfCollapsed(accordionName);
          InventorySearchAndFilter.verifyMultiSelectFilterExists(accordionName);
        });
      };

      // Searches of the two groups, "Reset all" in between: the counters and the order change
      const verifyCountersAndOrderChange = (facet) => {
        verifyFacetOptionsOfGroup(facet, 'A');
        InventorySearchAndFilter.resetAllAndVerifyNoResultsAppear();
        verifyFacetOptionsOfGroup(facet, 'B');
      };

      it(
        'C345349 Inventory search. Filters are supported by facets (promin)',
        { tags: ['extendedPath', 'promin', 'C345349'] },
        () => {
          // Step 1: Instance segment - the facets have a multi-select dropdown
          InventorySearchAndFilter.instanceTabIsDefault();
          verifyMultiSelectFacets(multiSelectFacets.instance);

          // Step 2: the dropdown of a facet - the options and the counters of the records
          InventorySearchAndFilter.checkOptionsWithCountersExistInAccordion(
            facets.language.accordion,
          );

          // Step 3: several searches, "Reset all" in between - the counters change, the value
          // with the most results is the first
          verifyCountersAndOrderChange(facets.language);
          InventorySearchAndFilter.resetAllAndVerifyNoResultsAppear();

          // Step 4: Holdings segment - the facets have a multi-select dropdown
          InventorySearchAndFilter.switchToHoldings();
          InventorySearchAndFilter.holdingsTabIsDefault();
          verifyMultiSelectFacets(multiSelectFacets.holdings);

          // Step 5: the dropdown of a facet - the options and the counters
          InventorySearchAndFilter.checkOptionsWithCountersExistInAccordion(
            facets.holdingsType.accordion,
          );

          // Step 6: several searches, "Reset all" in between
          verifyCountersAndOrderChange(facets.holdingsType);
          InventorySearchAndFilter.resetAllAndVerifyNoResultsAppear();

          // Step 7: Item segment - the facets have a multi-select dropdown
          InventorySearchAndFilter.switchToItem();
          InventorySearchAndFilter.itemTabIsDefault();
          verifyMultiSelectFacets(multiSelectFacets.item);

          // Step 8: the dropdown of a facet - the options and the counters
          InventorySearchAndFilter.checkOptionsWithCountersExistInAccordion(
            facets.materialType.accordion,
          );

          // Step 9: several searches, "Reset all" in between
          verifyCountersAndOrderChange(facets.materialType);
        },
      );
    });
  });
});
