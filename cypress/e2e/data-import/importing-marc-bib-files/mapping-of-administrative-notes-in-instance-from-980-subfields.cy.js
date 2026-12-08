import { EXISTING_RECORD_NAMES, JOB_STATUS_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../support/fragments/settings/dataImport';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix, { getRandomLetters } from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    const postfix = getRandomPostfix();
    const randomLetters = getRandomLetters(7);
    const instanceTitle = `AT_C423577_MarcBibInstance_${postfix}`;
    const marcFileName = `C423577_marcBib_${postfix}.mrc`;
    // The values of 980$c and 980$u, which are mapped to the 2 administrative notes
    const administrativeNotes = [
      `Adm note C423577 ${randomLetters}`,
      `Vendor order number C423577 ${randomLetters}`,
    ];
    const mappingProfile = { name: `AT_C423577_Create instance with admin notes ${postfix}` };
    const actionProfile = {
      name: `AT_C423577_Create instance with admin notes ${postfix}`,
      action: 'CREATE',
      folioRecordType: EXISTING_RECORD_NAMES.INSTANCE,
    };
    const jobProfile = { profileName: `AT_C423577_Create instance with admin notes ${postfix}` };
    const testData = {};

    before('Create test data, trigger import via API, login', () => {
      cy.getAdminToken();
      InventoryInstances.deleteFullInstancesByTitleViaApi('C423577_');

      // The file from the precondition: the administrative notes are in the 980 subfields c and u
      DataImport.createMarcFile({
        fileName: marcFileName,
        fields: [
          { tag: '245', indicators: ['1', '0'], content: `$a ${instanceTitle}` },
          {
            tag: '980',
            indicators: ['\\', '\\'],
            content: `$c ${administrativeNotes[0]} $u ${administrativeNotes[1]}`,
          },
        ],
      });

      // Steps 1-2: field mapping profile - cataloged date and 2 administrative notes
      NewFieldMappingProfile.createInstanceAdministrativeNoteMappingProfileViaApi({
        name: mappingProfile.name,
        administrativeNotes: ['980$c', '980$u'],
        catalogedDate: '###TODAY###',
      })
        .then((mappingProfileResponse) => {
          // Steps 3-4: action profile linked to the field mapping profile
          NewActionProfile.createActionProfileViaApi(
            actionProfile,
            mappingProfileResponse.body.id,
          ).then((actionProfileResponse) => {
            // Steps 5-6: job profile linked to the action profile
            NewJobProfile.createJobProfileWithLinkedActionProfileViaApi(
              jobProfile.profileName,
              actionProfileResponse.body.id,
            );
          });
        })
        .then(() => {
          // Steps 7-8: import of the file with the job profile
          DataImport.uploadFileViaApi(marcFileName, marcFileName, jobProfile.profileName).then(
            (response) => {
              testData.instanceId = response[0].instance.id;
            },
          );
        });

      cy.createTempUser([
        Permissions.settingsDataImportEnabled.gui,
        Permissions.moduleDataImportEnabled.gui,
        Permissions.inventoryAll.gui,
      ]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.dataImportPath,
          waiter: DataImport.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false).then(() => {
        Users.deleteViaApi(testData.user.userId);
        InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(testData.instanceId);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
        FileManager.deleteFile(`cypress/fixtures/${marcFileName}`);
      });
    });

    it(
      'C423577 Mapping of administrative notes in Instance: Case 2 (promin)',
      { tags: ['edgeCases', 'promin', 'C423577'] },
      () => {
        // Step 9: the job is completed without errors, Instance and SRS have status "Created"
        Logs.waitFileIsImported(marcFileName);
        Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
        Logs.openFileDetails(marcFileName);
        FileDetails.checkStatusInColumn(
          FileDetails.status.created,
          FileDetails.columnNameInResultList.srsMarc,
        );
        FileDetails.checkStatusInColumn(
          FileDetails.status.created,
          FileDetails.columnNameInResultList.instance,
        );

        // Step 10: the "Created" hotlink in the Instance column opens the Instance in Inventory
        FileDetails.openInstanceInInventory(FileDetails.status.created);
        InventoryInstance.waitLoading();
        InventoryInstance.waitInstanceRecordViewOpened();
        InventoryInstance.checkInstanceTitle(instanceTitle);

        // Step 11: the administrative notes are the values of 980$c and 980$u (2 rows)
        administrativeNotes.forEach((note) => {
          InstanceRecordView.verifyAdministrativeNote(note);
        });
      },
    );
  });
});
