import { MARC_AUTHORITY_BROWSE_OPTIONS } from '../../../../../../support/constants';
import Affiliations, { tenantNames } from '../../../../../../support/dictionary/affiliations';
import CapabilitySets from '../../../../../../support/dictionary/capabilitySets';
import InventoryInstance from '../../../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../../../support/fragments/inventory/inventoryInstances';
import InventorySearchAndFilter from '../../../../../../support/fragments/inventory/inventorySearchAndFilter';
import MarcAuthorities from '../../../../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthoritiesSearch from '../../../../../../support/fragments/marcAuthority/marcAuthoritiesSearch';
import MarcAuthority from '../../../../../../support/fragments/marcAuthority/marcAuthority';
import QuickMarcEditor from '../../../../../../support/fragments/quickMarcEditor';
import ConsortiumManager from '../../../../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenu from '../../../../../../support/fragments/topMenu';
import Users from '../../../../../../support/fragments/users/users';
import getRandomPostfix, { getRandomLetters } from '../../../../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Bibliographic', () => {
    describe('Derive MARC bib', () => {
      describe('Manual linking', () => {
        describe('Consortia', () => {
          const randomPostfix = getRandomPostfix();
          const bibTitle = `AT_C794512_MarcBibInstance_${randomPostfix}`;
          // Unique $a values (the same in the bib 6XX field and the authority 1XX field)
          const headingA = (tag) => `AT_C794512_${tag}_${randomPostfix}`;
          // The authorities get natural ids "<prefix><number>", so $0 of a linked field is the same
          const authorityPrefix = getRandomLetters(15);
          const derivedPaneHeaderText = 'Derive a new local MARC bib record';

          // Linking rules (rule id -> linkable subfields) of the 600-655 fields (rule ids 8-14)
          const centralLinkingRules = {
            8: 'abcdgjqfhklmnoprstvxyz',
            9: 'abcdgfhklmnoprstvxyz',
            10: 'aceqfhklpstdgn',
            11: 'adfghklmnoprst',
            12: 'a',
            13: 'a',
            14: 'avxyz',
          };
          const memberLinkingRules = {
            8: 'abcdgjqfhklmnoprst',
            9: 'abcdgfhklmnoprst',
            10: 'aceqfhklpstdgnvxyz',
            11: 'a',
            12: 'abgvxyz',
            13: 'agvxyz',
            14: 'a',
          };

          // The derived record is Local in the Member tenant: the Member tenant rules apply.
          // 600/610/611 have a linkable $t, so the app selects "Name-title" (TestRail: "Personal
          // name"/"Corporate/Conference name")
          const fields = [
            {
              tag: '600',
              indicators: ['0', '0'],
              bibContent: `$a ${headingA('600')} $b Numeration $c (Fictitious character) $c second title $d Dates associated with a name $e Relator term $g Miscellaneous information $j Attribution qualifier $q Fuller form of name $f Date of a work $h Medium $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section of a work $o Arranged statement for music $p Name of part/section of a work $r Key for music $s Version $t Wakanda Forever $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision $4 .prt $2 test`,
              authorityTag: '100',
              authorityIndicators: ['0', '\\'],
              authorityContent: `$a ${headingA('600')} $b Numeration $c (Fictitious character) $d Dates associated with a name $c second title $e Relator term $f Date of a work $g Miscellaneous information $h Medium $j Attribution qualifier $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section of a work $o Arranged statement for music $p Name of part/section of a work $q Fuller form of name $r Key for music $s Version $t Wakanda Forever $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              browseOption: MARC_AUTHORITY_BROWSE_OPTIONS.NAME_TITLE,
              browseQuery: `${headingA('600')} Numeration (Fictitious character) second title Dates associated with a name Miscellaneous information Attribution qualifier Fuller form of name Date of a work Medium Form subheading Language of a work Medium of performance for music Number of part/section of a work Arranged statement for music Name of part/section of a work Key for music Version Wakanda Forever`,
              controlledLetterSubfields: `$a ${headingA('600')} $b Numeration $c (Fictitious character) $d Dates associated with a name $c second title $f Date of a work $g Miscellaneous information $h Medium $j Attribution qualifier $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section of a work $o Arranged statement for music $p Name of part/section of a work $q Fuller form of name $r Key for music $s Version $t Wakanda Forever`,
              uncontrolledLetterSubfields:
                '$e Relator term $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision',
              uncontrolledDigitSubfields: '$4 .prt $2 test',
            },
            {
              tag: '610',
              indicators: ['\\', '\\'],
              bibContent: `$a ${headingA('610')} $b Hrvatski program $c Location of meeting $d Date of meeting or treaty signing $e Relator term $f Date of a work $g Miscellaneous information $h Medium $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section/meeting $o Arranged statement for music $p Name of part/section of a work $r Key for music $s Version $t Title of a work $u Affiliation $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              authorityTag: '110',
              authorityIndicators: ['2', '0'],
              authorityContent: `$a ${headingA('610')} $b Hrvatski program $c Location of meeting $d Date of meeting or treaty signing $e Relator term $e Term 2 $f Date of a work $g Miscellaneous information $h Medium $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section/meeting $o Arranged statement for music $p Name of part/section of a work $r Key for music $s Version $t Title of a work $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              browseOption: MARC_AUTHORITY_BROWSE_OPTIONS.NAME_TITLE,
              browseQuery: `${headingA('610')} Hrvatski program Location of meeting Date of meeting or treaty signing Date of a work Miscellaneous information Medium Form subheading Language of a work Medium of performance for music Number of part/section/meeting Arranged statement for music Name of part/section of a work Key for music Version Title of a work`,
              controlledLetterSubfields: `$a ${headingA('610')} $b Hrvatski program $c Location of meeting $d Date of meeting or treaty signing $f Date of a work $g Miscellaneous information $h Medium $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section/meeting $o Arranged statement for music $p Name of part/section of a work $r Key for music $s Version $t Title of a work`,
              uncontrolledLetterSubfields:
                '$e Relator term $u Affiliation $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision',
              uncontrolledDigitSubfields: '',
            },
            {
              tag: '611',
              indicators: ['\\', '\\'],
              bibContent: `$a ${headingA('611')} $b Subordinate unit $c Location of meeting $d Date $e Subordinate unit $f Date of a work $g Inf $h Medium $k Form subheading $l Language of a work $m Moo $n Nou $o Opps $q Name of meeting following jurisdiction name entry element $p Name of part/section of a work $r right $s Version $t Title of a work $u Date of meeting or treaty signing $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              authorityTag: '111',
              authorityIndicators: ['2', '\\'],
              authorityContent: `$a ${headingA('611')} $c Location of meeting $d Date of meeting or treaty signing $e Subordinate unit $f Date of a work $g Miscellaneous information $h Medium $j Relator term $k Form subheading $l Language of a work $n Number of part/section/meeting $p Name of part/section of a work $q Name of meeting following jurisdiction name entry element $s Version $t Title of a work $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              browseOption: MARC_AUTHORITY_BROWSE_OPTIONS.NAME_TITLE,
              browseQuery: `${headingA('611')} Location of meeting Date Subordinate unit Date of a work Inf Medium Form subheading Language of a work Nou Name of meeting following jurisdiction name entry element Name of part/section of a work Version Title of a work Form subdivision General subdivision Chronological subdivision Geographic subdivision`,
              controlledLetterSubfields: `$a ${headingA('611')} $c Location of meeting $d Date of meeting or treaty signing $e Subordinate unit $f Date of a work $g Miscellaneous information $h Medium $k Form subheading $l Language of a work $n Number of part/section/meeting $p Name of part/section of a work $q Name of meeting following jurisdiction name entry element $s Version $t Title of a work $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              uncontrolledLetterSubfields:
                '$b Subordinate unit $m Moo $o Opps $r right $u Date of meeting or treaty signing',
              uncontrolledDigitSubfields: '',
            },
            {
              tag: '630',
              indicators: ['\\', '\\'],
              bibContent: `$a ${headingA('630')} $d Date of treaty signing $e Term $f Date of a work $g Miscellaneous information $h Medium $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section of a work $o Arranged statement for music $p Name of part/section of a work $r Key for music $s Version $t Title of a work $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              authorityTag: '130',
              authorityIndicators: ['\\', '0'],
              authorityContent: `$a ${headingA('630')} $d Date of treaty signing $f Date of a work $g Miscellaneous information $h Medium $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section of a work $o Arranged statement for music $p Name of part/section of a work $r Key for music $s Version $t Title of a work $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              browseOption: MARC_AUTHORITY_BROWSE_OPTIONS.UNIFORM_TITLE,
              browseQuery: headingA('630'),
              controlledLetterSubfields: `$a ${headingA('630')}`,
              uncontrolledLetterSubfields:
                '$d Date of treaty signing $e Term $f Date of a work $g Miscellaneous information $h Medium $k Form subheading $l Language of a work $m Medium of performance for music $n Number of part/section of a work $o Arranged statement for music $p Name of part/section of a work $r Key for music $s Version $t Title of a work $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision',
              uncontrolledDigitSubfields: '',
            },
            {
              tag: '650',
              indicators: ['\\', '\\'],
              bibContent: `$a ${headingA('650')} $b debating $c Location $d Date $e Term $g Miscellaneous information $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              authorityTag: '150',
              authorityIndicators: ['\\', '\\'],
              authorityContent: `$a ${headingA('650')} $b debating $g Miscellaneous information $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              browseOption: MARC_AUTHORITY_BROWSE_OPTIONS.SUBJECT,
              browseQuery: `${headingA('650')} debating Miscellaneous information Form subdivision General subdivision Chronological subdivision Geographic subdivision`,
              controlledLetterSubfields: `$a ${headingA('650')} $b debating $g Miscellaneous information $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              uncontrolledLetterSubfields: '$c Location $d Date $e Term',
              uncontrolledDigitSubfields: '',
            },
            {
              tag: '651',
              indicators: ['\\', '\\'],
              bibContent: `$a ${headingA('651')} $e Term $g Place in Texas $4 Test $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              authorityTag: '151',
              authorityIndicators: ['\\', '\\'],
              authorityContent: `$a ${headingA('651')} $g Place in Texas $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              browseOption: MARC_AUTHORITY_BROWSE_OPTIONS.GEOGRAPHIC_NAME,
              browseQuery: `${headingA('651')} Place in Texas Form subdivision General subdivision Chronological subdivision Geographic subdivision`,
              controlledLetterSubfields: `$a ${headingA('651')} $g Place in Texas $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              uncontrolledLetterSubfields: '$e Term',
              uncontrolledDigitSubfields: '$4 Test',
            },
            {
              tag: '655',
              indicators: ['\\', '\\'],
              bibContent: `$a ${headingA('655')} $b Bowl $c Chicken $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision $7 Luck`,
              authorityTag: '155',
              authorityIndicators: ['\\', '\\'],
              authorityContent: `$a ${headingA('655')} $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision`,
              // TestRail says "Subject", the app selects "Genre" for 655 (as in C770440)
              browseOption: MARC_AUTHORITY_BROWSE_OPTIONS.GENRE,
              browseQuery: headingA('655'),
              controlledLetterSubfields: `$a ${headingA('655')}`,
              uncontrolledLetterSubfields:
                '$b Bowl $c Chicken $v Form subdivision $x General subdivision $y Chronological subdivision $z Geographic subdivision',
              uncontrolledDigitSubfields: '$7 Luck',
            },
          ].map((field, index) => ({ ...field, naturalIdNumber: index + 1 }));

          const capabSetsToAssign = [
            CapabilitySets.uiInventoryInstanceView,
            CapabilitySets.uiQuickMarcQuickMarcEditor,
            CapabilitySets.uiQuickMarcQuickMarcAuthorityRecordsLinkUnlink,
            CapabilitySets.uiQuickMarcEditorDuplicate,
            CapabilitySets.uiMarcAuthoritiesAuthorityRecordView,
          ];

          let user;
          let sourceInstanceId;
          const authorityIds = [];

          const setLinkingRules = (rules) => {
            Object.entries(rules).forEach(([ruleId, subfields]) => {
              QuickMarcEditor.setAuthoritySubfieldsViaApi(ruleId, subfields.split(''));
            });
          };

          before('Create test data and user', () => {
            cy.resetTenant();
            cy.getAdminToken();
            MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('AT_C794512_');
            InventoryInstances.deleteInstanceByTitleViaApi('AT_C794512_');
            cy.setTenant(Affiliations.College);
            InventoryInstances.deleteInstanceByTitleViaApi('AT_C794512_');

            cy.then(() => {
              // Preconditions: Shared MARC bib and Shared MARC authorities (created on Central)
              cy.resetTenant();
              cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, [
                { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
                { tag: '245', content: `$a ${bibTitle}`, indicators: ['1', '0'] },
                ...fields.map(({ tag, indicators, bibContent }) => ({
                  tag,
                  indicators,
                  content: bibContent,
                })),
              ]).then((instanceId) => {
                sourceInstanceId = instanceId;
              });
              fields.forEach((field) => {
                MarcAuthorities.createMarcAuthorityViaAPI(authorityPrefix, field.naturalIdNumber, [
                  {
                    tag: field.authorityTag,
                    content: field.authorityContent,
                    indicators: field.authorityIndicators,
                  },
                ]).then((authorityId) => {
                  authorityIds.push(authorityId);
                });
              });
            })
              .then(() => {
                // Precondition: the user has affiliations and capabilities in Central and Member
                cy.setTenant(Affiliations.College);
                cy.createTempUser([]).then((userProperties) => {
                  user = userProperties;
                  cy.assignCapabilitiesToExistingUser(user.userId, [], capabSetsToAssign);
                });
              })
              .then(() => {
                cy.resetTenant();
                cy.assignCapabilitiesToExistingUser(user.userId, [], capabSetsToAssign);
              });
          });

          after('Reset linking rules, delete test data and user', () => {
            cy.resetTenant();
            cy.getAdminToken(false);
            // Tenant-wide settings: set the default linking rules on both tenants
            QuickMarcEditor.setAuthoritySubfieldsDefault();
            authorityIds.forEach((id) => MarcAuthority.deleteViaAPI(id, true));
            InventoryInstance.deleteInstanceViaApi(sourceInstanceId);

            cy.setTenant(Affiliations.College);
            QuickMarcEditor.setAuthoritySubfieldsDefault();
            // The Local record derived in the Member tenant
            InventoryInstances.deleteInstanceByTitleViaApi(bibTitle);
            Users.deleteViaApi(user.userId);
          });

          it(
            'C794512 Link "Subjects" fields of Local record derived from Shared on Member tenant when different subfields selected as linkable in configs of Central and Member tenants (consortia) (promin)',
            { tags: ['extendedPathECS', 'promin', 'C794512', 'nonParallel'] },
            () => {
              // Preconditions: different linkable subfields of the 6XX fields on Central and Member
              cy.resetTenant();
              cy.getAdminToken();
              setLinkingRules(centralLinkingRules);
              cy.setTenant(Affiliations.College);
              setLinkingRules(memberLinkingRules);

              // Precondition: the Shared record is opened in Inventory on the Member tenant
              cy.login(user.username, user.password, {
                path: TopMenu.inventoryPath,
                waiter: InventoryInstances.waitContentLoading,
              });
              ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college);
              InventorySearchAndFilter.clearDefaultHeldbyFilter();
              InventoryInstances.searchByTitle(sourceInstanceId);
              InventoryInstances.selectInstanceById(sourceInstanceId);
              InventoryInstance.waitLoading();
              InventoryInstance.waitInstanceRecordViewOpened();

              // Step 1: Actions -> Derive new MARC bibliographic record
              InventoryInstance.deriveNewMarcBibRecord();
              QuickMarcEditor.checkPaneheaderContains(derivedPaneHeaderText);

              // Steps 2-15: link each 6XX field to its MARC authority record
              fields.forEach((field) => {
                // Steps 2, 4, 6, 8, 10, 12, 14: the "Select MARC authority" modal - Browse tab,
                // browse option and query built from the linkable subfields (Member rules)
                QuickMarcEditor.clickLinkIconInTagFieldByTag(field.tag);
                InventoryInstance.verifySelectMarcAuthorityModal();
                MarcAuthorities.verifyBrowseTabIsOpened();
                MarcAuthoritiesSearch.verifySelectedSearchOption(field.browseOption);
                MarcAuthoritiesSearch.checkSearchQuery(field.browseQuery);

                // Steps 3, 5, 7, 9, 11, 13, 15: find and open the authority record, link it.
                // Picked from the Browse results of the prefilled query (the unique $a puts it
                // next to the query) - a 1-record search on the Search tab would auto-open it
                MarcAuthorities.selectIncludingTitle(headingA(field.tag));
                InventoryInstance.clickLinkButton();
                QuickMarcEditor.verifyAfterLinkingAuthority(field.tag);
                QuickMarcEditor.verifyTagFieldAfterLinkingByTag(
                  field.tag,
                  field.indicators[0],
                  field.indicators[1],
                  field.controlledLetterSubfields,
                  field.uncontrolledLetterSubfields,
                  `$0 ${authorityPrefix}${field.naturalIdNumber}`,
                  field.uncontrolledDigitSubfields,
                );
              });

              // Step 16: Save & keep editing - the record is saved, the edit pane is opened with
              // the 6XX fields still linked
              QuickMarcEditor.clickSaveAndKeepEditingButton();
              QuickMarcEditor.checkAfterSaveAndKeepEditingDerive();
              QuickMarcEditor.checkPaneheaderContains(/edit/i);
              fields.forEach((field) => {
                QuickMarcEditor.verifyTagFieldAfterLinkingByTag(
                  field.tag,
                  field.indicators[0],
                  field.indicators[1],
                  field.controlledLetterSubfields,
                  field.uncontrolledLetterSubfields,
                  `$0 ${authorityPrefix}${field.naturalIdNumber}`,
                  field.uncontrolledDigitSubfields,
                );
              });
            },
          );
        });
      });
    });
  });
});
