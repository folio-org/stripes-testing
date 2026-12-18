import {
  EXISTING_RECORD_NAMES,
  INCOMING_RECORD_NAMES,
  JOB_STATUS_NAMES,
  RECORD_STATUSES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import ExportFile from '../../../support/fragments/data-export/exportFile';
import DataImport from '../../../support/fragments/data_import/dataImport';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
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
import getRandomPostfix, { getRandomLetters } from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const randomPostfix = getRandomPostfix();
    const authPrefix = getRandomLetters(10);
    const tag100 = '100';
    const tag110 = '110';
    const tag245 = '245';
    const tag700 = '700';
    const tag710 = '710';
    const instanceTitle = `AT_C813012_MarcBibInstance_${randomPostfix}`;
    const updatedInstanceTitle = `AT_C813012_MarcBibInstance_Updated_${randomPostfix}`;
    const lifeDates = '1922-2018';
    // The authority records and the fields of the bib record linked with them (the same order
    // as the fields in the bib record); martin - the linkable field which is not linked
    const contributors = [
      { key: 'leeStan', tag: tag700, authorityTag: tag100, ending: `$d ${lifeDates} $e creator.` },
      { key: 'stelfreeze', tag: tag700, authorityTag: tag100, ending: '$e artist.' },
      { key: 'kirby', tag: tag700, authorityTag: tag100, ending: '$e creator.' },
      { key: 'sprouse', tag: tag700, authorityTag: tag100, ending: '$e artist.' },
      { key: 'martin', tag: tag700, ending: '$c (Comic book artist), $e colorist.' },
      { key: 'sabino', tag: tag700, authorityTag: tag100, ending: '$e letterer.' },
      { key: 'robinson', tag: tag710, authorityTag: tag110, ending: '$e author.' },
    ].map((contributor, index) => ({
      ...contributor,
      heading: `AT_C813012_${contributor.key}_${randomPostfix}`,
      naturalId: `${authPrefix}81301${index}`,
    }));
    const byKey = (key) => contributors.find((contributor) => contributor.key === key);
    // the fields with the object content (e.g. 008) are skipped
    const hasHeading = (heading) => (field) =>
      typeof field.content === 'string' && field.content.includes(heading);
    const linkedContributors = contributors.filter(({ authorityTag }) => authorityTag);
    const bibFields = [
      { tag: '008', content: QuickMarcEditor.valid008ValuesInstance },
      { tag: tag245, content: `$a ${instanceTitle}`, indicators: ['1', '1'] },
      ...contributors.map(({ tag, heading, ending }) => ({
        tag,
        content: `$a ${heading} ${ending}`,
        indicators: ['1', '\\'],
      })),
    ];

    const mappingProfile = { name: `AT_C813012_MappingProfile_${randomPostfix}` };
    const actionProfile = {
      name: `AT_C813012_ActionProfile_${randomPostfix}`,
      action: 'UPDATE',
      // the FOLIO record type of the profiles is "Instance", not "MARC Bibliographic"
      folioRecordType: EXISTING_RECORD_NAMES.INSTANCE,
    };
    const matchProfile = {
      profileName: `AT_C813012_MatchProfile_${randomPostfix}`,
      incomingRecordFields: { field: '001', in1: '', in2: '', subfield: '' },
      recordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
      existingRecordType: EXISTING_RECORD_NAMES.INSTANCE,
      existingMatchExpressionValue: 'instance.hrid',
    };
    const jobProfile = { profileName: `AT_C813012_JobProfile_${randomPostfix}` };

    const csvFileName = `AT_C813012_export_${randomPostfix}.csv`;
    const exportedMarcFileName = `AT_C813012_exportedMarc_${randomPostfix}.mrc`;
    const modifiedMarcFileName = `AT_C813012_modifiedMarc_${randomPostfix}.mrc`;
    const importedFileName = `AT_C813012_importedFile_${randomPostfix}.mrc`;

    const authorityIds = [];
    // the content of the linked fields as they are stored ("$0" and "$9" included)
    const linkedContent = {};
    // the content of the fields after the import
    const expectedContent = {};
    let instanceId;
    let user;

    before('Create test data via API', () => {
      cy.getAdminToken();
      MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C813012_');
      InventoryInstances.deleteInstanceByTitleViaApi('C813012_');

      // Precondition: the MARC authority records
      linkedContributors.forEach(({ naturalId, authorityTag, heading, key }) => {
        MarcAuthorities.createMarcAuthorityViaAPI(naturalId, '', [
          {
            tag: authorityTag,
            content: `$a ${heading}${key === 'leeStan' ? ` $d ${lifeDates}` : ''}`,
            indicators: ['1', '\\'],
          },
        ]).then((id) => {
          authorityIds.push(id);
        });
      });

      // Precondition: the MARC bib record linked with the authority records
      cy.then(() => {
        cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, bibFields).then(
          (createdInstanceId) => {
            instanceId = createdInstanceId;
          },
        );
      })
        .then(() => {
          cy.getMarcRecordDataViaAPI(instanceId).then((marcData) => {
            // the 1-based positions of the linked fields in the record
            const bibFieldIndexes = linkedContributors.map(
              ({ heading }) => marcData.fields.findIndex(hasHeading(heading)) + 1,
            );

            QuickMarcEditor.linkMarcRecordsViaApi({
              bibId: instanceId,
              authorityIds,
              bibFieldTags: linkedContributors.map(({ tag }) => tag),
              authorityFieldTags: linkedContributors.map(({ authorityTag }) => authorityTag),
              finalBibFieldContents: linkedContributors.map(
                ({ heading, ending }) => `$a ${heading} ${ending}`,
              ),
              bibFieldIndexes,
            });
          });
        })
        .then(() => {
          cy.getMarcRecordDataViaAPI(instanceId).then((marcData) => {
            contributors.forEach(({ key, heading }) => {
              linkedContent[key] = marcData.fields.find(hasHeading(heading)).content;
            });
          });
        })
        .then(() => {
          // Precondition: the job profile "Update MARC Bib by 001 match" with the FOLIO record
          // type = Instance in the mapping, action and match profiles
          NewFieldMappingProfile.createInstanceMappingProfileViaApi(mappingProfile).then(
            ({ body }) => {
              mappingProfile.id = body.id;

              NewActionProfile.createActionProfileViaApi(actionProfile, mappingProfile.id).then(
                (actionProfileResponse) => {
                  actionProfile.id = actionProfileResponse.body.id;

                  NewMatchProfile.createMatchProfileWithIncomingAndExistingMatchExpressionViaApi(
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
            Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
            Permissions.uiQuickMarcQuickMarcAuthorityLinkUnlink.gui,
            // not in the test case, but the "View authority record" icon of a linked field (the
            // sign of the link in the editor) is shown only with this permission
            Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
            Permissions.dataExportEnableApp.gui,
            Permissions.dataExportUploadExportDownloadFileViewLogs.gui,
          ]).then((userProperties) => {
            user = userProperties;
          });
        })
        .then(() => {
          // The next steps are done by the test user: authorize via API as the user
          cy.getToken(user.username, user.password);
        })
        .then(() => {
          // Steps 1-3: export the Instance (MARC) and download the file
          FileManager.createFile(`cypress/fixtures/${csvFileName}`, instanceId);
        })
        .then(() => {
          ExportFile.exportFileViaApi(csvFileName).then((exportJob) => {
            ExportFile.downloadExportedMarcFile(exportedMarcFileName, exportJob);
          });
        })
        .then(() => {
          // Steps 4-11: edit the fields of the exported file (the same as the editing in MarcEdit)
          const without = (content, subfield) =>
            content.replace(new RegExp(`\\s*\\$${subfield} \\S+`), '');
          const stelfreeze = byKey('stelfreeze');
          const kirby = byKey('kirby');
          const sprouse = byKey('sprouse');
          const martin = byKey('martin');
          const sabino = byKey('sabino');

          // Step 4: delete "$0" in the linked field
          expectedContent.stelfreeze = `$a ${stelfreeze.heading} ${stelfreeze.ending}`;
          // Step 5: edit "$0" in the linked field (add characters)
          expectedContent.kirby = linkedContent.kirby
            .replace(/\s*\$9 \S+/, '')
            .replace(/(\$0 \S+)/, '$1test');
          // Step 8: update the linkable but not linked field
          expectedContent.martin = `$a ${martin.heading} updated ${martin.ending}`;
          // Step 10: delete "$9" in the linked field
          expectedContent.sabino = without(linkedContent.sabino, '9');

          DataImport.editMarcFieldsInAllRecords(exportedMarcFileName, modifiedMarcFileName, {
            editFields: [
              {
                tag: tag700,
                occurrence: contributors.indexOf(stelfreeze),
                content: without(linkedContent.stelfreeze, '0'),
              },
              {
                tag: tag700,
                occurrence: contributors.indexOf(kirby),
                content: linkedContent.kirby.replace(/(\$0 \S+)/, '$1test'),
              },
              {
                tag: tag700,
                occurrence: contributors.indexOf(sprouse),
                content: linkedContent.sprouse
                  .replace(sprouse.ending, '$e artist updated.')
                  .replace(`$a ${sprouse.heading}`, `$a ${sprouse.heading} testing`),
              },
              {
                tag: tag700,
                occurrence: contributors.indexOf(martin),
                content: expectedContent.martin,
              },
              {
                tag: tag700,
                occurrence: contributors.indexOf(sabino),
                content: expectedContent.sabino,
              },
            ],
            // Step 9: delete the linked field
            removeFields: [{ tag: tag710, occurrence: 0 }],
          });
        })
        .then(() => {
          // Steps 12-13: import the edited file with the job profile (as the test user)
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
      authorityIds.forEach((id) => MarcAuthority.deleteViaAPI(id, true));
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
      'C813012 Update "MARC bib" record with linked fields when action/field mapping/match profile has FOLIO record type = Instance (promin)',
      { tags: ['criticalPath', 'promin', 'C813012'] },
      () => {
        // Step 13: the import is completed, the SRS MARC and the Instance are "Updated"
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

        // Steps 14-15: the updated Instance in the quickMARC editor
        FileDetails.openInstanceInInventory(RECORD_STATUSES.UPDATED);
        InventoryInstance.waitLoading();
        InventoryInstance.waitInstanceRecordViewOpened(instanceTitle);
        InventoryInstance.editMarcBibliographicRecord();
        QuickMarcEditor.waitLoading();

        const verifyFieldsAfterImport = () => {
          // the linked fields, which are changed (the "$0" is deleted or edited), are unlinked
          ['stelfreeze', 'kirby'].forEach((key) => {
            QuickMarcEditor.verifyTagFieldAfterUnlinkingByTagAndContentPart(
              tag700,
              byKey(key).heading,
              '1',
              '\\',
              expectedContent[key],
            );
          });
          // the linked field with the changed not controlled subfield is still linked (the
          // controlled subfield is taken from the authority record)
          QuickMarcEditor.verifyRowLinkedByTag(tag700, {
            isLinked: true,
            contentPart: byKey('sprouse').heading,
          });
          // the not linked field is updated
          QuickMarcEditor.verifyTagFieldAfterUnlinkingByTagAndContentPart(
            tag700,
            byKey('martin').heading,
            '1',
            '\\',
            expectedContent.martin,
          );
          // the deleted linked field does not exist
          QuickMarcEditor.checkTagAbsent(tag710);
          // the linked fields, which are not changed (and the one with the deleted "$9"), are
          // still linked
          ['leeStan', 'sabino'].forEach((key) => {
            QuickMarcEditor.verifyRowLinkedByTag(tag700, {
              isLinked: true,
              contentPart: byKey(key).heading,
            });
          });
        };

        verifyFieldsAfterImport();

        // Steps 16-17: edit the "245" field and save - the linked fields stay the same
        QuickMarcEditor.updateExistingField(tag245, `$a ${updatedInstanceTitle}`);
        QuickMarcEditor.clickSaveAndKeepEditing();
        QuickMarcEditor.checkContentByTag(tag245, `$a ${updatedInstanceTitle}`);
        verifyFieldsAfterImport();
      },
    );
  });
});
