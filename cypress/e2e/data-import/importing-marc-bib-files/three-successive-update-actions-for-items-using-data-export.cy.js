import {
  DEFAULT_ACTION_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
  INCOMING_RECORD_NAMES,
  ITEM_STATUS_NAMES,
  JOB_STATUS_NAMES,
  LOCATION_NAMES,
  RECORD_STATUSES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import ExportFile from '../../../support/fragments/data-export/exportFile';
import ExportNewJobProfile from '../../../support/fragments/data-export/exportJobProfile/exportNewJobProfile';
import ExportJobProfiles from '../../../support/fragments/data-export/exportJobProfile/exportJobProfiles';
import DeleteFieldMappingProfile from '../../../support/fragments/data-export/exportMappingProfile/deleteFieldMappingProfile';
import ExportNewFieldMappingProfile from '../../../support/fragments/data-export/exportMappingProfile/exportNewFieldMappingProfile';
import DataImport from '../../../support/fragments/data_import/dataImport';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import ItemRecordView from '../../../support/fragments/inventory/item/itemRecordView';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
  MatchProfiles as SettingsMatchProfiles,
} from '../../../support/fragments/settings/dataImport';
import ActionProfiles from '../../../support/fragments/settings/dataImport/actionProfiles/actionProfiles';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import NewMatchProfile from '../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const instanceTitle = `AT_C407701_MarcBibInstance_${postfix}`;
    const marcFileName = `AT_C407701_marcFile_${postfix}.mrc`;
    const importedForCreateFileName = `AT_C407701_forCreate_${postfix}.mrc`;
    const csvFileName = `AT_C407701_instanceIds_${postfix}.csv`;
    const exportedMarcFileName = `AT_C407701_exported_${postfix}.mrc`;
    const importedForUpdateFileName = `AT_C407701_forUpdate_${postfix}.mrc`;
    const administrativeNote = `AT_C407701 admin note ${postfix}`;
    const itemNote = `AT_C407701 item note ${postfix}`;
    const incomingItemHridField = { field: '945', in1: '', in2: '', subfield: 'a' };

    // Preconditions: the profiles for the data export (the item HRID goes to 945 $a)
    const exportMappingProfileName = `AT_C407701_exportMapping_${postfix}`;
    const exportJobProfileName = `AT_C407701_exportJob_${postfix}`;
    // Steps 1-5: the profiles which create the Holdings and the Item
    const mappingProfileHoldings = { name: `AT_C407701_createHoldings_${postfix}` };
    const mappingProfileItem = {
      name: `AT_C407701_createItem_${postfix}`,
      status: ITEM_STATUS_NAMES.AVAILABLE,
    };
    const actionProfileHoldings = {
      name: `AT_C407701_createHoldingsAction_${postfix}`,
      action: 'CREATE',
      folioRecordType: EXISTING_RECORD_NAMES.HOLDINGS,
    };
    const actionProfileItem = {
      name: `AT_C407701_createItemAction_${postfix}`,
      action: 'CREATE',
      folioRecordType: EXISTING_RECORD_NAMES.ITEM,
    };
    const createJobProfileName = `AT_C407701_createJob_${postfix}`;
    // Steps 12-19: the profiles which update the Item 3 times
    const mappingProfilesForUpdate = {
      statisticalCode: { name: `AT_C407701_updateStatCode_${postfix}` },
      administrativeNote: { name: `AT_C407701_updateAdminNote_${postfix}` },
      itemNote: { name: `AT_C407701_updateItemNote_${postfix}` },
    };
    const actionProfilesForUpdate = {
      statisticalCode: {
        name: `AT_C407701_updateStatCodeAction_${postfix}`,
        action: 'UPDATE',
        folioRecordType: EXISTING_RECORD_NAMES.ITEM,
      },
      administrativeNote: {
        name: `AT_C407701_updateAdminNoteAction_${postfix}`,
        action: 'UPDATE',
        folioRecordType: EXISTING_RECORD_NAMES.ITEM,
      },
      itemNote: {
        name: `AT_C407701_updateItemNoteAction_${postfix}`,
        action: 'UPDATE',
        folioRecordType: EXISTING_RECORD_NAMES.ITEM,
      },
    };
    const matchProfile = {
      profileName: `AT_C407701_945aToItemHrid_${postfix}`,
      incomingRecordFields: incomingItemHridField,
      recordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
      existingRecordType: EXISTING_RECORD_NAMES.ITEM,
      existingMatchExpressionValue: 'item.hrid',
    };
    const updateJobProfileName = `AT_C407701_updateJob_${postfix}`;

    const testData = {};
    let user;

    before('Create test data, trigger imports and export via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C407701_');

      // The reference data of the environment
      cy.then(() => {
        cy.getLocations({ query: `name="${LOCATION_NAMES.MAIN_LIBRARY_UI}"` }).then((location) => {
          mappingProfileHoldings.permanentLocation = `${location.name} (${location.code})`;
        });
        cy.getDefaultMaterialType().then((materialType) => {
          mappingProfileItem.materialType = materialType.name;
        });
        cy.getLoanTypes({ limit: 1 }).then((loanTypes) => {
          mappingProfileItem.permanentLoanType = loanTypes[0].name;
        });
        cy.getStatisticalCodes({ limit: 1 }).then((codes) => {
          testData.statisticalCode = codes[0];
          cy.getStatisticalCodeTypes({
            limit: 1,
            query: `id=="${codes[0].statisticalCodeTypeId}"`,
          }).then((types) => {
            testData.statisticalCodeType = types[0];
          });
        });
        InventoryInstances.getItemNoteTypes({ limit: 1 }).then((noteTypes) => {
          testData.itemNoteType = noteTypes[0];
        });
        ActionProfiles.getActionProfilesViaApi({
          query: `name="${DEFAULT_ACTION_PROFILE_NAMES.CREATE_INSTANCE}"`,
        }).then(({ actionProfiles }) => {
          testData.instanceActionProfileId = actionProfiles[0].id;
        });
      })
        .then(() => {
          // Preconditions: the field mapping profile and the job profile for the data export
          ExportNewFieldMappingProfile.createNewFieldMappingProfileForItemHridViaApi(
            exportMappingProfileName,
            incomingItemHridField.field,
            incomingItemHridField.subfield,
          ).then((response) => {
            testData.exportMappingProfileId = response.body.id;
            ExportNewJobProfile.createNewJobProfileViaApi(
              exportJobProfileName,
              response.body.id,
            ).then((jobProfileResponse) => {
              testData.exportJobProfileId = jobProfileResponse.body.id;
            });
          });
        })
        .then(() => {
          // Steps 1, 3: field mapping profile and action profile for creating the Holdings
          NewFieldMappingProfile.createHoldingsMappingProfileViaApi(mappingProfileHoldings).then(
            (mappingProfileResponse) => {
              NewActionProfile.createActionProfileViaApi(
                actionProfileHoldings,
                mappingProfileResponse.body.id,
              ).then((actionProfileResponse) => {
                actionProfileHoldings.id = actionProfileResponse.body.id;
              });
            },
          );
        })
        .then(() => {
          // Steps 2, 4: field mapping profile and action profile for creating the Item
          NewFieldMappingProfile.createItemMappingProfileViaApi(mappingProfileItem).then(
            (mappingProfileResponse) => {
              NewActionProfile.createActionProfileViaApi(
                actionProfileItem,
                mappingProfileResponse.body.id,
              ).then((actionProfileResponse) => {
                actionProfileItem.id = actionProfileResponse.body.id;
              });
            },
          );
        })
        .then(() => {
          // Step 5: job profile - create Instance, Holdings and Item
          NewJobProfile.createJobProfileWithLinkedThreeActionProfilesViaApi(
            { name: createJobProfileName },
            testData.instanceActionProfileId,
            actionProfileHoldings.id,
            actionProfileItem.id,
          );
        })
        .then(() => {
          // Steps 12, 15: the statistical code is added to the existing ones in the Item
          NewFieldMappingProfile.createItemMappingProfileForUpdateViaApi({
            name: mappingProfilesForUpdate.statisticalCode.name,
            statisticalCode: `${testData.statisticalCodeType.name}: ${testData.statisticalCode.code} - ${testData.statisticalCode.name}`,
          }).then((mappingProfileResponse) => {
            NewActionProfile.createActionProfileViaApi(
              actionProfilesForUpdate.statisticalCode,
              mappingProfileResponse.body.id,
            ).then((actionProfileResponse) => {
              actionProfilesForUpdate.statisticalCode.id = actionProfileResponse.body.id;
            });
          });
        })
        .then(() => {
          // Steps 13, 16: the administrative note is added to the existing ones in the Item
          NewFieldMappingProfile.createItemMappingProfileForUpdateViaApi({
            name: mappingProfilesForUpdate.administrativeNote.name,
            adminNote: administrativeNote,
          }).then((mappingProfileResponse) => {
            NewActionProfile.createActionProfileViaApi(
              actionProfilesForUpdate.administrativeNote,
              mappingProfileResponse.body.id,
            ).then((actionProfileResponse) => {
              actionProfilesForUpdate.administrativeNote.id = actionProfileResponse.body.id;
            });
          });
        })
        .then(() => {
          // Steps 14, 17: the item note (staff only for all affected records) is added to the
          // existing ones in the Item
          NewFieldMappingProfile.createItemMappingProfileForUpdateViaApi({
            name: mappingProfilesForUpdate.itemNote.name,
            itemNote: { noteType: testData.itemNoteType.name, note: itemNote, staffOnly: true },
          }).then((mappingProfileResponse) => {
            NewActionProfile.createActionProfileViaApi(
              actionProfilesForUpdate.itemNote,
              mappingProfileResponse.body.id,
            ).then((actionProfileResponse) => {
              actionProfilesForUpdate.itemNote.id = actionProfileResponse.body.id;
            });
          });
        })
        .then(() => {
          // Step 18: match profile - incoming 945 $a exactly matches the existing Item HRID
          NewMatchProfile.createMatchProfileWithIncomingAndExistingMatchExpressionViaApi(
            matchProfile,
          ).then(({ body }) => {
            matchProfile.id = body.id;
          });
        })
        .then(() => {
          // Step 19: job profile - the match, followed by the 3 update actions in sequence
          NewJobProfile.createJobProfileWithLinkedMatchAndActionProfileAndNonMatchActionProfileViaApi(
            updateJobProfileName,
            matchProfile.id,
            [
              actionProfilesForUpdate.statisticalCode.id,
              actionProfilesForUpdate.administrativeNote.id,
              actionProfilesForUpdate.itemNote.id,
            ],
            undefined,
          );
        })
        .then(() => {
          // Precondition: the user with the permissions of the test case
          cy.createTempUser([
            Permissions.settingsDataImportEnabled.gui,
            Permissions.dataImportUploadAll.gui,
            Permissions.moduleDataImportEnabled.gui,
            Permissions.inventoryAll.gui,
            Permissions.dataExportEnableApp.gui,
            Permissions.dataExportSettingsViewOnly.gui,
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
          // Step 6: the file with the Instance, Holdings and Item data is imported
          DataImport.createMarcFile({
            fileName: marcFileName,
            fields: [{ tag: '245', content: `$a ${instanceTitle}`, indicators: ['1', '1'] }],
          });
          DataImport.uploadFileViaApi(
            marcFileName,
            importedForCreateFileName,
            createJobProfileName,
          ).then((response) => {
            testData.instanceId = response[0].instance.id;
          });
        })
        .then(() => {
          // Steps 8-11: the Instance is exported with the data export job profile
          // (the item HRID is in 945 $a)
          FileManager.createFile(`cypress/fixtures/${csvFileName}`, testData.instanceId);
          ExportFile.exportFileViaApi(csvFileName, 'instance', exportJobProfileName).then(
            (exportJob) => {
              ExportFile.downloadExportedMarcFile(exportedMarcFileName, exportJob);
            },
          );
        })
        .then(() => {
          cy.readFile(`cypress/downloads/${exportedMarcFileName}`, 'binary').then((content) => {
            cy.writeFile(`cypress/fixtures/${exportedMarcFileName}`, content, 'binary');
          });
        })
        .then(() => {
          // Step 20: the exported file is imported with the job profile for updating
          DataImport.uploadFileViaApi(
            exportedMarcFileName,
            importedForUpdateFileName,
            updateJobProfileName,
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
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
      SettingsJobProfiles.deleteJobProfileByNameViaApi(updateJobProfileName);
      SettingsJobProfiles.deleteJobProfileByNameViaApi(createJobProfileName);
      SettingsMatchProfiles.deleteMatchProfileByNameViaApi(matchProfile.profileName);
      [actionProfileHoldings, actionProfileItem, ...Object.values(actionProfilesForUpdate)].forEach(
        (profile) => SettingsActionProfiles.deleteActionProfileByNameViaApi(profile.name),
      );
      [
        mappingProfileHoldings,
        mappingProfileItem,
        ...Object.values(mappingProfilesForUpdate),
      ].forEach((profile) => {
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(profile.name);
      });
      ExportJobProfiles.deleteJobProfileViaApi(testData.exportJobProfileId);
      DeleteFieldMappingProfile.deleteFieldMappingProfileViaApi(testData.exportMappingProfileId);
      FileManager.deleteFile(`cypress/fixtures/${marcFileName}`);
      FileManager.deleteFile(`cypress/fixtures/${csvFileName}`);
      FileManager.deleteFile(`cypress/fixtures/${exportedMarcFileName}`);
      FileManager.deleteFile(`cypress/downloads/${exportedMarcFileName}`);
    });

    it(
      'C407701 Verify that 3 successive update actions for Items proceed without errors using data export (promin)',
      { tags: ['edgeCases', 'promin', 'C407701'] },
      () => {
        // Step 7: the first import - the Instance, Holdings, SRS MARC and Item are "Created"
        Logs.waitFileIsImported(importedForCreateFileName);
        Logs.checkJobStatus(importedForCreateFileName, JOB_STATUS_NAMES.COMPLETED);
        Logs.openFileDetails(importedForCreateFileName);
        [
          FileDetails.columnNameInResultList.srsMarc,
          FileDetails.columnNameInResultList.instance,
          FileDetails.columnNameInResultList.holdings,
          FileDetails.columnNameInResultList.item,
        ].forEach((columnName) => {
          FileDetails.checkStatusInColumn(RECORD_STATUSES.CREATED, columnName);
        });
        FileDetails.close();

        // Step 21: the second import is completed without errors, the Item is "Updated"
        Logs.waitFileIsImported(importedForUpdateFileName);
        Logs.checkJobStatus(importedForUpdateFileName, JOB_STATUS_NAMES.COMPLETED);
        Logs.openFileDetails(importedForUpdateFileName);
        FileDetails.checkStatusInColumn(
          RECORD_STATUSES.UPDATED,
          FileDetails.columnNameInResultList.item,
        );

        // Step 22: the "Updated" hotlink of the Item opens the Item in Inventory
        FileDetails.openItemInInventory(RECORD_STATUSES.UPDATED);
        ItemRecordView.waitLoading();

        // Step 23: the statistical code is the same as in the field mapping profile
        ItemRecordView.verifyStatisticalCodeTypeAndName(
          testData.statisticalCodeType.name,
          testData.statisticalCode.name,
        );

        // Step 24: the administrative note is the same as in the field mapping profile
        ItemRecordView.checkItemAdministrativeNote(administrativeNote);

        // Step 25: the note type and the note are the same as in the field mapping profile
        ItemRecordView.checkItemNote(itemNote, 'Yes', testData.itemNoteType.name);
      },
    );
  });
});
