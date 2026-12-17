import {
  APPLICATION_NAMES,
  EXISTING_RECORD_NAMES,
  INCOMING_RECORD_NAMES,
  ITEM_STATUS_NAMES,
  JOB_STATUS_NAMES,
  FOLIO_RECORD_TYPE,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import HoldingsRecordView from '../../../support/fragments/inventory/holdingsRecordView';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import ItemRecordView from '../../../support/fragments/inventory/item/itemRecordView';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
  MatchProfiles as SettingsMatchProfiles,
} from '../../../support/fragments/settings/dataImport';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewMatchProfile from '../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const instanceTitle = `AT_C17026_FolioInstance_${postfix}`;
    const marcFileName = `AT_C17026_MarcFile_${postfix}.mrc`;
    const jobProfileName = `AT_C17026_JobProfile_${postfix}`;
    // The details that show that the records were updated (administrative notes)
    const adminNotes = {
      instance: `AT_C17026 instance note ${postfix}`,
      holdings: `AT_C17026 holdings note ${postfix}`,
      item: `AT_C17026 item note ${postfix}`,
    };
    // 901 $a - Instance UUID, $b - Holdings UUID, $c - Item UUID
    const records = [
      {
        type: FOLIO_RECORD_TYPE.INSTANCE,
        incomingSubfield: 'a',
        existingRecordType: EXISTING_RECORD_NAMES.INSTANCE,
        existingMatchExpressionValue: 'instance.id',
        adminNote: adminNotes.instance,
      },
      {
        type: FOLIO_RECORD_TYPE.HOLDINGS,
        incomingSubfield: 'b',
        existingRecordType: EXISTING_RECORD_NAMES.HOLDINGS,
        existingMatchExpressionValue: 'holdingsrecord.id',
        adminNote: adminNotes.holdings,
      },
      {
        type: FOLIO_RECORD_TYPE.ITEM,
        incomingSubfield: 'c',
        existingRecordType: EXISTING_RECORD_NAMES.ITEM,
        existingMatchExpressionValue: 'item.id',
        adminNote: adminNotes.item,
      },
    ].map((record) => ({
      ...record,
      matchProfile: {
        profileName: `AT_C17026_Match${record.type}Uuid_${postfix}`,
        incomingRecordFields: { field: '901', in1: '', in2: '', subfield: record.incomingSubfield },
        recordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
        existingRecordType: record.existingRecordType,
        existingMatchExpressionValue: record.existingMatchExpressionValue,
      },
      mappingProfile: { name: `AT_C17026_Update${record.type}Mapping_${postfix}` },
      actionProfile: {
        name: `AT_C17026_Update${record.type}Action_${postfix}`,
        action: 'UPDATE',
        folioRecordType: record.existingRecordType,
      },
    }));
    const testData = {};
    let user;

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('AT_C17026_');

      // Precondition: Instance, Holdings and Item (their UUIDs are put into the file below)
      cy.getInstanceTypes({ limit: 1 }).then((instanceTypes) => {
        testData.instanceTypeId = instanceTypes[0].id;
      });
      cy.getHoldingTypes({ limit: 1 }).then((holdingsTypes) => {
        testData.holdingsTypeId = holdingsTypes[0].id;
      });
      cy.getLocations({ limit: 1 }).then((location) => {
        testData.locationId = location.id;
      });
      cy.getLoanTypes({ limit: 1 }).then((loanTypes) => {
        testData.loanTypeId = loanTypes[0].id;
      });
      cy.getDefaultMaterialType().then((materialType) => {
        testData.materialTypeId = materialType.id;
      });
      cy.then(() => {
        InventoryInstances.createFolioInstanceViaApi({
          instance: { instanceTypeId: testData.instanceTypeId, title: instanceTitle },
          holdings: [
            {
              holdingsTypeId: testData.holdingsTypeId,
              permanentLocationId: testData.locationId,
            },
          ],
          items: [
            {
              barcode: `AT_C17026_${postfix}`,
              status: { name: ITEM_STATUS_NAMES.AVAILABLE },
              permanentLoanType: { id: testData.loanTypeId },
              materialType: { id: testData.materialTypeId },
            },
          ],
        }).then((createdRecords) => {
          testData.instanceId = createdRecords.instanceId;
          testData.holdingsId = createdRecords.holdingIds[0].id;
          testData.itemId = createdRecords.holdingIds[0].itemIds[0];
        });
      }).then(() => {
        // Step 1: the file with the UUIDs of the records in the 901 field
        DataImport.createMarcFile({
          fileName: marcFileName,
          fields: [
            { tag: '245', content: `$a ${instanceTitle}`, indicators: ['1', '1'] },
            {
              tag: '901',
              content: `$a ${testData.instanceId} $b ${testData.holdingsId} $c ${testData.itemId}`,
            },
          ],
        });
      });

      // Steps 3-5: match profiles, field mapping profiles and action profiles - one of each for
      // the Instance, the Holdings and the Item
      records.forEach((record) => {
        cy.then(() => {
          NewMatchProfile.createMatchProfileWithIncomingAndExistingMatchExpressionViaApi(
            record.matchProfile,
          ).then(({ body }) => {
            record.matchProfile.id = body.id;
          });
          const createMappingProfile = {
            [FOLIO_RECORD_TYPE.INSTANCE]:
              NewFieldMappingProfile.createInstanceAdministrativeNoteMappingProfileViaApi,
            [FOLIO_RECORD_TYPE.HOLDINGS]:
              NewFieldMappingProfile.createHoldingsMappingProfileForUpdateViaApi,
            [FOLIO_RECORD_TYPE.ITEM]:
              NewFieldMappingProfile.createItemMappingProfileForUpdateViaApi,
          }[record.type];

          createMappingProfile({
            name: record.mappingProfile.name,
            administrativeNote: record.adminNote,
            adminNote: record.adminNote,
          }).then((mappingProfileResponse) => {
            NewActionProfile.createActionProfileViaApi(
              record.actionProfile,
              mappingProfileResponse.body.id,
            ).then((actionProfileResponse) => {
              record.actionProfile.id = actionProfileResponse.body.id;
            });
          });
        });
      });

      // Step 6: the job profile - 3 separate matches (not nested), each with its update action
      cy.then(() => {
        NewJobProfile.createJobProfileWithLinkedSeparateMatchAndActionProfilesViaApi(
          jobProfileName,
          records.map(({ matchProfile, actionProfile }) => ({
            matchProfileId: matchProfile.id,
            actionProfileId: actionProfile.id,
          })),
        );
      }).then(() => {
        // Step 7: import the file with the job profile
        DataImport.uploadFileViaApi(marcFileName, marcFileName, jobProfileName);
      });

      cy.createTempUser([
        Permissions.moduleDataImportEnabled.gui,
        Permissions.inventoryAll.gui,
      ]).then((userProperties) => {
        user = userProperties;

        cy.login(user.username, user.password, {
          path: TopMenu.dataImportPath,
          waiter: DataImport.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      Users.deleteViaApi(user.userId);
      SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfileName);
      records.forEach(({ matchProfile, actionProfile, mappingProfile }) => {
        SettingsMatchProfiles.deleteMatchProfileByNameViaApi(matchProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
      });
      InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
      FileManager.deleteFile(`cypress/fixtures/${marcFileName}`);
    });

    it(
      'C17026 Match on Inventory record UUIDs and update records (promin)',
      { tags: ['edgeCases', 'promin', 'C17026'] },
      () => {
        // Step 8 (the import was run in "before"): the file is imported successfully, the
        // Instance, the Holdings and the Item are updated
        Logs.waitFileIsImported(marcFileName);
        Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
        Logs.openFileDetails(marcFileName);
        [
          FileDetails.columnNameInResultList.instance,
          FileDetails.columnNameInResultList.holdings,
          FileDetails.columnNameInResultList.item,
        ].forEach((column) => FileDetails.checkStatusInColumn(FileDetails.status.updated, column));

        // Step 8: the records have the changes from the "update" field mapping profiles
        FileDetails.openInstanceInInventory(FileDetails.status.updated);
        InventoryInstance.waitInstanceRecordViewOpened(instanceTitle);
        InstanceRecordView.verifyAdministrativeNote(adminNotes.instance);

        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
        FileDetails.openHoldingsInInventory(FileDetails.status.updated);
        HoldingsRecordView.checkAdministrativeNote(adminNotes.holdings);

        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
        FileDetails.openItemInInventory(FileDetails.status.updated);
        ItemRecordView.checkItemAdministrativeNote(adminNotes.item);
      },
    );
  });
});
