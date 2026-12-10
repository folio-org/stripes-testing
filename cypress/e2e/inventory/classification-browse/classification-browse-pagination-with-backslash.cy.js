import {
  BROWSE_CLASSIFICATION_OPTIONS,
  INVENTORY_CLASSIFICATION_TYPES,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
import BrowseClassifications from '../../../support/fragments/inventory/search/browseClassifications';
import QuickMarcEditor from '../../../support/fragments/quickMarcEditor';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix, { getRandomLetters } from '../../../support/utils/stringTools';
import ClassificationBrowse, {
  defaultClassificationBrowseIdsAlgorithms,
} from '../../../support/fragments/settings/inventory/instances/classificationBrowse';
import ClassificationTypes from '../../../support/fragments/settings/inventory/classification-types/classificationTypes';

describe('Inventory', () => {
  describe('Instance classification browse', () => {
    const randomPostfix = getRandomPostfix();
    const instanceTitlePrefix = `AT_C869994_Instance_${randomPostfix}`;
    const randomLetters = getRandomLetters(10).toUpperCase();
    const classificationBrowseId = defaultClassificationBrowseIdsAlgorithms[0].id; // 'all'
    const classificationBrowseAlgorithm = defaultClassificationBrowseIdsAlgorithms[0].algorithm;
    // The values contain "\" - the order of the browse list is A0 < A1 < ... < A6. The TestRail
    // records are A1 (MARC, field 050) and A2 (FOLIO); A0 is before them (so "Previous" is
    // always available) and A3-A6 after them (so there are 5 classifications after A1)
    const classificationPrefix = `${randomLetters}A 1.1\\8:100.A`;
    const classificationNumbers = [0, 1, 2, 3, 4, 5, 6].map((number) => {
      return `${classificationPrefix}${number}`;
    });
    const [classificationBefore, marcClassification] = classificationNumbers;
    const capabSetsToAssign = [CapabilitySets.uiInventory];
    const testData = {};

    before('Create user and test data', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C869994_');
      ClassificationBrowse.updateIdentifierTypesAPI(
        classificationBrowseId,
        classificationBrowseAlgorithm,
        [],
      );

      // The id of the LC classification type is not hardcoded
      ClassificationTypes.getClassificationTypesViaApi({
        limit: 1,
        query: `name=="${INVENTORY_CLASSIFICATION_TYPES.LC}"`,
      }).then(({ classificationTypes }) => {
        testData.lcTypeId = classificationTypes[0].id;
      });

      cy.getInstanceTypes({ limit: 1, query: 'source<>local' })
        .then((instanceTypes) => {
          // MARC instance: "050" field (LC classification)
          cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, [
            { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
            {
              tag: '245',
              content: `$a ${instanceTitlePrefix}_1`,
              indicators: ['1', '1'],
            },
            {
              tag: '050',
              content: `$a ${marcClassification}`,
              indicators: ['\\', '\\'],
            },
          ]);

          // FOLIO instances: LC classification type
          classificationNumbers.forEach((classificationNumber, index) => {
            if (classificationNumber === marcClassification) return;

            InventoryInstances.createFolioInstanceViaApi({
              instance: {
                instanceTypeId: instanceTypes[0].id,
                title: `${instanceTitlePrefix}_${index}`,
                classifications: [
                  {
                    classificationTypeId: testData.lcTypeId,
                    classificationNumber,
                  },
                ],
              },
            });
          });
        })
        .then(() => {
          // The browse index is not updated immediately
          BrowseClassifications.waitForClassificationNumberPairsToAppear(
            classificationNumbers.map((classificationNumber) => {
              return { value: classificationNumber, number: 1 };
            }),
          );
        });

      cy.createTempUser([])
        .then((userProperties) => {
          testData.user = userProperties;

          cy.assignCapabilitiesToExistingUser(testData.user.userId, [], capabSetsToAssign);
        })
        .then(() => {
          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.inventoryPath,
            waiter: InventoryInstances.waitContentLoading,
          });
        });
    });

    after('Delete user and test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(testData.user.userId);
      InventoryInstances.deleteFullInstancesByTitleViaApi(instanceTitlePrefix);
    });

    it(
      'C869994 Verify that pagination works when Classification has "\\" character (promin)',
      { tags: ['extendedPath', 'promin', 'C869994'] },
      () => {
        InventorySearchAndFilter.switchToBrowseTab();
        InventorySearchAndFilter.validateBrowseToggleIsSelected();
        InventorySearchAndFilter.selectBrowseOptionFromClassificationGroup(
          BROWSE_CLASSIFICATION_OPTIONS.CALL_NUMBERS_ALL,
        );

        // Step 1: browse for the first created classification - it is displayed (exact match)
        InventorySearchAndFilter.browseSearch(marcClassification);
        BrowseClassifications.verifySearchResultsTable();
        BrowseClassifications.verifyValueInResultTableIsHighlighted(marcClassification);

        // Step 2: note the 5th classification after the created one
        BrowseClassifications.getClassificationNumberAfter(marcClassification, 5).then(
          (notedClassification) => {
            // Step 3: browse for the noted classification - the created one is the first row
            InventorySearchAndFilter.browseSearch(notedClassification);
            BrowseClassifications.verifyValueInResultTableIsHighlighted(notedClassification);
            BrowseClassifications.verifyResultAndItsRow(0, marcClassification);

            // Step 4: "Previous" - the previous page is displayed; the request has each "\" of
            // the classification escaped with one more "\" ("DevTools" is the intercept)
            const browseAlias = BrowseClassifications.interceptClassificationNumbersApi();
            BrowseClassifications.verifyPreviousButtonDisabled(false);
            BrowseClassifications.clickPreviousPaginationButton();
            cy.wait(`@${browseAlias}`).then((interception) => {
              expect(interception.response.statusCode).to.equal(200);
              // The query is URL-encoded, spaces are "+"
              expect(decodeURIComponent(interception.request.url).replace(/\+/g, ' ')).to.include(
                marcClassification.replace(/\\/g, '\\\\'),
              );
            });
            BrowseClassifications.verifySearchResultsTable();
            // The previous page ends with the classification right before the created one
            InventorySearchAndFilter.verifySearchResultIncludingValue(classificationBefore);
          },
        );
      },
    );
  });
});
