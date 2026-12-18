import {
  DEFAULT_DATA_EXPORT_JOB_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
} from '../../../../../support/constants';
import Permissions from '../../../../../support/dictionary/permissions';
import ExportFile from '../../../../../support/fragments/data-export/exportFile';
import DataImport from '../../../../../support/fragments/data_import/dataImport';
import NewJobProfile from '../../../../../support/fragments/data_import/job_profiles/newJobProfile';
import InventoryInstance from '../../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../../support/fragments/inventory/inventoryInstances';
import MarcAuthorities from '../../../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthority from '../../../../../support/fragments/marcAuthority/marcAuthority';
import QuickMarcEditor from '../../../../../support/fragments/quickMarcEditor';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
  MatchProfiles as SettingsMatchProfiles,
} from '../../../../../support/fragments/settings/dataImport';
import NewActionProfile from '../../../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewFieldMappingProfile from '../../../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import NewMatchProfile from '../../../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import TopMenu from '../../../../../support/fragments/topMenu';
import Users from '../../../../../support/fragments/users/users';
import FileManager from '../../../../../support/utils/fileManager';
import parseMrcFileContentAndVerify from '../../../../../support/utils/parseMrcFileContent';
import getRandomPostfix, { randomNDigitNumber } from '../../../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Bibliographic', () => {
    describe('Edit MARC bib', () => {
      describe('Manual linking', () => {
        const randomPostfix = getRandomPostfix();
        const randomDigits = `397345${randomNDigitNumber(18)}`;

        const marcFieldTags = {
          tag008: '008',
          tag010: '010',
          tag100: '100',
          tag150: '150',
          tag240: '240',
          tag245: '245',
          tag650: '650',
        };

        const testData = {
          // Both authorities have a valid prefix in 001 and no 010
          authority1_001: `n${randomDigits}1`,
          authority2_001: `sj${randomDigits}2`,
          // 010 $a added to the subject authority: valid prefix; to the name-title one: no prefix
          authority2_010a_AddedByB: `sj${randomDigits}3`,
          authority1_010a_AddedByB_NoPrefix: `${randomDigits}4`,
          namesUrlPrefix: 'http://id.loc.gov/authorities/names/',
          subjectsUrlPrefix: 'http://id.loc.gov/authorities/childrensSubjects/',
          instanceTitle: `AT_C397345_MarcBibInstance_${randomPostfix}`,
          instanceTitleUpdatedByA: `AT_C397345_MarcBibInstance_${randomPostfix} Updated linked fields`,
          authority1Heading: `AT_C397345_MarcAuthority1_${randomPostfix}`,
          authority1Title: `AT_C397345_Variations_${randomPostfix}`,
          authority2Heading: `AT_C397345_MarcAuthority2_${randomPostfix}`,
        };

        const fileNames = {
          authority1Csv: `AT_C397345_authority1UUID_${randomPostfix}.csv`,
          authority2Csv: `AT_C397345_authority2UUID_${randomPostfix}.csv`,
          authority1Exported: `AT_C397345_authority1Exported_${randomPostfix}.mrc`,
          authority2Exported: `AT_C397345_authority2Exported_${randomPostfix}.mrc`,
          authority1Edited: `AT_C397345_authority1Edited_${randomPostfix}.mrc`,
          authority2Edited: `AT_C397345_authority2Edited_${randomPostfix}.mrc`,
          merged: `AT_C397345_authoritiesToUpdate_${randomPostfix}.mrc`,
          uploaded: `AT_C397345_authoritiesImported_${randomPostfix}.mrc`,
        };

        const profileName = `AT_C397345 Update MARC authority records by matching 999 ff $s ${randomPostfix}`;
        const mappingProfile = { name: profileName };
        const actionProfile = {
          name: profileName,
          action: 'UPDATE',
          folioRecordType: EXISTING_RECORD_NAMES.MARC_AUTHORITY,
        };
        const matchProfile = {
          profileName,
          incomingRecordFields: { field: '999', in1: 'f', in2: 'f', subfield: 's' },
          existingRecordFields: { field: '999', in1: 'f', in2: 'f', subfield: 's' },
          recordType: EXISTING_RECORD_NAMES.MARC_AUTHORITY,
        };

        // 100 with "$t" (name-title) to be linked to bib 240
        const marcAuth1Fields = [
          {
            tag: marcFieldTags.tag100,
            content: `$a ${testData.authority1Heading} $t ${testData.authority1Title}`,
            indicators: ['1', '\\'],
          },
        ];

        // 150 (subject) to be linked to bib 650
        const marcAuth2Fields = [
          {
            tag: marcFieldTags.tag150,
            content: `$a ${testData.authority2Heading}`,
            indicators: ['\\', '\\'],
          },
        ];

        const marcBibFields = [
          {
            tag: marcFieldTags.tag008,
            content: QuickMarcEditor.valid008ValuesInstance,
          },
          {
            tag: marcFieldTags.tag240,
            content: `$a ${testData.authority1Title}`,
            indicators: ['1', '0'],
          },
          {
            tag: marcFieldTags.tag245,
            content: `$a ${testData.instanceTitle}`,
            indicators: ['1', '0'],
          },
          {
            tag: marcFieldTags.tag650,
            content: `$a ${testData.authority2Heading}`,
            indicators: ['\\', '0'],
          },
        ];

        const getLinkedFieldData = (tag, indicators, content, zeroSubfieldValue) => [
          tag,
          indicators[0],
          indicators[1],
          content,
          '',
          `$0 ${zeroSubfieldValue}`,
          '',
        ];

        const linkedFieldData240 = getLinkedFieldData(
          marcFieldTags.tag240,
          marcBibFields[1].indicators,
          `$a ${testData.authority1Title}`,
          `${testData.namesUrlPrefix}${testData.authority1_001}`,
        );
        const linkedFieldData650 = getLinkedFieldData(
          marcFieldTags.tag650,
          marcBibFields[3].indicators,
          `$a ${testData.authority2Heading}`,
          `${testData.subjectsUrlPrefix}${testData.authority2_001}`,
        );
        // 240: the new 010 $a has no valid prefix, so "$0" is not updated
        const updatedLinkedFieldData240 = linkedFieldData240;
        // 650: the new 010 $a has a valid prefix, so "$0" takes its value
        const updatedLinkedFieldData650 = getLinkedFieldData(
          marcFieldTags.tag650,
          marcBibFields[3].indicators,
          `$a ${testData.authority2Heading}`,
          `${testData.subjectsUrlPrefix}${testData.authority2_010a_AddedByB}`,
        );

        let user;
        let authority1Id;
        let authority2Id;
        let bibId;

        // Exports the authority record (as the second tab does in the case) and adds the given 010
        // field to it. The edited file is saved in cypress/fixtures.
        const exportAuthorityAndAdd010 = ({
          authorityId,
          csvFileName,
          exportedFileName,
          editedFileName,
          expected001,
          added010a,
        }) => {
          FileManager.createFile(`cypress/fixtures/${csvFileName}`, authorityId);
          ExportFile.exportFileViaApi(
            csvFileName,
            'authority',
            DEFAULT_DATA_EXPORT_JOB_PROFILE_NAMES.AUTHORITY,
          ).then((exportJob) => {
            ExportFile.downloadExportedMarcFile(exportedFileName, exportJob);
          });
          // The exported record matches the authority, has a valid prefix in 001 and no "010"
          cy.then(() => {
            parseMrcFileContentAndVerify(
              exportedFileName,
              [
                {
                  uuid: authorityId,
                  assertions: [
                    (record) => expect(record.get('001')[0].value).to.eq(expected001),
                    (record) => expect(record.get(marcFieldTags.tag010)).to.have.length(0),
                  ],
                },
              ],
              1,
              false,
            );
            DataImport.editMarcFieldsInAllRecords(exportedFileName, editedFileName, {
              addFields: [
                {
                  tag: marcFieldTags.tag010,
                  indicators: ['\\', '\\'],
                  content: `$a ${added010a}`,
                },
              ],
            });
          });
        };

        before('Create users, data', () => {
          cy.getAdminToken();
          InventoryInstances.deleteInstanceByTitleViaApi('C397345_');
          MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C397345_');

          // "Update MARC authority records by matching 999 ff $s subfield value" job profile
          NewFieldMappingProfile.createMappingProfileForUpdateMarcAuthViaApi(mappingProfile)
            .then((mappingProfileResponse) => {
              mappingProfile.id = mappingProfileResponse.body.id;
              return NewActionProfile.createActionProfileViaApi(actionProfile, mappingProfile.id);
            })
            .then((actionProfileResponse) => {
              actionProfile.id = actionProfileResponse.body.id;
              return NewMatchProfile.createMatchProfileWithIncomingAndExistingRecordsViaApi(
                matchProfile,
              );
            })
            .then((matchProfileResponse) => {
              matchProfile.id = matchProfileResponse.body.id;
              NewJobProfile.createJobProfileWithLinkedMatchAndActionProfilesViaApi(
                profileName,
                matchProfile.id,
                actionProfile.id,
              );
            });

          // Two MARC Authority records with a valid prefix in 001 and no 010, not linked yet
          MarcAuthorities.createMarcAuthorityViaAPI(
            testData.authority1_001,
            '',
            marcAuth1Fields,
          ).then((id) => {
            authority1Id = id;
          });
          MarcAuthorities.createMarcAuthorityViaAPI(
            testData.authority2_001,
            '',
            marcAuth2Fields,
          ).then((id) => {
            authority2Id = id;
          });

          cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, marcBibFields).then(
            (instanceId) => {
              bibId = instanceId;
            },
          );

          cy.createTempUser([
            Permissions.moduleDataImportEnabled.gui,
            Permissions.inventoryAll.gui,
            Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
            Permissions.uiQuickMarcQuickMarcAuthorityLinkUnlink.gui,
            Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
            Permissions.dataExportUploadExportDownloadFileViewLogs.gui,
          ]).then((userProperties) => {
            user = userProperties;
          });
        });

        after('Delete users, data', () => {
          cy.getAdminToken(false);
          Users.deleteViaApi(user.userId);
          InventoryInstance.deleteInstanceViaApi(bibId);
          MarcAuthority.deleteViaAPI(authority1Id, true);
          MarcAuthority.deleteViaAPI(authority2Id, true);
          SettingsJobProfiles.deleteJobProfileByNameViaApi(profileName);
          SettingsMatchProfiles.deleteMatchProfileByNameViaApi(profileName);
          SettingsActionProfiles.deleteActionProfileByNameViaApi(profileName);
          SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(profileName);
          [
            fileNames.authority1Csv,
            fileNames.authority2Csv,
            fileNames.authority1Exported,
            fileNames.authority2Exported,
            fileNames.authority1Edited,
            fileNames.authority2Edited,
            fileNames.merged,
          ].forEach((fileName) => FileManager.deleteFile(`cypress/fixtures/${fileName}`));
          // downloadExportedMarcFile saves the exported files to cypress/downloads as well
          FileManager.deleteFileFromDownloadsByMask(
            fileNames.authority1Exported,
            fileNames.authority2Exported,
          );
        });

        it(
          'C397345 Add "010" value with\\without valid prefix in "MARC authority" record while "MARC Bib" record being edited and linked (NOT saved link; "$0" = "001" with valid prefix) (promin)',
          { tags: ['extendedPath', 'promin', 'C397345'] },
          () => {
            // Step 1: Open the MARC bib record for editing; there are no linked fields
            cy.login(user.username, user.password, {
              path: TopMenu.inventoryPath,
              waiter: InventoryInstances.waitContentLoading,
            });
            InventoryInstances.searchByTitle(bibId);
            InventoryInstances.selectInstanceById(bibId);
            InventoryInstance.waitLoading();
            InventoryInstance.waitInstanceRecordViewOpened();
            InventoryInstance.editMarcBibliographicRecord();
            QuickMarcEditor.waitLoading();
            QuickMarcEditor.verifyRowLinkedByTag(marcFieldTags.tag240, { isLinked: false });
            QuickMarcEditor.verifyRowLinkedByTag(marcFieldTags.tag650, { isLinked: false });

            // Steps 2-4: Link 240 to the name-title authority
            InventoryInstance.verifyAndClickLinkIcon(marcFieldTags.tag240);
            MarcAuthorities.switchToSearch();
            InventoryInstance.verifySelectMarcAuthorityModal();
            InventoryInstance.searchResults(testData.authority1Heading);
            MarcAuthorities.clickLinkButton();
            QuickMarcEditor.verifyAfterLinkingAuthority(marcFieldTags.tag240);
            QuickMarcEditor.verifyTagFieldAfterLinkingByTag(...linkedFieldData240);

            // Steps 5-7: Link 650 to the subject authority
            InventoryInstance.verifyAndClickLinkIcon(marcFieldTags.tag650);
            MarcAuthorities.switchToSearch();
            InventoryInstance.verifySelectMarcAuthorityModal();
            InventoryInstance.searchResults(testData.authority2Heading);
            MarcAuthorities.clickLinkButton();
            QuickMarcEditor.verifyAfterLinkingAuthority(marcFieldTags.tag650);
            QuickMarcEditor.verifyTagFieldAfterLinkingByTag(...linkedFieldData650);

            // Steps 8-14: While the bib record stays open (the links are not saved), the second
            // browser tab is replaced by API calls: export both authorities, add "010" fields to
            // the exported records (valid prefix to the subject one, no valid prefix to the
            // name-title one), save the file
            cy.getAdminToken(false);
            exportAuthorityAndAdd010({
              authorityId: authority1Id,
              csvFileName: fileNames.authority1Csv,
              exportedFileName: fileNames.authority1Exported,
              editedFileName: fileNames.authority1Edited,
              expected001: testData.authority1_001,
              added010a: testData.authority1_010a_AddedByB_NoPrefix,
            });
            exportAuthorityAndAdd010({
              authorityId: authority2Id,
              csvFileName: fileNames.authority2Csv,
              exportedFileName: fileNames.authority2Exported,
              editedFileName: fileNames.authority2Edited,
              expected001: testData.authority2_001,
              added010a: testData.authority2_010a_AddedByB,
            });
            cy.then(() => {
              // Both edited records go to one file, as in the case
              DataImport.editMarcFileAddNewRecords(
                fileNames.authority1Edited,
                fileNames.merged,
                fileNames.authority2Edited,
              );
            });

            // Steps 15-16: Run the update job profile with the edited file via API
            cy.then(() => {
              cy.getToken(user.username, user.password);
              DataImport.uploadFileViaApi(fileNames.merged, fileNames.uploaded, profileName);
            });
            // The update of the authorities is processed asynchronously; wait until the search
            // index holds the new natural ID of the subject authority before saving the bib
            cy.then(() => {
              cy.recurse(
                () =>
                  cy.okapiRequest({
                    path: 'search/authorities',
                    searchParams: { query: `id=="${authority2Id}"` },
                    isDefaultSearchParamsRequired: false,
                  }),
                ({ body }) => body.authorities[0]?.naturalId === testData.authority2_010a_AddedByB,
                { limit: 20, timeout: 60000, delay: 3000 },
              );
            });

            // Step 17: Update 245 in the open editor and "Save & close"; the save succeeds
            cy.then(() => {
              QuickMarcEditor.updateExistingField(
                marcFieldTags.tag245,
                `$a ${testData.instanceTitleUpdatedByA}`,
              );
              QuickMarcEditor.checkContentByTag(
                marcFieldTags.tag245,
                `$a ${testData.instanceTitleUpdatedByA}`,
              );
              QuickMarcEditor.pressSaveAndClose();
              QuickMarcEditor.checkAfterSaveAndClose();
              InventoryInstance.waitLoading();

              // The save is processed asynchronously; wait until the changes are in the record
              cy.recurse(
                () => cy.getMarcRecordDataViaAPI(bibId),
                (marcData) => {
                  const field245 = marcData.fields.find(
                    (field) => field.tag === marcFieldTags.tag245,
                  );
                  return field245.content.includes('Updated linked fields');
                },
                { limit: 20, timeout: 60000, delay: 3000 },
              );

              // Step 18: Open the editor again; 650 "$0" updated to 010 $a, 240 "$0" not updated
              InventoryInstance.waitInstanceRecordViewOpened();
              InventoryInstance.editMarcBibliographicRecord();
              QuickMarcEditor.waitLoading();
              QuickMarcEditor.verifyTagFieldAfterLinkingByTag(...updatedLinkedFieldData650);
              QuickMarcEditor.verifyTagFieldAfterLinkingByTag(...updatedLinkedFieldData240);
              QuickMarcEditor.checkContentByTag(
                marcFieldTags.tag245,
                `$a ${testData.instanceTitleUpdatedByA}`,
              );
            });
          },
        );
      });
    });
  });
});
