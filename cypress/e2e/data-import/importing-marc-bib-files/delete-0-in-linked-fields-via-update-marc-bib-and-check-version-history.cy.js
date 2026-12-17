import uuid from 'uuid';
import {
  EXISTING_RECORD_NAMES,
  JOB_STATUS_NAMES,
  RECORD_STATUSES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import ExportFile from '../../../support/fragments/data-export/exportFile';
import DataImport from '../../../support/fragments/data_import/dataImport';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventoryViewSource from '../../../support/fragments/inventory/inventoryViewSource';
import VersionHistorySection from '../../../support/fragments/inventory/versionHistorySection';
import MarcAuthorities from '../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthority from '../../../support/fragments/marcAuthority/marcAuthority';
import QuickMarcEditor from '../../../support/fragments/quickMarcEditor';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
  MatchProfiles as SettingsMatchProfiles,
} from '../../../support/fragments/settings/dataImport';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import NewMatchProfile from '../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix, {
  escapeRegex,
  getRandomLetters,
} from '../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Bibliographic', () => {
    describe('Version history', () => {
      const randomPostfix = getRandomPostfix();
      const authPrefix = getRandomLetters(10);
      const naturalIds = {
        coates: `${authPrefix}375107001`,
        leeStan: `${authPrefix}375107002`,
      };
      const tag100 = '100';
      const tag245 = '245';
      const tag700 = '700';
      const instanceTitle = `AT_C375107_MarcBibInstance_${randomPostfix}`;
      const headings = {
        coates: `AT_C375107_Coates_${randomPostfix}`,
        leeStan: `AT_C375107_LeeStan_${randomPostfix}`,
        otherContributor: `AT_C375107_Artist_${randomPostfix}`,
        // Step 6: the controlled subfield "$a" is edited
        coatesEdited: `AT_C375107_Coates_Edited_${randomPostfix}`,
        leeStanEdited: `AT_C375107_LeeStan_Edited_${randomPostfix}`,
      };
      const lifeDates = '1922-2018';
      // Step 8: the 1st extra "$9" is in the valid UUID format, the 2nd one is any string
      const extraUuid = uuid();
      const extraString = '(AuCNLDY)3360111';
      const bibFields = [
        { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
        { tag: tag245, content: `$a ${instanceTitle}`, indicators: ['1', '1'] },
        {
          tag: tag100,
          content: `$a ${headings.coates} $e author.`,
          indicators: ['1', '\\'],
        },
        {
          tag: tag700,
          content: `$a ${headings.leeStan} $d ${lifeDates} $e creator.`,
          indicators: ['1', '\\'],
        },
        // another (not linked) 700 - the record has several repeatable 7XX fields, as the one in
        // TestRail; it is not changed by the import
        {
          tag: tag700,
          content: `$a ${headings.otherContributor} $e artist.`,
          indicators: ['1', '\\'],
        },
      ];

      const mappingProfile = { name: `AT_C375107_MappingProfile_${randomPostfix}` };
      const actionProfile = {
        name: `AT_C375107_ActionProfile_${randomPostfix}`,
        action: 'UPDATE',
        folioRecordType: EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
      };
      const matchProfile = {
        profileName: `AT_C375107_MatchProfile_${randomPostfix}`,
        incomingRecordFields: { field: '999', in1: 'f', in2: 'f', subfield: 's' },
        existingRecordFields: { field: '999', in1: 'f', in2: 'f', subfield: 's' },
        recordType: EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
      };
      const jobProfile = { profileName: `AT_C375107_JobProfile_${randomPostfix}` };

      const csvFileName = `AT_C375107_export_${randomPostfix}.csv`;
      const exportedMarcFileName = `AT_C375107_exportedMarc_${randomPostfix}.mrc`;
      const modifiedMarcFileName = `AT_C375107_modifiedMarc_${randomPostfix}.mrc`;
      const importedFileName = `AT_C375107_importedFile_${randomPostfix}.mrc`;

      const authorityIds = {};
      const originalContent = {};
      // the content of a field at the end of a cell of the table: any spaces (also the not
      // breaking ones) match, the indicators before the content are not checked
      const fieldContentEnd = (content) =>
        new RegExp(`${escapeRegex(content).replace(/\s+/g, '\\s+')}$`);
      let instanceId;
      let user;

      before('Create test data via API', () => {
        cy.getAdminToken();
        MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C375107_');
        InventoryInstances.deleteInstanceByTitleViaApi('C375107_');
        // the version history is recorded only when the audit is enabled
        cy.enableVersionHistoryFeature(true);

        cy.then(() => {
          MarcAuthorities.createMarcAuthorityViaAPI(naturalIds.coates, '', [
            { tag: tag100, content: `$a ${headings.coates}`, indicators: ['1', '\\'] },
          ]).then((id) => {
            authorityIds.coates = id;
          });

          MarcAuthorities.createMarcAuthorityViaAPI(naturalIds.leeStan, '', [
            {
              tag: tag100,
              content: `$a ${headings.leeStan} $d ${lifeDates}`,
              indicators: ['1', '\\'],
            },
          ]).then((id) => {
            authorityIds.leeStan = id;
          });
        })
          .then(() => {
            cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, bibFields).then(
              (createdInstanceId) => {
                instanceId = createdInstanceId;
              },
            );
          })
          .then(() => {
            // Precondition: the Instance is linked with the MARC authority records
            QuickMarcEditor.linkMarcRecordsViaApi({
              bibId: instanceId,
              authorityIds: [authorityIds.coates, authorityIds.leeStan],
              bibFieldTags: [tag100, tag700],
              authorityFieldTags: [tag100, tag100],
              finalBibFieldContents: [
                `$a ${headings.coates} $e author.`,
                `$a ${headings.leeStan} $d ${lifeDates} $e creator.`,
              ],
            });
          })
          .then(() => {
            // the exact content of the linked fields ("$0" and "$9" included) - for the checks of
            // the version history
            cy.getMarcRecordDataViaAPI(instanceId).then((marcData) => {
              [tag100, tag700].forEach((tag) => {
                originalContent[tag] = marcData.fields.find((field) => field.tag === tag).content;
              });
            });
          })
          .then(() => {
            // Precondition: the job profile "Update MARC Bib records by matching 999 ff $s"
            NewFieldMappingProfile.createMappingProfileForUpdateMarcBibViaApi(mappingProfile).then(
              ({ body }) => {
                mappingProfile.id = body.id;

                NewActionProfile.createActionProfileViaApi(actionProfile, mappingProfile.id).then(
                  (actionProfileResponse) => {
                    actionProfile.id = actionProfileResponse.body.id;

                    NewMatchProfile.createMatchProfileWithIncomingAndExistingRecordsViaApi(
                      matchProfile,
                    ).then((matchProfileResponse) => {
                      matchProfile.id = matchProfileResponse.body.id;

                      NewJobProfile.createJobProfileWithLinkedMatchAndActionProfilesViaApi(
                        jobProfile.profileName,
                        matchProfile.id,
                        actionProfile.id,
                      );
                    });
                  },
                );
              },
            );
          })
          .then(() => {
            // Precondition: the user with the permissions of the test case
            cy.createTempUser([
              Permissions.dataImportUploadAll.gui,
              Permissions.moduleDataImportEnabled.gui,
              Permissions.inventoryAll.gui,
              Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
              Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
              Permissions.dataExportEnableApp.gui,
              Permissions.dataExportUploadExportDownloadFileViewLogs.gui,
            ]).then((userProperties) => {
              user = userProperties;
            });
          })
          .then(() => {
            // The next steps are done by the test user (the Source of the version is checked):
            // authorize via API as the user, so that the API calls are made on behalf of the user
            cy.getToken(user.username, user.password);
          })
          .then(() => {
            // Steps 1-4: export the Instance (MARC) and download the file
            FileManager.createFile(`cypress/fixtures/${csvFileName}`, instanceId);
          })
          .then(() => {
            ExportFile.exportFileViaApi(csvFileName).then((exportJob) => {
              ExportFile.downloadExportedMarcFile(exportedMarcFileName, exportJob);
            });
          })
          .then(() => {
            // Steps 5-9: edit the controlled subfield "$a", delete "$0" and add two more "$9" in
            // the linked fields (the original "$9" stays): the same as the editing in MarcEdit
            const originalNineSubfield = (authorityId) => `$9 ${authorityId}`;
            const extraNineSubfields = `$9 ${extraUuid} $9 ${extraString}`;

            DataImport.editMarcFieldsInAllRecords(exportedMarcFileName, modifiedMarcFileName, {
              editFields: [
                {
                  tag: tag100,
                  content: `$a ${headings.coatesEdited} $e author. ${originalNineSubfield(authorityIds.coates)} ${extraNineSubfields}`,
                },
                {
                  tag: tag700,
                  content: `$a ${headings.leeStanEdited} $d ${lifeDates} $e creator. ${originalNineSubfield(authorityIds.leeStan)} ${extraNineSubfields}`,
                },
              ],
            });
          })
          .then(() => {
            // Steps 10-11: import the edited file with the job profile (as the test user)
            DataImport.uploadFileViaApi(
              modifiedMarcFileName,
              importedFileName,
              jobProfile.profileName,
            );
          })
          .then(() => {
            cy.login(user.username, user.password, {
              path: TopMenu.dataImportPath,
              waiter: DataImport.waitLoading,
            });
          });
      });

      after('Delete test data', () => {
        cy.getAdminToken(false);
        Users.deleteViaApi(user.userId);
        InventoryInstance.deleteInstanceViaApi(instanceId);
        Object.values(authorityIds).forEach((id) => MarcAuthority.deleteViaAPI(id, true));
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
        SettingsMatchProfiles.deleteMatchProfileByNameViaApi(matchProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
        FileManager.deleteFile(`cypress/fixtures/${csvFileName}`);
        FileManager.deleteFile(`cypress/fixtures/${exportedMarcFileName}`);
        FileManager.deleteFile(`cypress/fixtures/${modifiedMarcFileName}`);
        FileManager.deleteFile(`cypress/downloads/${exportedMarcFileName}`);
      });

      it(
        'C375107 Delete "$0" in linked repeatable and not repeatable "MARC Bib" fields which are linked with "MARC authority" records and check "Version history" (promin)',
        { tags: ['extendedPath', 'promin', 'C375107'] },
        () => {
          // Step 12: the import is completed, the SRS MARC and the Instance are "Updated"
          Logs.waitFileIsImported(importedFileName);
          Logs.checkJobStatus(importedFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(importedFileName);
          FileDetails.checkStatusInColumn(
            RECORD_STATUSES.UPDATED,
            FileDetails.columnNameInResultList.srsMarc,
          );
          FileDetails.checkStatusInColumn(
            RECORD_STATUSES.UPDATED,
            FileDetails.columnNameInResultList.instance,
          );

          // Steps 13-14: the updated Instance - no "MARC Authority" icon next to the contributors
          FileDetails.openInstanceInInventory(RECORD_STATUSES.UPDATED);
          InventoryInstance.waitLoading();
          InventoryInstance.waitInstanceRecordViewOpened(instanceTitle);
          InstanceRecordView.verifyContributorNameWithoutMarcAppIcon(0, headings.coatesEdited);
          InstanceRecordView.verifyContributorNameWithoutMarcAppIcon(1, headings.leeStanEdited);

          // Step 15: View source > Version history - the first card: the time stamp, the Source
          // (the user who did the import), "Current version", "Changed" and the changed fields
          InventoryInstance.viewSource();
          InventoryViewSource.clickVersionHistoryButton();
          VersionHistorySection.verifyVersionHistoryCard(
            0,
            undefined,
            user.firstName,
            user.lastName,
            false,
            true,
          );
          VersionHistorySection.verifyChangedLinkIsBold(0);
          VersionHistorySection.checkChangeByTag('LDR', VersionHistorySection.fieldActions.EDITED);
          VersionHistorySection.checkChangeByTag(tag100, VersionHistorySection.fieldActions.EDITED);
          VersionHistorySection.checkChangeByTag(tag700, VersionHistorySection.fieldActions.ADDED);
          VersionHistorySection.checkChangeByTag(
            tag700,
            VersionHistorySection.fieldActions.REMOVED,
          );

          // Step 16: the "Changed" modal - the time stamp and the Source in the header, the table
          // sorted by "Action" with the changes of the fields
          VersionHistorySection.openChangesForCard(0);
          VersionHistorySection.verifyChangesModal(undefined, user.firstName, user.lastName);
          VersionHistorySection.checkChangesCountInModal(4);
          [
            VersionHistorySection.fieldActions.ADDED,
            VersionHistorySection.fieldActions.EDITED,
            VersionHistorySection.fieldActions.EDITED,
            VersionHistorySection.fieldActions.REMOVED,
          ].forEach((action, index) => {
            VersionHistorySection.checkActionInModalByRowIndex(index, action);
          });
          VersionHistorySection.checkChangeInModal(
            VersionHistorySection.fieldActions.ADDED,
            tag700,
            /-/,
            fieldContentEnd(`$a ${headings.leeStanEdited} $d ${lifeDates} $e creator.`),
          );
          VersionHistorySection.checkChangeInModal(
            VersionHistorySection.fieldActions.EDITED,
            'LDR',
            /./,
            /./,
          );
          VersionHistorySection.checkChangeInModal(
            VersionHistorySection.fieldActions.EDITED,
            tag100,
            fieldContentEnd(originalContent[tag100]),
            fieldContentEnd(`$a ${headings.coatesEdited} $e author.`),
          );
          VersionHistorySection.checkChangeInModal(
            VersionHistorySection.fieldActions.REMOVED,
            tag700,
            fieldContentEnd(originalContent[tag700]),
            /-/,
          );
          VersionHistorySection.closeChangesModal(true);

          // Step 17: Edit MARC bibliographic record
          VersionHistorySection.clickCloseButton();
          InventoryViewSource.close();
          InventoryInstance.waitInstanceRecordViewOpened(instanceTitle);
          InventoryInstance.editMarcBibliographicRecord();
          QuickMarcEditor.waitLoading();

          // Step 18: both fields are unlinked - editable, without "$9"
          QuickMarcEditor.verifyTagFieldAfterUnlinkingByTag(
            tag100,
            '1',
            '\\',
            `$a ${headings.coatesEdited} $e author.`,
          );
          QuickMarcEditor.verifyTagFieldAfterUnlinkingByTagAndContentPart(
            tag700,
            headings.leeStanEdited,
            '1',
            '\\',
            `$a ${headings.leeStanEdited} $d ${lifeDates} $e creator.`,
          );
        },
      );
    });
  });
});
