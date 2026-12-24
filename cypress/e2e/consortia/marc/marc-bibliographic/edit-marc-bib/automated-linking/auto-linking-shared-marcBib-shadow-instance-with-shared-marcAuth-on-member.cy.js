import { APPLICATION_NAMES } from '../../../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../../../support/dictionary/affiliations';
import Permissions from '../../../../../../support/dictionary/permissions';
import InventoryHoldings from '../../../../../../support/fragments/inventory/holdings/inventoryHoldings';
import InstanceRecordView from '../../../../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../../../support/fragments/inventory/inventoryInstances';
import InventoryViewSource from '../../../../../../support/fragments/inventory/inventoryViewSource';
import MarcAuthorities from '../../../../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthority from '../../../../../../support/fragments/marcAuthority/marcAuthority';
import QuickMarcEditor from '../../../../../../support/fragments/quickMarcEditor';
import ConsortiumManager from '../../../../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenu from '../../../../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../../../../support/fragments/topMenuNavigation';
import Users from '../../../../../../support/fragments/users/users';
import getRandomPostfix, {
  getRandomLetters,
  randomNDigitNumber,
} from '../../../../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Bibliographic', () => {
    describe('Edit MARC bib', () => {
      describe('Automated linking', () => {
        describe('Consortia', () => {
          const randomPostfix = getRandomPostfix();
          const randomLetters = getRandomLetters(15);
          const randomDigits = `410821${randomNDigitNumber(4)}`;
          const testData = {
            instanceTitle: `AT_C410821_MarcBibInstance_${randomPostfix}`,
            sharedAuthHeading: `AT_C410821_Chin_Shared_${randomPostfix}`,
            localM1AuthHeading: `AT_C410821_Woodson_LocalM1_${randomPostfix}`,
            localM2AuthHeading: `AT_C410821_FeministPoetry_LocalM2_${randomPostfix}`,
            // The shared authority has its own natural id; the Local ones (Member 1, Member 2)
            // have the same one
            sharedNaturalId: `${randomLetters}${randomDigits}1`,
            localNaturalId: `${randomLetters}${randomDigits}2`,
            callouts: {
              linked: 'Field 100 has been linked to MARC authority record(s).',
              notLinked: 'Field 650 and 700 must be set manually by selecting the link icon.',
            },
            editSharedMarcRecord: 'Edit shared MARC record',
            // The fields of the bib: 100 -> the Shared authority, 650 and 700 -> the Local ones only
            // (the same natural id in Member 1 and Member 2)
            tag100RowIndex: 5,
            tag650RowIndex: 6,
            tag700RowIndex: 7,
          };
          const permissionsBibEdit = [
            Permissions.inventoryAll.gui,
            Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
            Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
            Permissions.uiQuickMarcQuickMarcAuthorityLinkUnlink.gui,
          ];
          const permissionsBibView = [
            Permissions.inventoryAll.gui,
            Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
            Permissions.uiQuickMarcQuickMarcBibliographicEditorView.gui,
          ];
          const marcBibFields = [
            { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
            { tag: '245', content: `$a ${testData.instanceTitle}`, indicators: ['1', '1'] },
            {
              tag: '100',
              content: `$a ${testData.sharedAuthHeading} $0 ${testData.sharedNaturalId}`,
              indicators: ['1', '\\'],
            },
            {
              tag: '650',
              content: `$a ${testData.localM2AuthHeading} $0 ${testData.localNaturalId}`,
              indicators: ['\\', '0'],
            },
            {
              tag: '700',
              content: `$a ${testData.localM1AuthHeading} $0 ${testData.localNaturalId}`,
              indicators: ['1', '\\'],
            },
          ];
          const ids = {};

          // The expected values of the linked 100 field and of the not linked 650/700 ones
          const linked100FieldValues = [
            testData.tag100RowIndex,
            '100',
            '1',
            '\\',
            `$a ${testData.sharedAuthHeading}`,
            '',
            `$0 ${testData.sharedNaturalId}`,
            '',
          ];
          const notLinked650FieldValues = [
            testData.tag650RowIndex,
            '650',
            '\\',
            '0',
            marcBibFields[3].content,
          ];
          const notLinked700FieldValues = [
            testData.tag700RowIndex,
            '700',
            '1',
            '\\',
            marcBibFields[4].content,
          ];

          // The holdings in Member 1 create the shadow copy of the Shared instance
          const createHoldingsViaApi = () => {
            cy.getLocations({
              limit: 1,
              query: '(name<>"AT_*" and name<>"*auto*")',
            }).then((res) => {
              InventoryHoldings.getHoldingsFolioSource().then((holdingSource) => {
                InventoryHoldings.createHoldingRecordViaApi({
                  instanceId: ids.bibId,
                  permanentLocationId: res.id,
                  sourceId: holdingSource.id,
                }).then((holding) => {
                  ids.holdingId = holding.id;
                });
              });
            });
          };

          // The Shared instance (the shadow copy), found by its id in Member 1: the default
          // "Held by" filter of Member 1 shows it, as the instance has holdings there
          const openSharedInstanceInMember = () => {
            InventoryInstances.searchByTitle(ids.bibId);
            InventoryInstances.selectInstanceById(ids.bibId);
            InventoryInstance.waitLoading();
            InventoryInstance.waitInstanceRecordViewOpened();
          };

          const verifyOnlyTag100LinkedInViewSource = () => {
            InventoryInstance.viewSource();
            InventoryViewSource.verifyLinkedToAuthorityIconByTag('100', true);
            InventoryViewSource.verifyLinkedToAuthorityIconByTag('650', false);
            InventoryViewSource.verifyLinkedToAuthorityIconByTag('700', false);
          };

          before('Create test data', () => {
            cy.resetTenant();
            cy.getAdminToken();
            [Affiliations.Consortia, Affiliations.College, Affiliations.University].forEach(
              (affiliation) => {
                cy.withinTenant(affiliation, () => {
                  MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C410821_');
                });
              },
            );
            cy.resetTenant();
            InventoryInstances.deleteInstanceByTitleViaApi('C410821_');

            // The user is created in Member 1 (its primary affiliation) first, with the permissions in
            // Central and Member 2 too: the login at the end of the hook comes only after the data is
            // created (a login right after the creation of the user fails with "Invalid username or
            // password" from time to time)
            cy.setTenant(Affiliations.College);
            cy.createTempUser(permissionsBibEdit).then((userProperties) => {
              testData.user = userProperties;
              cy.resetTenant();
              cy.assignPermissionsToExistingUser(testData.user.userId, permissionsBibEdit);
              cy.assignAffiliationToUser(Affiliations.University, testData.user.userId);
              cy.setTenant(Affiliations.University);
              cy.assignPermissionsToExistingUser(testData.user.userId, permissionsBibView);
            });

            // The linking rules of the fields of the case are enabled (the default state)
            cy.resetTenant();
            ['100', '650', '700'].forEach((tag) => QuickMarcEditor.setRulesForField(tag, true));

            // Central: the Shared authority and the Shared bib
            cy.resetTenant();
            MarcAuthorities.createMarcAuthorityViaAPI(testData.sharedNaturalId, '', [
              {
                tag: '100',
                content: `$a ${testData.sharedAuthHeading}`,
                indicators: ['1', '\\'],
              },
            ]).then((id) => {
              ids.sharedAuthId = id;
            });
            cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, marcBibFields).then(
              (id) => {
                ids.bibId = id;
              },
            );

            // Member 1: the holdings (the shadow copy of the Shared bib), the Local authority (100);
            // Member 2: the Local authority (150), the same natural id as in Member 1
            cy.setTenant(Affiliations.College);
            createHoldingsViaApi();
            MarcAuthorities.createMarcAuthorityViaAPI(testData.localNaturalId, '', [
              {
                tag: '100',
                content: `$a ${testData.localM1AuthHeading}`,
                indicators: ['1', '\\'],
              },
            ]).then((id) => {
              ids.localM1AuthId = id;
            });
            cy.setTenant(Affiliations.University);
            MarcAuthorities.createMarcAuthorityViaAPI(testData.localNaturalId, '', [
              {
                tag: '150',
                content: `$a ${testData.localM2AuthHeading}`,
                indicators: ['\\', '0'],
              },
            ]).then((id) => {
              ids.localM2AuthId = id;
            });

            // The user (created at the start of the hook) logs in Member 1
            cy.then(() => {
              cy.setTenant(Affiliations.College);
              cy.login(testData.user.username, testData.user.password, {
                path: TopMenu.inventoryPath,
                waiter: InventoryInstances.waitContentLoading,
              });
              ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college);
            });
          });

          after('Delete test data', () => {
            cy.resetTenant();
            cy.getAdminToken(false);
            cy.setTenant(Affiliations.College);
            Users.deleteViaApi(testData.user.userId);
            InventoryHoldings.deleteHoldingRecordViaApi(ids.holdingId);
            MarcAuthority.deleteViaAPI(ids.localM1AuthId, true);
            cy.setTenant(Affiliations.University);
            MarcAuthority.deleteViaAPI(ids.localM2AuthId, true);
            cy.resetTenant();
            InventoryInstance.deleteInstanceViaApi(ids.bibId);
            MarcAuthority.deleteViaAPI(ids.sharedAuthId, true);
          });

          it(
            'C410821 Automated linking of Shared MARC bib (shadow MARC Instance) with Shared MARC authority records on Member tenant (consortia) (promin)',
            { tags: ['extendedPathECS', 'promin', 'C410821'] },
            () => {
              // Step 1: Actions >> Edit MARC bibliographic record: no linked fields
              openSharedInstanceInMember();
              InventoryInstance.editMarcBibliographicRecord();
              QuickMarcEditor.checkPaneheaderContains(testData.editSharedMarcRecord);
              ['100', '650', '700'].forEach((tag) => QuickMarcEditor.checkLinkButtonExist(tag));

              // Step 2: "Link headings": the 100 field is linked, the 650 and 700 ones are not
              QuickMarcEditor.clickLinkHeadingsButton();
              QuickMarcEditor.checkCallout(testData.callouts.linked);
              QuickMarcEditor.checkCallout(testData.callouts.notLinked);
              QuickMarcEditor.verifyEnabledLinkHeadingsButton();
              QuickMarcEditor.verifyTagFieldAfterLinking(...linked100FieldValues);
              QuickMarcEditor.verifyTagFieldAfterUnlinking(...notLinked650FieldValues);
              QuickMarcEditor.verifyTagFieldAfterUnlinking(...notLinked700FieldValues);

              // Step 3: Save & close
              QuickMarcEditor.pressSaveAndClose();
              QuickMarcEditor.checkAfterSaveAndClose();
              InventoryInstance.waitLoading();
              InventoryInstance.waitInstanceRecordViewOpened();
              InstanceRecordView.verifyInstanceSource('MARC');

              // Step 4: Go to "MARC authority" app
              TopMenuNavigation.navigateToApp(APPLICATION_NAMES.MARC_AUTHORITY);
              MarcAuthorities.waitLoading();

              // Step 5: The Local (Member 1) authority: "Number of titles" is blank
              MarcAuthorities.searchBeats(testData.localM1AuthHeading);
              MarcAuthorities.verifyEmptyNumberOfTitlesForRowWithValue(testData.localM1AuthHeading);
              MarcAuthorities.clickResetAndCheck();

              // Steps 6-7: Switch active affiliation to Member 2
              ConsortiumManager.switchActiveAffiliation(
                tenantNames.college,
                tenantNames.university,
              );
              ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.university);
              TopMenuNavigation.navigateToApp(APPLICATION_NAMES.MARC_AUTHORITY);
              MarcAuthorities.waitLoading();

              // Step 8: The Local (Member 2) authority: "Number of titles" is blank
              MarcAuthorities.searchBeats(testData.localM2AuthHeading);
              MarcAuthorities.verifyEmptyNumberOfTitlesForRowWithValue(testData.localM2AuthHeading);
              MarcAuthorities.clickResetAndCheck();

              // Step 9: The Shared authority: "Number of titles" is 1
              MarcAuthorities.searchBeats(testData.sharedAuthHeading);
              MarcAuthorities.verifyNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 1);

              // Step 10: Click "1": the Shared instance (Source - MARC) in Inventory
              MarcAuthorities.verifyNumberOfTitlesLinkOpensInNewTab(testData.sharedAuthHeading, 1);
              MarcAuthorities.clickOnNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 1);
              InventoryInstance.waitLoading();
              InventoryInstance.waitInstanceRecordViewOpened();
              InventoryInstance.checkInstanceTitle(testData.instanceTitle);
              InstanceRecordView.verifyInstanceSource('MARC');

              // Step 11: "Contributor": the 100 one has the "MARC authority" icon, the 700 one - not
              InstanceRecordView.verifyContributorNameWithMarcAppIcon(
                0,
                1,
                testData.sharedAuthHeading,
              );
              InstanceRecordView.verifyContributorNameWithoutMarcAppIcon(
                1,
                testData.localM1AuthHeading,
              );

              // Step 12: "View source": only the 100 field is linked
              verifyOnlyTag100LinkedInViewSource();

              // Steps 13-15: Switch active affiliation to Central
              ConsortiumManager.switchActiveAffiliation(
                tenantNames.university,
                tenantNames.central,
              );
              ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
              TopMenuNavigation.navigateToApp(APPLICATION_NAMES.MARC_AUTHORITY);
              MarcAuthorities.waitLoading();

              // Step 16: The Shared authority: "Number of titles" is 1
              MarcAuthorities.searchBeats(testData.sharedAuthHeading);
              MarcAuthorities.verifyNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 1);

              // Step 17: Click "1": the Shared instance (Source - MARC) in Inventory
              MarcAuthorities.verifyNumberOfTitlesLinkOpensInNewTab(testData.sharedAuthHeading, 1);
              MarcAuthorities.clickOnNumberOfTitlesForRowWithValue(testData.sharedAuthHeading, 1);
              InventoryInstance.waitLoading();
              InventoryInstance.waitInstanceRecordViewOpened();
              InventoryInstance.checkInstanceTitle(testData.instanceTitle);
              InstanceRecordView.verifyInstanceSource('MARC');

              // Step 18: Actions >> Edit MARC bibliographic record: only the 100 field is linked
              InventoryInstance.editMarcBibliographicRecord();
              QuickMarcEditor.verifyTagFieldAfterLinking(...linked100FieldValues);
              QuickMarcEditor.verifyTagFieldAfterUnlinking(...notLinked650FieldValues);
              QuickMarcEditor.verifyTagFieldAfterUnlinking(...notLinked700FieldValues);
            },
          );
        });
      });
    });
  });
});
