import { Permissions } from '../../../support/dictionary';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
import BrowseContributors from '../../../support/fragments/inventory/search/browseContributors';
import MarcAuthorities from '../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthority from '../../../support/fragments/marcAuthority/marcAuthority';
import QuickMarcEditor from '../../../support/fragments/quickMarcEditor';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix, { randomNDigitNumber } from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Contributors Browse', () => {
    const randomPostfix = getRandomPostfix();
    const randomDigits = randomNDigitNumber(10);
    const contributorName = `AT_C1665329_Black Tiger_${randomPostfix}`;
    const personalNameType = 'Personal name';
    const corporateNameType = 'Corporate name';
    const meetingNameType = 'Meeting name';

    const authorityNaturalIds = [`n${randomDigits}1`, `n${randomDigits}2`];
    const instances = [
      {
        title: 'Black Tiger',
        contributorFields: [
          {
            tag: '700',
            content: `$a ${contributorName} $0 ${authorityNaturalIds[0]}`,
            indicators: ['1', '\\'],
          },
        ],
        authorityIndex: 0,
      },
      {
        title: 'Black Tiger : the Intergalactic Empire of Wakanda',
        contributorFields: [
          {
            tag: '700',
            content: `$a ${contributorName} $0 ${authorityNaturalIds[0]}`,
            indicators: ['1', '\\'],
          },
        ],
        authorityIndex: 0,
      },
      {
        title: 'Black Tiger : origins',
        contributorFields: [
          { tag: '700', content: `$a ${contributorName} $e author`, indicators: ['1', '\\'] },
          { tag: '700', content: `$a ${contributorName} $e illustrator`, indicators: ['1', '\\'] },
        ],
      },
      {
        title: 'Black Tiger : the complete collection',
        contributorFields: [
          { tag: '700', content: `$a ${contributorName} $e editor`, indicators: ['1', '\\'] },
        ],
      },
      {
        title: 'Black Tiger : the animated series',
        contributorFields: [
          { tag: '710', content: `$a ${contributorName}`, indicators: ['2', '\\'] },
        ],
      },
      {
        title: 'Black Tiger : convention proceedings',
        contributorFields: [
          { tag: '711', content: `$a ${contributorName}`, indicators: ['2', '\\'] },
        ],
      },
      {
        title: 'Black Tiger : the graphic novel',
        contributorFields: [
          {
            tag: '700',
            content: `$a ${contributorName} $0 ${authorityNaturalIds[1]}`,
            indicators: ['1', '\\'],
          },
        ],
        authorityIndex: 1,
      },
    ].map((instance) => ({
      ...instance,
      title: `AT_C1665329_${instance.title}_${randomPostfix}`,
      fields: [
        { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
        {
          tag: '245',
          content: `$a AT_C1665329_${instance.title}_${randomPostfix}`,
          indicators: ['1', '1'],
        },
        ...instance.contributorFields,
      ],
    }));

    const authorities = authorityNaturalIds.map((naturalId) => [
      { tag: '010', content: `$a ${naturalId}`, indicators: ['\\', '\\'] },
      { tag: '100', content: `$a ${contributorName}`, indicators: ['1', '\\'] },
    ]);

    // rows of the browse result list in the order they are expected
    const browseRows = [
      { isLinked: true, nameType: personalNameType, numberOfTitles: 1 },
      { isLinked: true, nameType: personalNameType, numberOfTitles: 2 },
      {
        isLinked: false,
        nameType: personalNameType,
        contributorTypes: ['Author', 'Editor', 'Illustrator'],
        numberOfTitles: 2,
      },
      { isLinked: false, nameType: corporateNameType, numberOfTitles: 1 },
      { isLinked: false, nameType: meetingNameType, numberOfTitles: 1 },
    ];

    const testData = {
      user: {},
      instanceIds: [],
      authorityIds: [],
    };

    before('Create test data', () => {
      cy.getAdminToken();
      MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C1665329_');
      InventoryInstances.deleteInstanceByTitleViaApi('C1665329_');

      cy.then(() => {
        authorities.forEach((fields, index) => {
          MarcAuthorities.createMarcAuthorityViaAPI(
            '',
            `1665329${randomDigits}${index + 1}`,
            fields,
          ).then((authorityId) => {
            testData.authorityIds[index] = authorityId;
          });
        });
        instances.forEach((instance, index) => {
          cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, instance.fields).then(
            (instanceId) => {
              testData.instanceIds[index] = instanceId;
            },
          );
        });
      }).then(() => {
        cy.createTempUser([Permissions.uiInventoryViewInstances.gui]).then((userProperties) => {
          testData.user = userProperties;
        });
      });

      // link the 700 fields of 3 instances to the authority records in quickMARC
      cy.loginAsAdmin({
        path: TopMenu.inventoryPath,
        waiter: InventoryInstances.waitContentLoading,
      }).then(() => {
        instances.forEach((instance, index) => {
          if (instance.authorityIndex === undefined) return;

          InventoryInstances.searchByTitle(testData.instanceIds[index]);
          InventoryInstances.selectInstance();
          InventoryInstance.editMarcBibliographicRecord();
          InventoryInstance.verifyAndClickLinkIcon('700');
          InventoryInstance.verifySelectMarcAuthorityModal();
          // the modal opens with the default search by the heading and the $0 identifier, which
          // finds both authority records with this heading - narrow it down by the identifier
          InventoryInstance.searchResultsWithOption(
            'Identifier (all)',
            authorityNaturalIds[instance.authorityIndex],
          );
          InventoryInstance.clickLinkButton();
          QuickMarcEditor.verifyAfterLinkingAuthority('700');
          QuickMarcEditor.pressSaveAndClose();
          QuickMarcEditor.checkAfterSaveAndClose();
        });
      });

      cy.then(() => {
        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.inventoryPath,
          waiter: InventoryInstances.waitContentLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(testData.user.userId);
      testData.instanceIds.forEach((instanceId) => {
        InventoryInstance.deleteInstanceViaApi(instanceId);
      });
      testData.authorityIds.forEach((authorityId) => {
        MarcAuthority.deleteViaAPI(authorityId, true);
      });
    });

    it(
      'C1665329 Contributor browse result redirects to Search by contributorId for the same name with different Name type, Relator term and authority (promin)',
      { tags: ['criticalPath', 'promin', 'C1665329'] },
      () => {
        // Step 1: Browse -> Contributors, search by the name
        InventorySearchAndFilter.selectBrowseContributors();
        BrowseContributors.waitForContributorToAppear(contributorName, true, true, 5);
        InventorySearchAndFilter.browseSearch(contributorName);
        BrowseContributors.checkRowsExist(contributorName, browseRows);

        // Step 2: click row 1 (Personal name, no relator term, authorized, 1 title)
        BrowseContributors.storeContributorBrowseIdByRow(contributorName, browseRows[0]);
        BrowseContributors.selectRecordByRowValues(contributorName, browseRows[0]);
        BrowseContributors.verifyRedirectQueryUsesClickedContributorId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[6].title);

        // Step 3: back to Browse, click row 2 (Personal name, no relator term, authorized, 2 titles)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseContributors.checkRowsExist(contributorName, browseRows);
        BrowseContributors.storeContributorBrowseIdByRow(contributorName, browseRows[1]);
        BrowseContributors.selectRecordByRowValues(contributorName, browseRows[1]);
        BrowseContributors.verifyRedirectQueryUsesClickedContributorId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(2);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[0].title);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[1].title);

        // Step 4: back to Browse, click row 3 (Personal name, relator terms, not linked)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseContributors.checkRowsExist(contributorName, browseRows);
        BrowseContributors.storeContributorBrowseIdByRow(contributorName, browseRows[2]);
        BrowseContributors.selectRecordByRowValues(contributorName, browseRows[2]);
        BrowseContributors.verifyRedirectQueryUsesClickedContributorId();
        // the instance with two contributors of the same name is listed once
        InventorySearchAndFilter.verifyNumberOfSearchResults(2);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[2].title);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[3].title);

        // Step 5: back to Browse, click row 4 (Corporate name, not linked)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseContributors.checkRowsExist(contributorName, browseRows);
        BrowseContributors.storeContributorBrowseIdByRow(contributorName, browseRows[3]);
        BrowseContributors.selectRecordByRowValues(contributorName, browseRows[3]);
        BrowseContributors.verifyRedirectQueryUsesClickedContributorId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[4].title);

        // Step 6: back to Browse, click row 5 (Meeting name, not linked)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseContributors.checkRowsExist(contributorName, browseRows);
        BrowseContributors.storeContributorBrowseIdByRow(contributorName, browseRows[4]);
        BrowseContributors.selectRecordByRowValues(contributorName, browseRows[4]);
        BrowseContributors.verifyRedirectQueryUsesClickedContributorId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[5].title);
      },
    );
  });
});
