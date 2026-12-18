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
      const randomDigits = `397352${randomNDigitNumber(18)}`;

      const marcFieldTags = {
        tag008: '008',
        tag110: '110',
        tag130: '130',
        tag245: '245',
        tag730: '730',
      };

      const testData = {
        authority_001: `n${randomDigits}1`,
        instanceTitle: `AT_C397352_MarcBibInstance_${randomPostfix}`,
        instanceTitleUpdatedByA: `AT_C397352_MarcBibInstance_${randomPostfix}_Updated`,
        authorityHeading: `AT_C397352_MarcAuthority_${randomPostfix}`,
      };

      const fileNames = {
        authorityCsv: `AT_C397352_authorityUUID_${randomPostfix}.csv`,
        authorityExported: `AT_C397352_authorityExported_${randomPostfix}.mrc`,
        authorityEdited: `AT_C397352_authorityEdited_${randomPostfix}.mrc`,
        uploaded: `AT_C397352_authorityImported_${randomPostfix}.mrc`,
      };

      const profileName = `AT_C397352 Update MARC authority records by matching 999 ff $s ${randomPostfix}`;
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

      const marcAuthFields = [
        {
          tag: marcFieldTags.tag130,
          content: `$a ${testData.authorityHeading}`,
          indicators: ['\\', '\\'],
        },
      ];

      const marcBibFields = [
        {
          tag: marcFieldTags.tag008,
          content: QuickMarcEditor.valid008ValuesInstance,
        },
        {
          tag: marcFieldTags.tag245,
          content: `$a ${testData.instanceTitle}`,
          indicators: ['1', '0'],
        },
        {
          tag: marcFieldTags.tag730,
          content: `$a ${testData.authorityHeading}`,
          indicators: ['\\', '\\'],
        },
      ];

      let user;
      let authorityId;
      let bibId;

      before('Create users, data', () => {
        cy.getAdminToken();
        InventoryInstances.deleteInstanceByTitleViaApi('C397352_');
        MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C397352_');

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

        // MARC Authority record with 130 as the controlling field
        MarcAuthorities.createMarcAuthorityViaAPI(testData.authority_001, '', marcAuthFields).then(
          (id) => {
            authorityId = id;
          },
        );

        // MARC Bib record linked to the authority (730 -> 130)
        cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, marcBibFields).then(
          (instanceId) => {
            bibId = instanceId;
          },
        );

        cy.then(() => {
          QuickMarcEditor.linkMarcRecordsViaApi({
            bibId,
            authorityIds: [authorityId],
            bibFieldTags: [marcFieldTags.tag730],
            authorityFieldTags: [marcFieldTags.tag130],
            finalBibFieldContents: [`$a ${testData.authorityHeading}`],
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
        MarcAuthority.deleteViaAPI(authorityId, true);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(profileName);
        SettingsMatchProfiles.deleteMatchProfileByNameViaApi(profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(profileName);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(profileName);
        [fileNames.authorityCsv, fileNames.authorityExported, fileNames.authorityEdited].forEach(
          (fileName) => FileManager.deleteFile(`cypress/fixtures/${fileName}`),
        );
        // downloadExportedMarcFile saves the exported file to cypress/downloads as well
        FileManager.deleteFileFromDownloadsByMask(fileNames.authorityExported);
      });

      it(
        'C397352 Updating tag in controlling field of "MARC Authority" record while "MARC Bib" record being edited (saved link) (promin)',
        { tags: ['extendedPath', 'promin', 'C397352'] },
        () => {
          // Step 1: Open the linked MARC bib record for editing; 730 is linked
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
          QuickMarcEditor.verifyRowLinkedByTag(marcFieldTags.tag730);

          // Steps 2-8: While the bib record stays open, the second browser tab is replaced by API
          // calls: export the authority, change the tag of its controlling field (130 -> 110)
          cy.getAdminToken(false);
          FileManager.createFile(`cypress/fixtures/${fileNames.authorityCsv}`, authorityId);
          ExportFile.exportFileViaApi(
            fileNames.authorityCsv,
            'authority',
            DEFAULT_DATA_EXPORT_JOB_PROFILE_NAMES.AUTHORITY,
          ).then((exportJob) => {
            ExportFile.downloadExportedMarcFile(fileNames.authorityExported, exportJob);
          });
          cy.then(() => {
            // The exported record matches the authority
            parseMrcFileContentAndVerify(
              fileNames.authorityExported,
              [
                {
                  uuid: authorityId,
                  assertions: [
                    (record) => expect(record.get(marcFieldTags.tag130)).to.have.length(1),
                  ],
                },
              ],
              1,
              false,
            );
            DataImport.editMarcFieldsInAllRecords(
              fileNames.authorityExported,
              fileNames.authorityEdited,
              {
                removeTags: [marcFieldTags.tag130],
                addFields: [
                  {
                    tag: marcFieldTags.tag110,
                    indicators: ['2', '\\'],
                    content: `$a ${testData.authorityHeading}`,
                  },
                ],
              },
            );
          });

          // Steps 9-10: Run the update job profile with the edited file via API
          cy.then(() => {
            cy.getToken(user.username, user.password);
            DataImport.uploadFileViaApi(fileNames.authorityEdited, fileNames.uploaded, profileName);
          });
          // The update of the authority is propagated to the bib record asynchronously;
          // saving in the editor before that would not meet the newer version
          cy.then(() => {
            cy.recurse(
              () => cy.getMarcRecordDataViaAPI(bibId),
              (marcData) => {
                const field730 = marcData.fields.find(
                  (field) => field.tag === marcFieldTags.tag730,
                );
                return !field730.linkDetails?.authorityId;
              },
              { limit: 20, timeout: 60000, delay: 3000 },
            );
          });

          // Step 11: Update 245 in the open editor and "Save & keep editing"; banner is shown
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

            // Step 12: Click "View latest version"; detail view of the bib record is opened
            QuickMarcEditor.clickViewLatestVersionLink();
            InventoryInstance.waitLoading();
            InventoryInstance.waitInstanceRecordViewOpened();
            InventoryInstance.checkInstanceTitle(testData.instanceTitle);

            // Step 13: Open the editor again; 730 is unlinked
            InventoryInstance.editMarcBibliographicRecord();
            QuickMarcEditor.waitLoading();
            QuickMarcEditor.verifyRowLinkedByTag(marcFieldTags.tag730, { isLinked: false });
          });
        },
      );
    });
  });
});
