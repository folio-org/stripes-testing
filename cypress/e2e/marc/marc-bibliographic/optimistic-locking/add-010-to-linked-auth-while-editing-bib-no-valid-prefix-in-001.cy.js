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
      const randomDigits = `397339${randomNDigitNumber(18)}`;

      const marcFieldTags = {
        tag001: '001',
        tag008: '008',
        tag010: '010',
        tag100: '100',
        tag245: '245',
        tag700: '700',
      };

      const testData = {
        // Both authorities have no valid prefix in 001 and no 010
        authority1_001: `${randomDigits}1`,
        authority2_001: `${randomDigits}2`,
        // 010 $a added to the first authority: valid prefix; to the second one: no valid prefix
        authority1_010a_AddedByB: `n${randomDigits}3`,
        authority2_010a_AddedByB_NoPrefix: `${randomDigits}4`,
        sourceUrlPrefix: 'http://id.loc.gov/authorities/names/',
        instanceTitle: `AT_C397339_MarcBibInstance_${randomPostfix}`,
        instanceTitleUpdatedByA: `AT_C397339_MarcBibInstance_${randomPostfix}_Updated`,
        authority1Heading: `AT_C397339_MarcAuthority1_${randomPostfix}`,
        authority2Heading: `AT_C397339_MarcAuthority2_${randomPostfix}`,
      };

      const fileNames = {
        authority1Csv: `AT_C397339_authority1UUID_${randomPostfix}.csv`,
        authority2Csv: `AT_C397339_authority2UUID_${randomPostfix}.csv`,
        authority1Exported: `AT_C397339_authority1Exported_${randomPostfix}.mrc`,
        authority2Exported: `AT_C397339_authority2Exported_${randomPostfix}.mrc`,
        authority1Edited: `AT_C397339_authority1Edited_${randomPostfix}.mrc`,
        authority2Edited: `AT_C397339_authority2Edited_${randomPostfix}.mrc`,
        merged: `AT_C397339_authoritiesToUpdate_${randomPostfix}.mrc`,
        uploaded: `AT_C397339_authoritiesImported_${randomPostfix}.mrc`,
      };

      const profileName = `AT_C397339 Update MARC authority records by matching 999 ff $s ${randomPostfix}`;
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
          content: `$a ${testData.authority2Heading}`,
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
          tag: marcFieldTags.tag245,
          content: `$a ${testData.instanceTitle}`,
          indicators: ['1', '1'],
        },
        {
          tag: marcFieldTags.tag700,
          content: `$a ${testData.authority2Heading}`,
          indicators: ['1', '\\'],
        },
      ];

      const getLinkedFieldData = (bibField, heading, zeroSubfieldValue) => [
        bibField.tag,
        bibField.indicators[0],
        bibField.indicators[1],
        `$a ${heading}`,
        '',
        `$0 ${zeroSubfieldValue}`,
        '',
      ];

      // No valid prefix in 001 and no 010: the authorities have no source file, so "$0" = "001"
      const initialLinkedFieldData100 = getLinkedFieldData(
        marcBibFields[1],
        testData.authority1Heading,
        testData.authority1_001,
      );
      const initialLinkedFieldData700 = getLinkedFieldData(
        marcBibFields[3],
        testData.authority2Heading,
        testData.authority2_001,
      );
      // 100: the new 010 $a has a valid prefix, so "$0" takes its value
      const updatedLinkedFieldData100 = getLinkedFieldData(
        marcBibFields[1],
        testData.authority1Heading,
        `${testData.sourceUrlPrefix}${testData.authority1_010a_AddedByB}`,
      );
      // 700: the new 010 $a has no valid prefix, so "$0" is not updated
      const updatedLinkedFieldData700 = initialLinkedFieldData700;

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
        // The exported record matches the authority and has no "010"
        cy.then(() => {
          parseMrcFileContentAndVerify(
            exportedFileName,
            [
              {
                uuid: authorityId,
                assertions: [
                  (record) => expect(record.get('001')[0].value).to.eq(expected001),
                  (record) => expect(record.get('010')).to.have.length(0),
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
        InventoryInstances.deleteInstanceByTitleViaApi('C397339_');
        MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C397339_');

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

        // Two MARC Authority records with no valid prefix in 001 and no 010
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

        // MARC Bib record linked to both authorities (100 -> 100, 700 -> 100)
        cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, marcBibFields).then(
          (instanceId) => {
            bibId = instanceId;
          },
        );

        cy.then(() => {
          QuickMarcEditor.linkMarcRecordsViaApi({
            bibId,
            authorityIds: [authority1Id, authority2Id],
            bibFieldTags: [marcFieldTags.tag100, marcFieldTags.tag700],
            authorityFieldTags: [marcFieldTags.tag100, marcFieldTags.tag100],
            finalBibFieldContents: [
              `$a ${testData.authority1Heading}`,
              `$a ${testData.authority2Heading}`,
            ],
          });
        });

        cy.createTempUser([
          Permissions.moduleDataImportEnabled.gui,
          Permissions.inventoryAll.gui,
          Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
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
        'C397339 Adding "010" field to linked "MARC Authority" record while "MARC Bib" record being edited (saved link; no valid prefix in "001") (promin)',
        { tags: ['extendedPath', 'promin', 'C397339'] },
        () => {
          // Step 1: Open the linked MARC bib record for editing; linked fields show "$0" values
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
          QuickMarcEditor.verifyTagFieldAfterLinkingByTag(...initialLinkedFieldData100);
          QuickMarcEditor.verifyTagFieldAfterLinkingByTag(...initialLinkedFieldData700);

          // Steps 2-11: While the bib record stays open, the second browser tab is replaced by API
          // calls: export both authorities, add "010" fields to the exported records
          // (valid prefix to the first record, no valid prefix to the second one), save the file
          cy.getAdminToken(false);
          exportAuthorityAndAdd010({
            authorityId: authority1Id,
            csvFileName: fileNames.authority1Csv,
            exportedFileName: fileNames.authority1Exported,
            editedFileName: fileNames.authority1Edited,
            expected001: testData.authority1_001,
            added010a: testData.authority1_010a_AddedByB,
          });
          exportAuthorityAndAdd010({
            authorityId: authority2Id,
            csvFileName: fileNames.authority2Csv,
            exportedFileName: fileNames.authority2Exported,
            editedFileName: fileNames.authority2Edited,
            expected001: testData.authority2_001,
            added010a: testData.authority2_010a_AddedByB_NoPrefix,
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
              (marcData) => {
                const field100 = marcData.fields.find(
                  (field) => field.tag === marcFieldTags.tag100,
                );
                return field100.content.includes(testData.authority1_010a_AddedByB);
              },
              { limit: 20, timeout: 60000, delay: 3000 },
            );
          });

          // Step 14: Update 245 in the open editor and save; optimistic locking banner is shown
          cy.then(() => {
            QuickMarcEditor.updateExistingField(
              marcFieldTags.tag245,
              `$a ${testData.instanceTitleUpdatedByA}`,
            );
            QuickMarcEditor.checkContentByTag(
              marcFieldTags.tag245,
              `$a ${testData.instanceTitleUpdatedByA}`,
            );
            QuickMarcEditor.pressSaveAndCloseButton();
            QuickMarcEditor.verifyOptimisticLockingBanner();
            QuickMarcEditor.verifySaveAndCloseButtonEnabled();
            QuickMarcEditor.verifySaveAndKeepEditingButtonEnabled();

            // Step 15: Click "View latest version"; detail view of the bib record is opened
            QuickMarcEditor.clickViewLatestVersionLink();
            InventoryInstance.waitLoading();
            InventoryInstance.waitInstanceRecordViewOpened();
            InventoryInstance.checkInstanceTitle(testData.instanceTitle);

            // Step 16: Open the editor again; 100 "$0" updated to 010 $a, 700 "$0" not updated
            InventoryInstance.editMarcBibliographicRecord();
            QuickMarcEditor.waitLoading();
            QuickMarcEditor.verifyTagFieldAfterLinkingByTag(...updatedLinkedFieldData100);
            QuickMarcEditor.verifyTagFieldAfterLinkingByTag(...updatedLinkedFieldData700);
          });
        },
      );
    });
  });
});
