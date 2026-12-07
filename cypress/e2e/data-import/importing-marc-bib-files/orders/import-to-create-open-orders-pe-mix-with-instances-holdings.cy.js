import {
  ACQUISITION_METHOD_NAMES,
  APPLICATION_NAMES,
  DEFAULT_ACTION_PROFILE_NAMES,
  FOLIO_RECORD_TYPE,
  JOB_STATUS_NAMES,
  LOCATION_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS_VIEW,
  RECORD_STATUSES,
  VENDOR_NAMES,
} from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import DataImport from '../../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../../support/fragments/data_import/logs/logs';
import { InventoryInstances } from '../../../../support/fragments/inventory';
import HoldingsRecordView from '../../../../support/fragments/inventory/holdingsRecordView';
import InstanceRecordView from '../../../../support/fragments/inventory/instanceRecordView';
import OrderLines from '../../../../support/fragments/orders/orderLines';
import Orders from '../../../../support/fragments/orders/orders';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../../support/fragments/settings/dataImport';
import FieldMappingProfileView from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import FieldMappingProfiles from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import NewFieldMappingProfile from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../../support/fragments/settings/dataImport/settingsDataImport';
import SettingsMenu from '../../../../support/fragments/settingsMenu';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    describe('Orders', () => {
      let user;
      let orderNumber;
      let instanceHrid;
      const randomPostfix = getRandomPostfix();
      const instanceTitle = 'AT_C380471_Quiet time.';
      const filePathForCreateOrder = 'marcBibC380471.mrc';
      const marcFileName = `AT_C380471_MarcFile_${randomPostfix}.mrc`;
      const collectionOfMappingAndActionProfiles = [
        {
          mappingProfile: {
            name: `AT_C380471_PEMixOrder_MappingProfile_${randomPostfix}`,
            typeValue: FOLIO_RECORD_TYPE.ORDER,
            orderStatus: ORDER_STATUSES.OPEN,
            approved: true,
            vendor: VENDOR_NAMES.GOBI,
            title: '245$a',
            acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
            orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PE_MIX,
            receivingWorkflow: 'Synchronized',
            physicalUnitPrice: '"20"',
            quantityPhysical: '"1"',
            currency: 'USD',
            electronicUnitPrice: '"25"',
            quantityElectronic: '"1"',
            locationName: `"${LOCATION_NAMES.ANNEX}"`,
            locationQuantityPhysical: '"1"',
            locationQuantityElectronic: '"1"',
          },
          actionProfile: {
            typeValue: FOLIO_RECORD_TYPE.ORDER,
            name: `AT_C380471_PEMixOrder_ActionProfile_${randomPostfix}`,
          },
        },
        {
          mappingProfile: {
            typeValue: FOLIO_RECORD_TYPE.HOLDINGS,
            name: `AT_C380471_SimpleHoldings_MappingProfile_${randomPostfix}`,
            permanentLocation: `"${LOCATION_NAMES.ANNEX}"`,
          },
          actionProfile: {
            typeValue: FOLIO_RECORD_TYPE.HOLDINGS,
            name: `AT_C380471_SimpleHoldings_ActionProfile_${randomPostfix}`,
          },
        },
      ];
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C380471_PEMixOrder_JobProfile_${randomPostfix}`,
      };

      before('Create user and login', () => {
        cy.createTempUser([]).then((userProperties) => {
          user = userProperties;
          cy.assignCapabilitiesToExistingUser(
            user.userId,
            [],
            [
              CapabilitySets.uiDataImportSettingsManage,
              CapabilitySets.uiDataImport,
              CapabilitySets.uiOrganizationsView,
              CapabilitySets.uiInventory,
              CapabilitySets.uiOrdersOrdersView,
            ],
          );

          cy.login(user.username, user.password, {
            path: SettingsMenu.mappingProfilePath,
            waiter: FieldMappingProfiles.waitLoading,
          });
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(user.userId);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);

        collectionOfMappingAndActionProfiles.forEach((profile) => {
          SettingsActionProfiles.deleteActionProfileByNameViaApi(profile.actionProfile.name);
          SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(
            profile.mappingProfile.name,
          );
        });

        Orders.deleteOrderByOrderNumberViaApi(orderNumber);
        cy.getInstance({ limit: 1, expandAll: true, query: `"hrid"=="${instanceHrid}"` }).then(
          (instance) => {
            InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instance.id);
          },
        );
      });

      it(
        'C380471 Import to create open orders: P/E mix with Instances, Holdings (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C380471'] },
        () => {
          // Steps 1-4: Create the order field mapping profile
          FieldMappingProfiles.createOrderMappingProfile(
            collectionOfMappingAndActionProfiles[0].mappingProfile,
          );
          FieldMappingProfiles.checkMappingProfilePresented(
            collectionOfMappingAndActionProfiles[0].mappingProfile.name,
          );

          // Steps 5-7: Create the holdings field mapping profile
          FieldMappingProfiles.openNewMappingProfileForm();
          NewFieldMappingProfile.fillSummaryInMappingProfile(
            collectionOfMappingAndActionProfiles[1].mappingProfile,
          );
          NewFieldMappingProfile.fillPermanentLocation(
            collectionOfMappingAndActionProfiles[1].mappingProfile.permanentLocation,
          );
          NewFieldMappingProfile.save();
          FieldMappingProfileView.closeViewMode(
            collectionOfMappingAndActionProfiles[1].mappingProfile.name,
          );
          FieldMappingProfiles.checkMappingProfilePresented(
            collectionOfMappingAndActionProfiles[1].mappingProfile.name,
          );

          // Steps 8-13: Create the order and holdings action profiles
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);

          collectionOfMappingAndActionProfiles.forEach((profile) => {
            SettingsActionProfiles.create(profile.actionProfile, profile.mappingProfile.name);
            SettingsActionProfiles.checkActionProfilePresented(profile.actionProfile.name);
          });

          // Steps 14-16: Create the job profile with the three action profiles in sequence
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
          JobProfiles.createJobProfile(jobProfile);
          NewJobProfile.linkActionProfile(collectionOfMappingAndActionProfiles[0].actionProfile);
          NewJobProfile.linkActionProfileByName(DEFAULT_ACTION_PROFILE_NAMES.CREATE_INSTANCE);
          NewJobProfile.linkActionProfile(collectionOfMappingAndActionProfiles[1].actionProfile);
          NewJobProfile.saveAndClose();
          JobProfiles.checkJobProfilePresented(jobProfile.profileName);

          // Step 17: Upload the MARC file
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          DataImport.verifyUploadState();
          DataImport.uploadFile(filePathForCreateOrder, marcFileName);
          JobProfiles.waitFileIsUploaded();

          // Step 18: Run the import with the created job profile
          JobProfiles.search(jobProfile.profileName);
          JobProfiles.runImportFile();

          // Step 19: Check the job is completed and instance, holdings and order are created
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(marcFileName);

          [
            FileDetails.columnNameInResultList.srsMarc,
            FileDetails.columnNameInResultList.instance,
            FileDetails.columnNameInResultList.holdings,
            FileDetails.columnNameInResultList.order,
          ].forEach((columnName) => {
            FileDetails.checkStatusInColumn(RECORD_STATUSES.CREATED, columnName);
          });

          // Step 20: Open the created order
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();

          // Step 21: Check "Create inventory" in the Physical resources and E-resources accordions
          OrderLines.checkCreatedInventoryInPhysicalRecourceDetails(
            POL_CREATE_INVENTORY_SETTINGS_VIEW.INSTANCE_HOLDING,
          );
          OrderLines.checkCreatedInventoryInElectronicRecourceDetails(
            POL_CREATE_INVENTORY_SETTINGS_VIEW.INSTANCE_HOLDING,
          );
          OrderLines.getAssignedPOLNumber().then((polNumber) => {
            orderNumber = polNumber.replace(/-\d+$/, '');

            // Step 22: Open the linked instance and check the hotlink to the POL
            OrderLines.openLinkedInstance();
            InstanceRecordView.verifyInstanceIsOpened(instanceTitle);
            InstanceRecordView.getAssignedHRID().then((initialInstanceHrId) => {
              instanceHrid = initialInstanceHrId;
            });
            InstanceRecordView.verifyHotlinkToPOL(polNumber);

            // Step 23: Check that one holdings was created
            InstanceRecordView.verifyIsHoldingsCreated([`${LOCATION_NAMES.ANNEX_UI} >`]);

            // Step 24: Open the holdings and check the hotlink to the POL
            InstanceRecordView.openHoldingView();
            HoldingsRecordView.checkHoldingRecordViewOpened();
            HoldingsRecordView.checkHotlinkToPOL(polNumber);
          });
        },
      );
    });
  });
});
