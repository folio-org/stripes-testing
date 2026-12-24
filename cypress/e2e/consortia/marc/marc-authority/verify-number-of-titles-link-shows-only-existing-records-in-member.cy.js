import { APPLICATION_NAMES, MARC_AUTHORITY_BROWSE_OPTIONS } from '../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import Permissions from '../../../../support/dictionary/permissions';
import InventoryHoldings from '../../../../support/fragments/inventory/holdings/inventoryHoldings';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../support/fragments/inventory/inventorySearchAndFilter';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthorityBrowse from '../../../../support/fragments/marcAuthority/MarcAuthorityBrowse';
import MarcAuthority from '../../../../support/fragments/marcAuthority/marcAuthority';
import QuickMarcEditor from '../../../../support/fragments/quickMarcEditor';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenu from '../../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix, { randomNDigitNumber } from '../../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Authority', () => {
    describe('Result list / sorting', () => {
      describe('Consortia', () => {
        const randomPostfix = getRandomPostfix();
        // The common token of all the headings: one search finds the records of the case
        const headingToken = `AT_C404481_${randomPostfix}`;
        const testData = {
          searchQuery: headingToken,
          sharedAuthHeading: `${headingToken} Shared Chin`,
          localM1AuthHeading: `${headingToken} Local M1 Princeton`,
          localM2AuthHeading: `${headingToken} Local M2 Clarke`,
          bib1Title: `AT_C404481_MarcBib_1_Shared_Central_${randomPostfix}`,
          bib2Title: `AT_C404481_MarcBib_2_Shared_Member1_${randomPostfix}`,
          bib3Title: `AT_C404481_MarcBib_3_Shared_Member2_${randomPostfix}`,
          bib4Title: `AT_C404481_MarcBib_4_Local_Member1_${randomPostfix}`,
          bib5Title: `AT_C404481_MarcBib_5_Local_Member2_${randomPostfix}`,
          naturalIdPrefix: `404481${randomNDigitNumber(15)}`,
        };
        const permissions = [
          Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
          Permissions.inventoryAll.gui,
        ];
        const ids = {};

        const getMarcBibFields = (title, linkedFields) => [
          { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
          { tag: '245', content: `$a ${title}`, indicators: ['1', '\\'] },
          ...linkedFields.map(({ tag, heading, indicators = ['1', '\\'] }) => ({
            tag,
            content: `$a ${heading}`,
            indicators,
          })),
        ];

        // The holdings in the active (Member) tenant create the shadow copy of the Shared instance
        const createHoldingsViaApi = (instanceId, idKey) => {
          cy.getLocations({
            limit: 1,
            query: '(name<>"AT_*" and name<>"*auto*")',
          }).then((res) => {
            InventoryHoldings.getHoldingsFolioSource().then((holdingSource) => {
              InventoryHoldings.createHoldingRecordViaApi({
                instanceId,
                permanentLocationId: res.id,
                sourceId: holdingSource.id,
              }).then((holding) => {
                ids[idKey] = holding.id;
              });
            });
          });
        };

        // The search by the common token (Member 1): the Shared and the Local (Member 1) records
        const searchAuthorities = () => {
          MarcAuthorities.searchBeats(testData.searchQuery);
          MarcAuthorities.verifyNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 4);
          MarcAuthorities.verifyNumberOfTitlesForRowWithValue(testData.localM1AuthHeading, 1);
        };

        const verifyInstances = (titles) => {
          InventoryInstances.waitLoading();
          InventorySearchAndFilter.verifyNumberOfSearchResults(titles.length);
          titles.forEach((title) => InventorySearchAndFilter.verifySearchResult(title));
        };

        const returnToMarcAuthorityApp = () => {
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.MARC_AUTHORITY);
          MarcAuthorities.waitLoading();
        };

        before('Create test data', () => {
          cy.resetTenant();
          cy.getAdminToken();
          [Affiliations.Consortia, Affiliations.College, Affiliations.University].forEach(
            (affiliation) => {
              cy.withinTenant(affiliation, () => {
                InventoryInstances.deleteInstanceByTitleViaApi('C404481_');
                MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C404481_');
              });
            },
          );

          // The user is created in Member 1 (its primary affiliation) first: the login at the end
          // of the hook comes only after the data is created (a login right after the creation of
          // the user fails with "Invalid username or password" from time to time)
          cy.setTenant(Affiliations.College);
          cy.createTempUser(permissions).then((userProperties) => {
            testData.user = userProperties;
          });

          // Central: the Shared authority; the Shared bibs 1 (Central), 2 (shadow in Member 1)
          // and 3 (shadow in Member 2)
          cy.resetTenant();
          MarcAuthorities.createMarcAuthorityViaAPI('', `${testData.naturalIdPrefix}1`, [
            {
              tag: '100',
              content: `$a ${testData.sharedAuthHeading}`,
              indicators: ['1', '\\'],
            },
          ]).then((id) => {
            ids.sharedAuthId = id;
          });
          [
            { title: testData.bib1Title, key: 'bib1Id', tag: '100' },
            { title: testData.bib2Title, key: 'bib2Id', tag: '100' },
            { title: testData.bib3Title, key: 'bib3Id', tag: '700' },
          ].forEach(({ title, key, tag }) => {
            cy.createMarcBibliographicViaAPI(
              QuickMarcEditor.defaultValidLdr,
              getMarcBibFields(title, [{ tag, heading: testData.sharedAuthHeading }]),
            ).then((id) => {
              ids[key] = id;
            });
          });
          cy.then(() => {
            [
              { bibId: ids.bib1Id, tag: '100' },
              { bibId: ids.bib2Id, tag: '100' },
              { bibId: ids.bib3Id, tag: '700' },
            ].forEach(({ bibId, tag }) => {
              QuickMarcEditor.linkMarcRecordsViaApi({
                bibId,
                authorityIds: [ids.sharedAuthId],
                bibFieldTags: [tag],
                authorityFieldTags: ['100'],
                finalBibFieldContents: [`$a ${testData.sharedAuthHeading}`],
              });
            });
          });

          // Member 1: the holdings (the shadow copy of the bib 2), the Local authority (130 -
          // "Uniform title"), the Local bib 4 linked to the Shared (100) and Local (830) authorities
          cy.then(() => {
            cy.setTenant(Affiliations.College);
            createHoldingsViaApi(ids.bib2Id, 'holdingM1Id');
            MarcAuthorities.createMarcAuthorityViaAPI('', `${testData.naturalIdPrefix}2`, [
              {
                tag: '130',
                content: `$a ${testData.localM1AuthHeading}`,
                indicators: ['\\', '0'],
              },
            ]).then((id) => {
              ids.localM1AuthId = id;
            });
            cy.createMarcBibliographicViaAPI(
              QuickMarcEditor.defaultValidLdr,
              getMarcBibFields(testData.bib4Title, [
                { tag: '100', heading: testData.sharedAuthHeading },
                { tag: '830', heading: testData.localM1AuthHeading, indicators: ['\\', '0'] },
              ]),
            ).then((id) => {
              ids.bib4Id = id;
            });
          }).then(() => {
            cy.setTenant(Affiliations.College);
            QuickMarcEditor.linkMarcRecordsViaApi({
              bibId: ids.bib4Id,
              authorityIds: [ids.sharedAuthId, ids.localM1AuthId],
              bibFieldTags: ['100', '830'],
              authorityFieldTags: ['100', '130'],
              finalBibFieldContents: [
                `$a ${testData.sharedAuthHeading}`,
                `$a ${testData.localM1AuthHeading}`,
              ],
            });
          });

          // Member 2: the holdings (the shadow copy of the bib 3), the Local authority, the Local
          // bib 5 linked to the Shared and Local (Member 2) authorities (both in 700)
          cy.then(() => {
            cy.setTenant(Affiliations.University);
            createHoldingsViaApi(ids.bib3Id, 'holdingM2Id');
            MarcAuthorities.createMarcAuthorityViaAPI('', `${testData.naturalIdPrefix}3`, [
              {
                tag: '100',
                content: `$a ${testData.localM2AuthHeading}`,
                indicators: ['1', '\\'],
              },
            ]).then((id) => {
              ids.localM2AuthId = id;
            });
            cy.createMarcBibliographicViaAPI(
              QuickMarcEditor.defaultValidLdr,
              getMarcBibFields(testData.bib5Title, [
                { tag: '700', heading: testData.sharedAuthHeading },
                { tag: '700', heading: testData.localM2AuthHeading },
              ]),
            ).then((id) => {
              ids.bib5Id = id;
            });
          }).then(() => {
            cy.setTenant(Affiliations.University);
            QuickMarcEditor.linkMarcRecordsViaApi({
              bibId: ids.bib5Id,
              authorityIds: [ids.sharedAuthId, ids.localM2AuthId],
              bibFieldTags: ['700', '700'],
              authorityFieldTags: ['100', '100'],
              finalBibFieldContents: [
                `$a ${testData.sharedAuthHeading}`,
                `$a ${testData.localM2AuthHeading}`,
              ],
              bibFieldIndexes: [5, 6],
            });
          });

          // The numbers of titles are counted by the search index (Member 1 point of view)
          cy.then(() => {
            cy.setTenant(Affiliations.College);
            MarcAuthorities.waitAuthorityLinked(ids.sharedAuthId, 4);
            MarcAuthorities.waitAuthorityLinked(ids.localM1AuthId, 1);
          });

          // The user (created at the start of the hook) logs in Member 1
          cy.then(() => {
            cy.setTenant(Affiliations.College);
            cy.login(testData.user.username, testData.user.password, {
              path: TopMenu.marcAuthorities,
              waiter: MarcAuthorities.waitLoading,
            });
            ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college);
          });
        });

        after('Delete test data', () => {
          cy.resetTenant();
          cy.getAdminToken(false);
          cy.setTenant(Affiliations.University);
          InventoryHoldings.deleteHoldingRecordViaApi(ids.holdingM2Id);
          InventoryInstance.deleteInstanceViaApi(ids.bib5Id);
          MarcAuthority.deleteViaAPI(ids.localM2AuthId, true);
          cy.setTenant(Affiliations.College);
          Users.deleteViaApi(testData.user.userId);
          InventoryHoldings.deleteHoldingRecordViaApi(ids.holdingM1Id);
          InventoryInstance.deleteInstanceViaApi(ids.bib4Id);
          MarcAuthority.deleteViaAPI(ids.localM1AuthId, true);
          cy.resetTenant();
          [ids.bib1Id, ids.bib2Id, ids.bib3Id].forEach((bibId) => {
            InventoryInstance.deleteInstanceViaApi(bibId);
          });
          MarcAuthority.deleteViaAPI(ids.sharedAuthId, true);
        });

        it(
          'C404481 Verify that "Number of titles" link shows only existing records (shared and local) for Member tenants (consortia) (promin)',
          { tags: ['extendedPathECS', 'promin', 'C404481'] },
          () => {
            // Step 1: Search: the Shared and the Local (Member 1) records, not the Member 2 one
            searchAuthorities();
            MarcAuthorities.checkRowsCount(2);

            // Step 2: Click "4" of the Shared record: Inventory with the Shared and Local
            // (Member 1) instances linked to it
            MarcAuthorities.verifyNumberOfTitlesLinkOpensInNewTab(testData.sharedAuthHeading, 4);
            MarcAuthorities.clickOnNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 4);
            verifyInstances([
              testData.bib1Title,
              testData.bib2Title,
              testData.bib3Title,
              testData.bib4Title,
            ]);

            // Step 3: Return to the "MARC authority" app: the search result list
            returnToMarcAuthorityApp();
            searchAuthorities();

            // Step 4: Click "1" of the Local (Member 1) record: its Local instance only
            MarcAuthorities.verifyNumberOfTitlesLinkOpensInNewTab(testData.localM1AuthHeading, 1);
            MarcAuthorities.clickOnNumberOfTitlesForRowWithValue(testData.localM1AuthHeading, 1);
            verifyInstances([testData.bib4Title]);

            // Step 5: Return to the "MARC authority" app
            returnToMarcAuthorityApp();
            searchAuthorities();

            // Step 6: Search for the Local (Member 2) record: no results in Member 1
            MarcAuthorities.searchBeats(testData.localM2AuthHeading);
            MarcAuthorities.verifyEmptySearchResults(testData.localM2AuthHeading);

            // Step 7: Switch to "Browse"
            MarcAuthorities.switchToBrowse();
            MarcAuthorities.verifyBrowseTabIsOpened();

            // Step 8: Browse (Personal name) for the Shared record: the exact match with "4"
            MarcAuthorityBrowse.searchBy(
              MARC_AUTHORITY_BROWSE_OPTIONS.PERSONAL_NAME,
              testData.sharedAuthHeading,
            );
            // The accessible text of the shared icon is part of the heading cell, so the exact-content
            // check of checkResultWithValue doesn't fit: the "Authorized" row is checked via the link
            MarcAuthorities.checkRecordInBold(testData.sharedAuthHeading);
            MarcAuthorities.verifyNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 4);

            // Step 9: Click "4": the Shared and Local (Member 1) instances
            MarcAuthorities.verifyNumberOfTitlesLinkOpensInNewTab(testData.sharedAuthHeading, 4);
            MarcAuthorities.clickOnNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 4);
            verifyInstances([
              testData.bib1Title,
              testData.bib2Title,
              testData.bib3Title,
              testData.bib4Title,
            ]);

            // Step 10: Return to the "MARC authority" app: the browse result list
            returnToMarcAuthorityApp();
            MarcAuthorities.switchToBrowse();
            MarcAuthorities.verifyBrowseTabIsOpened();
            MarcAuthorityBrowse.searchBy(
              MARC_AUTHORITY_BROWSE_OPTIONS.PERSONAL_NAME,
              testData.sharedAuthHeading,
            );
            MarcAuthorities.verifyNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 4);

            // Step 11: Browse (Uniform title) for the Local (Member 1) record: the exact match, "1"
            MarcAuthorityBrowse.searchBy(
              MARC_AUTHORITY_BROWSE_OPTIONS.UNIFORM_TITLE,
              testData.localM1AuthHeading,
            );
            MarcAuthorityBrowse.checkResultWithValue('Authorized', testData.localM1AuthHeading);
            MarcAuthorities.checkRecordInBold(testData.localM1AuthHeading);
            MarcAuthorities.verifyNumberOfTitlesForRowWithValue(testData.localM1AuthHeading, 1);

            // Step 12: Click "1": the Local (Member 1) instance only
            MarcAuthorities.verifyNumberOfTitlesLinkOpensInNewTab(testData.localM1AuthHeading, 1);
            MarcAuthorities.clickOnNumberOfTitlesForRowWithValue(testData.localM1AuthHeading, 1);
            verifyInstances([testData.bib4Title]);

            // Step 13: Return to the "MARC authority" app: the browse result list
            returnToMarcAuthorityApp();
            MarcAuthorities.switchToBrowse();
            MarcAuthorities.verifyBrowseTabIsOpened();

            // Step 14: Browse (Personal name) for the Local (Member 2) record: "would be here"
            MarcAuthorityBrowse.searchBy(
              MARC_AUTHORITY_BROWSE_OPTIONS.PERSONAL_NAME,
              testData.localM2AuthHeading,
            );
            MarcAuthorityBrowse.checkResultWithNoValue(testData.localM2AuthHeading);
          },
        );
      });
    });
  });
});
