import {
  EXISTING_RECORD_NAMES,
  HOLDINGS_TYPE_NAMES,
  INCOMING_RECORD_NAMES,
  INSTANCE_STATUS_TERM_NAMES,
  ITEM_STATUS_NAMES,
  JOB_STATUS_NAMES,
  RECORD_STATUSES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import ExportFile from '../../../support/fragments/data-export/exportFile';
import ExportJobProfiles from '../../../support/fragments/data-export/exportJobProfile/exportJobProfiles';
import ExportNewJobProfile from '../../../support/fragments/data-export/exportJobProfile/exportNewJobProfile';
import DeleteFieldMappingProfile from '../../../support/fragments/data-export/exportMappingProfile/deleteFieldMappingProfile';
import DataImport from '../../../support/fragments/data_import/dataImport';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InventoryHoldings from '../../../support/fragments/inventory/holdings/inventoryHoldings';
import HoldingsRecordView from '../../../support/fragments/inventory/holdingsRecordView';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InventoryItems from '../../../support/fragments/inventory/item/inventoryItems';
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
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const instanceTitle = `AT_C407708_MarcBibInstance_${postfix}`;
    const csvFileName = `AT_C407708_instanceIds_${postfix}.csv`;
    const exportedMarcFileName = `AT_C407708_exported_${postfix}.mrc`;
    const importedForUpdateFileName = `AT_C407708_forUpdate_${postfix}.mrc`;
    const adminNotes = {
      instance: `AT_C407708 instance admin note ${postfix}`,
      holdings: `AT_C407708 holdings admin note ${postfix}`,
    };
    const statusTermValue = INSTANCE_STATUS_TERM_NAMES.UNCATALOGED;
    const incomingHoldingsHridField = { field: '945', in1: '', in2: '', subfield: '3' };

    // Preconditions: the profiles for the data export (the holdings HRID goes to 945 $3)
    const exportMappingProfileName = `AT_C407708_exportMapping_${postfix}`;
    const exportJobProfileName = `AT_C407708_exportJob_${postfix}`;
    // Steps 4-15: field mapping profiles and the action profiles linked to them
    const updateProfiles = [
      { key: 'instanceStatCode', folioRecordType: EXISTING_RECORD_NAMES.INSTANCE },
      { key: 'instanceAdminNote', folioRecordType: EXISTING_RECORD_NAMES.INSTANCE },
      { key: 'instanceStatusTerm', folioRecordType: EXISTING_RECORD_NAMES.INSTANCE },
      { key: 'holdingsType', folioRecordType: EXISTING_RECORD_NAMES.HOLDINGS },
      { key: 'holdingsStatCode', folioRecordType: EXISTING_RECORD_NAMES.HOLDINGS },
      { key: 'holdingsAdminNote', folioRecordType: EXISTING_RECORD_NAMES.HOLDINGS },
    ].map(({ key, folioRecordType }) => ({
      key,
      mappingProfile: { name: `AT_C407708_update_${key}_${postfix}` },
      actionProfile: {
        name: `AT_C407708_update_${key}_action_${postfix}`,
        action: 'UPDATE',
        folioRecordType,
      },
    }));
    const getUpdateProfile = (key) => updateProfiles.find((profile) => profile.key === key);
    // Steps 16-17: match profiles
    const instanceMatchProfile = {
      profileName: `AT_C407708_001ToInstanceHrid_${postfix}`,
      incomingRecordFields: { field: '001', in1: '', in2: '', subfield: '' },
      recordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
      existingRecordType: EXISTING_RECORD_NAMES.INSTANCE,
      existingMatchExpressionValue: 'instance.hrid',
    };
    const holdingsMatchProfile = {
      profileName: `AT_C407708_945$3ToHoldingsHrid_${postfix}`,
      incomingRecordFields: incomingHoldingsHridField,
      recordType: INCOMING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
      existingRecordType: EXISTING_RECORD_NAMES.HOLDINGS,
      existingMatchExpressionValue: 'holdingsrecord.hrid',
    };
    // Step 18: job profile
    const updateJobProfileName = `AT_C407708_updateJob_${postfix}`;

    const testData = {};
    let user;

    before('Create test data, trigger export and import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C407708_');

      // The reference data of the environment
      cy.then(() => {
        cy.getLocations({ limit: 1 }).then((location) => {
          testData.locationId = location.id;
        });
        InventoryHoldings.getHoldingsFolioSource().then((folioSource) => {
          testData.holdingsSourceId = folioSource.id;
        });
        cy.getHoldingTypes({ query: `name="${HOLDINGS_TYPE_NAMES.PHYSICAL}"` }).then(
          (holdingsTypes) => {
            testData.physicalHoldingsTypeId = holdingsTypes[0].id;
          },
        );
        cy.getLoanTypes({ limit: 1 }).then((loanTypes) => {
          testData.loanTypeId = loanTypes[0].id;
        });
        cy.getDefaultMaterialType().then((materialType) => {
          testData.materialTypeId = materialType.id;
        });
        // Two different statistical codes - one for the Instance, one for the Holdings
        cy.getStatisticalCodes({ limit: 2 }).then((codes) => {
          testData.statisticalCodes = codes.map((code) => ({ code }));
          testData.statisticalCodes.forEach((statisticalCode) => {
            cy.getStatisticalCodeTypes({
              limit: 1,
              query: `id=="${statisticalCode.code.statisticalCodeTypeId}"`,
            }).then((types) => {
              statisticalCode.typeName = types[0].name;
              statisticalCode.combo = `${types[0].name}: ${statisticalCode.code.code} - ${statisticalCode.code.name}`;
            });
          });
        });
      })
        .then(() => {
          // Precondition: MARC Instance with Holdings and Item
          cy.createMarcBibliographicViaAPI(QuickMarcEditor.defaultValidLdr, [
            { tag: '008', content: QuickMarcEditor.defaultValid008Values },
            { tag: '245', content: `$a ${instanceTitle}`, indicators: ['1', '1'] },
          ]).then((instanceId) => {
            testData.instanceId = instanceId;
          });
        })
        .then(() => {
          InventoryHoldings.createHoldingRecordViaApi({
            instanceId: testData.instanceId,
            sourceId: testData.holdingsSourceId,
            permanentLocationId: testData.locationId,
            holdingsTypeId: testData.physicalHoldingsTypeId,
          }).then((holdings) => {
            testData.holdingsId = holdings.id;
          });
        })
        .then(() => {
          InventoryItems.createItemViaApi({
            barcode: `AT_C407708_${postfix}`,
            holdingsRecordId: testData.holdingsId,
            status: { name: ITEM_STATUS_NAMES.AVAILABLE },
            permanentLoanType: { id: testData.loanTypeId },
            materialType: { id: testData.materialTypeId },
          });
        })
        .then(() => {
          // Preconditions: the field mapping profile and the job profile for the data export
          cy.createDataExportCustomMappingProfile({
            default: false,
            recordTypes: ['SRS', 'HOLDINGS'],
            outputFormat: 'MARC',
            name: exportMappingProfileName,
            fieldsSuppression: '',
            suppress999ff: false,
            transformations: [
              {
                fieldId: 'holdings.hrid',
                path: '$.holdings[*].hrid',
                recordType: 'HOLDINGS',
                transformation: `${incomingHoldingsHridField.field}  $${incomingHoldingsHridField.subfield}`,
                enabled: true,
              },
            ],
          }).then((mappingProfile) => {
            testData.exportMappingProfileId = mappingProfile.id;
            ExportNewJobProfile.createNewJobProfileViaApi(
              exportJobProfileName,
              mappingProfile.id,
            ).then((jobProfileResponse) => {
              testData.exportJobProfileId = jobProfileResponse.body.id;
            });
          });
        })
        .then(() => {
          const [instanceStatCode, holdingsStatCode] = testData.statisticalCodes;
          const createMappingProfile = {
            // Step 4: the statistical code is added to the existing ones in the Instance
            instanceStatCode: (name) =>
              NewFieldMappingProfile.createInstanceStatisticalCodeMappingProfileViaApi({
                name,
                statisticalCode: instanceStatCode.combo,
              }),
            // Step 5: the administrative note is added to the existing ones in the Instance
            instanceAdminNote: (name) =>
              NewFieldMappingProfile.createInstanceAdministrativeNoteMappingProfileViaApi({
                name,
                administrativeNote: adminNotes.instance,
              }),
            // Step 6: the Instance status term
            instanceStatusTerm: (name) =>
              NewFieldMappingProfile.createInstanceStatusTermMappingProfileViaApi({
                name,
                statusTerm: statusTermValue,
              }),
            // Step 7: the Holdings type "Electronic"
            holdingsType: (name) =>
              NewFieldMappingProfile.createHoldingsMappingProfileForUpdateViaApi({
                name,
                holdingsType: HOLDINGS_TYPE_NAMES.ELECTRONIC,
              }),
            // Step 8: the statistical code is added to the existing ones in the Holdings
            holdingsStatCode: (name) =>
              NewFieldMappingProfile.createHoldingsMappingProfileForUpdateViaApi({
                name,
                statisticalCode: holdingsStatCode.combo,
              }),
            // Step 9: the administrative note is added to the existing ones in the Holdings
            holdingsAdminNote: (name) =>
              NewFieldMappingProfile.createHoldingsMappingProfileForUpdateViaApi({
                name,
                adminNote: adminNotes.holdings,
              }),
          };

          // Steps 10-15: the "Update" action profiles linked to the field mapping profiles
          updateProfiles.forEach(({ key, mappingProfile, actionProfile }) => {
            createMappingProfile[key](mappingProfile.name).then((mappingProfileResponse) => {
              NewActionProfile.createActionProfileViaApi(
                actionProfile,
                mappingProfileResponse.body.id,
              ).then((actionProfileResponse) => {
                actionProfile.id = actionProfileResponse.body.id;
              });
            });
          });
        })
        .then(() => {
          // Step 16: match profile - incoming 001 exactly matches the existing Instance HRID
          NewMatchProfile.createMatchProfileWithIncomingAndExistingMatchExpressionViaApi(
            instanceMatchProfile,
          ).then(({ body }) => {
            instanceMatchProfile.id = body.id;
          });
          // Step 17: match profile - incoming 945 $3 exactly matches the existing Holdings HRID
          NewMatchProfile.createMatchProfileWithIncomingAndExistingMatchExpressionViaApi(
            holdingsMatchProfile,
          ).then(({ body }) => {
            holdingsMatchProfile.id = body.id;
          });
        })
        .then(() => {
          // Step 18: job profile - the Instance match with the 3 Instance updates, then the
          // Holdings match with the 3 Holdings updates
          NewJobProfile.createJobProfileWithLinkedSeparateMatchAndActionProfilesViaApi(
            updateJobProfileName,
            [
              {
                matchProfileId: instanceMatchProfile.id,
                actionProfileIds: [
                  'instanceStatCode',
                  'instanceAdminNote',
                  'instanceStatusTerm',
                ].map((key) => getUpdateProfile(key).actionProfile.id),
              },
              {
                matchProfileId: holdingsMatchProfile.id,
                actionProfileIds: ['holdingsType', 'holdingsStatCode', 'holdingsAdminNote'].map(
                  (key) => getUpdateProfile(key).actionProfile.id,
                ),
              },
            ],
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
          // Steps 1-3: the Instance is exported with the data export job profile
          // (the holdings HRID is in 945 $3)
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
          // Step 19: the exported file is imported with the job profile for updating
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
      SettingsMatchProfiles.deleteMatchProfileByNameViaApi(instanceMatchProfile.profileName);
      SettingsMatchProfiles.deleteMatchProfileByNameViaApi(holdingsMatchProfile.profileName);
      updateProfiles.forEach(({ mappingProfile, actionProfile }) => {
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
      });
      ExportJobProfiles.deleteJobProfileViaApi(testData.exportJobProfileId);
      DeleteFieldMappingProfile.deleteFieldMappingProfileViaApi(testData.exportMappingProfileId);
      FileManager.deleteFile(`cypress/fixtures/${csvFileName}`);
      FileManager.deleteFile(`cypress/fixtures/${exportedMarcFileName}`);
      FileManager.deleteFile(`cypress/downloads/${exportedMarcFileName}`);
    });

    it(
      'C407708 Verify that 3 successive update actions for Instance/Holdings proceed without errors using data export (promin)',
      { tags: ['edgeCases', 'promin', 'C407708'] },
      () => {
        const [instanceStatCode, holdingsStatCode] = testData.statisticalCodes;

        // Step 20: the job is completed without errors, the Instance and the Holdings are "Updated"
        Logs.waitFileIsImported(importedForUpdateFileName);
        Logs.checkJobStatus(importedForUpdateFileName, JOB_STATUS_NAMES.COMPLETED);
        Logs.openFileDetails(importedForUpdateFileName);
        [
          FileDetails.columnNameInResultList.instance,
          FileDetails.columnNameInResultList.holdings,
        ].forEach((columnName) => {
          FileDetails.checkStatusInColumn(RECORD_STATUSES.UPDATED, columnName);
        });

        // Step 21: the "Updated" hotlink of the Instance opens the Instance in Inventory
        FileDetails.openInstanceInInventory(RECORD_STATUSES.UPDATED);
        InventoryInstance.waitLoading();
        InventoryInstance.waitInstanceRecordViewOpened(instanceTitle);

        // Step 22: the statistical code is the same as in the field mapping profile
        InstanceRecordView.verifyStatisticalCode(instanceStatCode.code.name);

        // Step 23: the administrative note is the same as in the field mapping profile
        InstanceRecordView.verifyAdministrativeNote(adminNotes.instance);

        // Step 24: the Instance status term is the same as in the field mapping profile
        InstanceRecordView.verifyInstanceStatusTerm(statusTermValue);

        // Step 25: "View holdings" - the Holdings type is the same as in the field mapping profile
        InventoryInstance.openHoldingView();
        HoldingsRecordView.checkHoldingsType(HOLDINGS_TYPE_NAMES.ELECTRONIC);

        // Step 26: the statistical code is the same as in the field mapping profile
        HoldingsRecordView.checkStatisticalCodeTypeAndName(
          holdingsStatCode.typeName,
          holdingsStatCode.code.name,
        );

        // Step 27: the administrative note is the same as in the field mapping profile
        HoldingsRecordView.checkAdministrativeNote(adminNotes.holdings);
      },
    );
  });
});
