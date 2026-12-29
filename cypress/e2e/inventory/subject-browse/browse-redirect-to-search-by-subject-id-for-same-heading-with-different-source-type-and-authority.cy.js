import { Permissions } from '../../../support/dictionary';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
import BrowseSubjects from '../../../support/fragments/inventory/search/browseSubjects';
import MarcAuthorities from '../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthority from '../../../support/fragments/marcAuthority/marcAuthority';
import QuickMarcEditor from '../../../support/fragments/quickMarcEditor';
import { FOLIO_SUBJECT_SOURCES } from '../../../support/fragments/settings/inventory/instances/subjectSources';
import { FOLIO_SUBJECT_TYPES } from '../../../support/fragments/settings/inventory/instances/subjectTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix, { randomNDigitNumber } from '../../../support/utils/stringTools';

describe('Inventory', () => {
  describe('Subject Browse', () => {
    const randomPostfix = getRandomPostfix();
    const randomDigits = randomNDigitNumber(10);
    const subjectHeading = `AT_C375222_Black Tiger (Fictitious character)_${randomPostfix}`;
    const lcshSource = FOLIO_SUBJECT_SOURCES[0];
    const childrensSource = FOLIO_SUBJECT_SOURCES[5];
    const personalNameType = FOLIO_SUBJECT_TYPES[0];
    const topicalTermType = FOLIO_SUBJECT_TYPES[6];

    const authorityNaturalIds = [`n${randomDigits}1`, `n${randomDigits}2`];
    // 2nd indicator of 600/650: 0 = LCSH, 1 = LC Children's and Young Adults' SH
    const instances = [
      { title: 'Wakanda chronicles : origins', tag: '600', indicators: ['1', '0'] },
      { title: 'Wakanda chronicles : the complete collection', tag: '600', indicators: ['1', '0'] },
      { title: 'Wakanda chronicles : the graphic novel', tag: '650', indicators: ['\\', '0'] },
      { title: 'Wakanda chronicles : for young readers', tag: '600', indicators: ['1', '1'] },
      {
        title: 'Wakanda chronicles : the Intergalactic Empire',
        tag: '600',
        indicators: ['1', '0'],
        authorityIndex: 0,
      },
      {
        title: 'Wakanda chronicles : a critical history',
        tag: '600',
        indicators: ['1', '0'],
        authorityIndex: 0,
      },
      {
        title: 'Wakanda chronicles : the illustrated edition',
        tag: '600',
        indicators: ['1', '1'],
        authorityIndex: 0,
      },
      {
        title: 'Wakanda chronicles : a reader',
        tag: '600',
        indicators: ['1', '0'],
        authorityIndex: 1,
      },
    ].map((instance) => ({
      ...instance,
      title: `AT_C375222_${instance.title}_${randomPostfix}`,
      fields: [
        { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
        {
          tag: '245',
          content: `$a AT_C375222_${instance.title}_${randomPostfix}`,
          indicators: ['1', '1'],
        },
        {
          tag: instance.tag,
          // $0 makes the link modal open with the needed authority record
          content:
            instance.authorityIndex === undefined
              ? `$a ${subjectHeading}`
              : `$a ${subjectHeading} $0 ${authorityNaturalIds[instance.authorityIndex]}`,
          indicators: instance.indicators,
        },
      ],
    }));

    const authorities = authorityNaturalIds.map((naturalId) => [
      { tag: '010', content: `$a ${naturalId}`, indicators: ['\\', '\\'] },
      { tag: '100', content: `$a ${subjectHeading}`, indicators: ['1', '\\'] },
    ]);

    // rows of the browse result list in the order they are expected, with the instances found by each
    const browseRows = [
      { isLinked: true, source: lcshSource, type: personalNameType, numberOfTitles: 1 },
      { isLinked: true, source: lcshSource, type: personalNameType, numberOfTitles: 2 },
      { isLinked: true, source: childrensSource, type: personalNameType, numberOfTitles: 1 },
      { isLinked: false, source: lcshSource, type: personalNameType, numberOfTitles: 2 },
      { isLinked: false, source: lcshSource, type: topicalTermType, numberOfTitles: 1 },
      { isLinked: false, source: childrensSource, type: personalNameType, numberOfTitles: 1 },
    ];

    const testData = {
      user: {},
      instanceIds: [],
      authorityIds: [],
    };

    before('Create test data', () => {
      cy.getAdminToken();
      MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C375222_');
      InventoryInstances.deleteInstanceByTitleViaApi('C375222_');

      cy.then(() => {
        authorities.forEach((fields, index) => {
          MarcAuthorities.createMarcAuthorityViaAPI(
            '',
            `375222${randomDigits}${index + 1}`,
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

      // link the 600 fields of 4 instances to the authority records in quickMARC
      cy.loginAsAdmin({
        path: TopMenu.inventoryPath,
        waiter: InventoryInstances.waitContentLoading,
      }).then(() => {
        instances.forEach((instance, index) => {
          if (instance.authorityIndex === undefined) return;

          InventoryInstances.searchByTitle(testData.instanceIds[index]);
          InventoryInstances.selectInstance();
          InventoryInstance.editMarcBibliographicRecord();
          InventoryInstance.verifyAndClickLinkIcon(instance.tag);
          InventoryInstance.verifySelectMarcAuthorityModal();
          // the modal opens with the default search by the heading and the $0 identifier, which
          // finds both authority records with this heading - narrow it down by the identifier
          InventoryInstance.searchResultsWithOption(
            'Identifier (all)',
            authorityNaturalIds[instance.authorityIndex],
          );
          InventoryInstance.clickLinkButton();
          QuickMarcEditor.verifyAfterLinkingAuthority(instance.tag);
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
      'C375222 Subject browse result redirects to Search by subjectId for the same heading with different Subject source, Subject type and authority (promin)',
      { tags: ['criticalPath', 'promin', 'C375222'] },
      () => {
        // Step 1: Browse -> Subjects, search by the heading
        InventorySearchAndFilter.selectBrowseSubjects();
        BrowseSubjects.waitForSubjectToAppear(subjectHeading, true, true, { quantity: 6 });
        InventorySearchAndFilter.browseSearch(subjectHeading);
        BrowseSubjects.checkRowsExist(subjectHeading, browseRows);

        // Step 2: click row 1 (LCSH / Personal name, authorized, 1 title)
        BrowseSubjects.storeSubjectBrowseIdByRow(subjectHeading, browseRows[0]);
        BrowseSubjects.selectRecordByRowValues(subjectHeading, browseRows[0]);
        BrowseSubjects.verifyRedirectQueryUsesClickedSubjectId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[7].title);

        // Step 3: back to Browse, click row 2 (LCSH / Personal name, authorized, 2 titles)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseSubjects.checkRowsExist(subjectHeading, browseRows);
        BrowseSubjects.storeSubjectBrowseIdByRow(subjectHeading, browseRows[1]);
        BrowseSubjects.selectRecordByRowValues(subjectHeading, browseRows[1]);
        BrowseSubjects.verifyRedirectQueryUsesClickedSubjectId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(2);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[4].title);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[5].title);

        // Step 4: back to Browse, click row 3 (LC Children's / Personal name, authorized)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseSubjects.checkRowsExist(subjectHeading, browseRows);
        BrowseSubjects.storeSubjectBrowseIdByRow(subjectHeading, browseRows[2]);
        BrowseSubjects.selectRecordByRowValues(subjectHeading, browseRows[2]);
        BrowseSubjects.verifyRedirectQueryUsesClickedSubjectId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[6].title);

        // Step 5: back to Browse, click row 4 (LCSH / Personal name, not linked, 2 titles)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseSubjects.checkRowsExist(subjectHeading, browseRows);
        BrowseSubjects.storeSubjectBrowseIdByRow(subjectHeading, browseRows[3]);
        BrowseSubjects.selectRecordByRowValues(subjectHeading, browseRows[3]);
        BrowseSubjects.verifyRedirectQueryUsesClickedSubjectId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(2);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[0].title);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[1].title);

        // Step 6: back to Browse, click row 5 (LCSH / Topical term, not linked)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseSubjects.checkRowsExist(subjectHeading, browseRows);
        BrowseSubjects.storeSubjectBrowseIdByRow(subjectHeading, browseRows[4]);
        BrowseSubjects.selectRecordByRowValues(subjectHeading, browseRows[4]);
        BrowseSubjects.verifyRedirectQueryUsesClickedSubjectId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[2].title);

        // Step 7: back to Browse, click row 6 (LC Children's / Personal name, not linked)
        InventorySearchAndFilter.switchToBrowseTab();
        BrowseSubjects.checkRowsExist(subjectHeading, browseRows);
        BrowseSubjects.storeSubjectBrowseIdByRow(subjectHeading, browseRows[5]);
        BrowseSubjects.selectRecordByRowValues(subjectHeading, browseRows[5]);
        BrowseSubjects.verifyRedirectQueryUsesClickedSubjectId();
        InventorySearchAndFilter.verifyNumberOfSearchResults(1);
        InventorySearchAndFilter.verifyInstanceDisplayed(instances[3].title);
      },
    );
  });
});
