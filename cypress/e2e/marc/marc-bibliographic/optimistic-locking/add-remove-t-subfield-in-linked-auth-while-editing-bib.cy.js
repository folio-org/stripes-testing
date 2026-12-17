import {
  DEFAULT_DATA_EXPORT_JOB_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
} from '../../../../support/constants';
import Permissions from '../../../../support/dictionary/permissions';
import ExportFile from '../../../../support/fragments/data-export/exportFile';
import DataImport from '../../../../support/fragments/data_import/dataImport';
import NewJobProfile from '../../../../support/fragments/data_import/job_profiles/newJobProfile';
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthority from '../../../../support/fragments/marcAuthority/marcAuthority';
import QuickMarcEditor from '../../../../support/fragments/quickMarcEditor';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
  MatchProfiles as SettingsMatchProfiles,
} from '../../../../support/fragments/settings/dataImport';
import NewActionProfile from '../../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewFieldMappingProfile from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import NewMatchProfile from '../../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import parseMrcFileContentAndVerify from '../../../../support/utils/parseMrcFileContent';
import getRandomPostfix, { randomNDigitNumber } from '../../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Bibliographic', () => {
    describe('Optimistic locking', () => {
      const randomPostfix = getRandomPostfix();
      const randomDigits = `397350${randomNDigitNumber(18)}`;

      const marcFieldTags = {
        tag008: '008',
        tag100: '100',
        tag240: '240',
        tag245: '245',
      };

      const testData = {
        authority1_001: `n${randomDigits}1`,
        authority2_001: `n${randomDigits}2`,
        instanceTitle: `AT_C397350_MarcBibInstance_${randomPostfix}`,
        instanceTitleUpdatedByA: `AT_C397350_MarcBibInstance_${randomPostfix}_Updated`,
        // authority 1: 100 without "$t" ("$t" is added by the update)
        authority1Heading: `AT_C397350_MarcAuthority1_${randomPostfix}`,
        authority1TitleAddedByB: `AT_C397350_AddedTitle_${randomPostfix}`,
        // authority 2: 100 with "$t" ("$t" is removed by the update)
        authority2Heading: `AT_C397350_MarcAuthority2_${randomPostfix}`,
        authority2Title: `AT_C397350_Variations_${randomPostfix}`,
      };

      const fileNames = {
        authority1Csv: `AT_C397350_authority1UUID_${randomPostfix}.csv`,
        authority2Csv: `AT_C397350_authority2UUID_${randomPostfix}.csv`,
        authority1Exported: `AT_C397350_authority1Exported_${randomPostfix}.mrc`,
        authority2Exported: `AT_C397350_authority2Exported_${randomPostfix}.mrc`,
        authority1Edited: `AT_C397350_authority1Edited_${randomPostfix}.mrc`,
        authority2Edited: `AT_C397350_authority2Edited_${randomPostfix}.mrc`,
        merged: `AT_C397350_authoritiesToUpdate_${randomPostfix}.mrc`,
        uploaded: `AT_C397350_authoritiesImported_${randomPostfix}.mrc`,
      };

      const profileName = `AT_C397350 Update MARC authority records by matching 999 ff $s ${randomPostfix}`;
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

      const marcAuth1Fields = [
        {
          tag: marcFieldTags.tag100,
          content: `$a ${testData.authority1Heading}`,
          indicators: ['1', '\\'],
        },
      ];

      const marcAuth2Fields = [
        {
          tag: marcFieldTags.tag100,
          content: `$a ${testData.authority2Heading} $t ${testData.authority2Title}`,
          indicators: ['1', '\\'],
        },
      ];

      const marcBibFields = [
        {
          tag: marcFieldTags.tag008,
          content: QuickMarcEditor.valid008ValuesInstance,
        },
        {
          tag: marcFieldTags.tag100,
          content: `$a ${testData.authority1Heading}`,
          indicators: ['1', '\\'],
        },
        {
          tag: marcFieldTags.tag240,
          content: `$a ${testData.authority2Title}`,
          indicators: ['1', '0'],
        },
        {
          tag: marcFieldTags.tag245,
          content: `$a ${testData.instanceTitle}`,
          indicators: ['1', '0'],
        },
      ];

      let user;
      let authority1Id;
      let authority2Id;
      let bibId;

      // Exports the authority record (as the second tab does in the case) and replaces its 100
      // field with the given content. The edited file is saved in cypress/fixtures.
      const exportAuthorityAndEdit100 = ({
        authorityId,
        csvFileName,
        exportedFileName,
        editedFileName,
        expectedHas$t,
        updated100Content,
      }) => {
        FileManager.createFile(`cypress/fixtures/${csvFileName}`, authorityId);
        ExportFile.exportFileViaApi(
          csvFileName,
          'authority',
          DEFAULT_DATA_EXPORT_JOB_PROFILE_NAMES.AUTHORITY,
        ).then((exportJob) => {
          ExportFile.downloadExportedMarcFile(exportedFileName, exportJob);
        });
        cy.then(() => {
          // The exported record matches the authority; "$t" is in 100 of one record only
          parseMrcFileContentAndVerify(
            exportedFileName,
            [
              {
                uuid: authorityId,
                assertions: [
                  (record) =>
                    expect(
                      record.get(marcFieldTags.tag100)[0].subf.some(([code]) => code === 't'),
                    ).to.eq(expectedHas$t),
                ],
              },
            ],
            1,
            false,
          );
          DataImport.editMarcFieldsInAllRecords(exportedFileName, editedFileName, {
            editFields: [{ tag: marcFieldTags.tag100, content: updated100Content }],
          });
        });
      };

      before('Create users, data', () => {
        cy.getAdminToken();
        InventoryInstances.deleteInstanceByTitleViaApi('C397350_');
        MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C397350_');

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

        // Two MARC Authority records: one without "$t" in 100, another with "$t" in 100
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

        // MARC Bib record linked to both authorities (100 -> 100, 240 -> 100 with "$t")
        cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, marcBibFields).then(
          (instanceId) => {
            bibId = instanceId;
          },
        );

        cy.then(() => {
          QuickMarcEditor.linkMarcRecordsViaApi({
            bibId,
            authorityIds: [authority1Id, authority2Id],
            bibFieldTags: [marcFieldTags.tag100, marcFieldTags.tag240],
            authorityFieldTags: [marcFieldTags.tag100, marcFieldTags.tag100],
            finalBibFieldContents: [
              `$a ${testData.authority1Heading}`,
              `$a ${testData.authority2Title}`,
            ],
          });
        });

        cy.createTempUser([
          Permissions.moduleDataImportEnabled.gui,
          Permissions.inventoryAll.gui,
          Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
          Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
          // without it the editor shows no link/unlink icons, which the linked-row checks expect
          Permissions.uiQuickMarcQuickMarcAuthorityLinkUnlink.gui,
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
        'C397350 Adding/removing "$t" subfield in controlling field of "MARC Authority" record while "MARC Bib" record being edited (saved link) (promin)',
        { tags: ['extendedPath', 'promin', 'C397350'] },
        () => {
          // Step 1: Open the linked MARC bib record for editing; 100 and 240 are linked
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
          QuickMarcEditor.verifyRowLinkedByTag(marcFieldTags.tag100);
          QuickMarcEditor.verifyRowLinkedByTag(marcFieldTags.tag240);

          // Steps 2-11: While the bib record stays open, the second browser tab is replaced by API
          // calls: export both authorities, add "$t" to 100 of the first record, remove "$t" from
          // 100 of the second one, save the file
          cy.getAdminToken(false);
          exportAuthorityAndEdit100({
            authorityId: authority1Id,
            csvFileName: fileNames.authority1Csv,
            exportedFileName: fileNames.authority1Exported,
            editedFileName: fileNames.authority1Edited,
            expectedHas$t: false,
            updated100Content: `$a ${testData.authority1Heading} $t ${testData.authority1TitleAddedByB}`,
          });
          exportAuthorityAndEdit100({
            authorityId: authority2Id,
            csvFileName: fileNames.authority2Csv,
            exportedFileName: fileNames.authority2Exported,
            editedFileName: fileNames.authority2Edited,
            expectedHas$t: true,
            updated100Content: `$a ${testData.authority2Heading}`,
          });
          cy.then(() => {
            // Both edited records go to one file, as in the case
            DataImport.editMarcFileAddNewRecords(
              fileNames.authority1Edited,
              fileNames.merged,
              fileNames.authority2Edited,
            );
          });

          // Steps 12-13: Run the update job profile with the edited file via API
          cy.then(() => {
            cy.getToken(user.username, user.password);
            DataImport.uploadFileViaApi(fileNames.merged, fileNames.uploaded, profileName);
          });
          // The update of the authorities is propagated to the bib record asynchronously;
          // saving in the editor before that would not meet the newer version
          cy.then(() => {
            cy.recurse(
              () => cy.getMarcRecordDataViaAPI(bibId),
              (marcData) =>
                [marcFieldTags.tag100, marcFieldTags.tag240].every((tag) => {
                  const field = marcData.fields.find((marcField) => marcField.tag === tag);
                  return !field.linkDetails?.authorityId;
                }),
              { limit: 20, timeout: 60000, delay: 3000 },
            );
          });

          // Step 14: Update 245 in the open editor and "Save & keep editing"; banner is shown
          cy.then(() => {
            QuickMarcEditor.updateExistingField(
              marcFieldTags.tag245,
              `$a ${testData.instanceTitleUpdatedByA}`,
            );
            QuickMarcEditor.checkContentByTag(
              marcFieldTags.tag245,
              `$a ${testData.instanceTitleUpdatedByA}`,
            );
            QuickMarcEditor.clickSaveAndKeepEditingButton();
            QuickMarcEditor.verifyOptimisticLockingBanner();
            QuickMarcEditor.verifySaveAndCloseButtonEnabled();
            QuickMarcEditor.verifySaveAndKeepEditingButtonEnabled();

            // Step 15: Click "View latest version"; detail view of the bib record is opened
            QuickMarcEditor.clickViewLatestVersionLink();
            InventoryInstance.waitLoading();
            InventoryInstance.waitInstanceRecordViewOpened();
            InventoryInstance.checkInstanceTitle(testData.instanceTitle);

            // Step 16: Open the editor again; 100 and 240 are unlinked
            InventoryInstance.editMarcBibliographicRecord();
            QuickMarcEditor.waitLoading();
            QuickMarcEditor.verifyRowLinkedByTag(marcFieldTags.tag100, { isLinked: false });
            QuickMarcEditor.verifyRowLinkedByTag(marcFieldTags.tag240, { isLinked: false });
          });
        },
      );
    });
  });
});
