import {
  ACQUISITION_METHOD_NAMES,
  APPLICATION_NAMES,
  DEFAULT_ACTION_PROFILE_NAMES,
  FOLIO_RECORD_TYPE,
  ITEM_STATUS_NAMES,
  JOB_STATUS_NAMES,
  LOAN_TYPE_NAMES,
  LOCATION_NAMES,
  MATERIAL_TYPE_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS_VIEW,
  RECORD_STATUSES,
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
import InventoryInstance from '../../../../support/fragments/inventory/inventoryInstance';
import ItemRecordView from '../../../../support/fragments/inventory/item/itemRecordView';
import OrderLines from '../../../../support/fragments/orders/orderLines';
import Orders from '../../../../support/fragments/orders/orders';
import NewOrganization from '../../../../support/fragments/organizations/newOrganization';
import Organizations from '../../../../support/fragments/organizations/organizations';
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
      let organizationId;
      const randomPostfix = getRandomPostfix();
      const organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C380480_Organization_${randomPostfix}`,
        code: `AT_C380480_${randomPostfix}`,
      };
      const instanceTitle = 'AT_C380480_Quiet time.';
      const filePathForCreateOrder = 'marcBibC380480.mrc';
      const marcFileName = `AT_C380480_MarcFile_${randomPostfix}.mrc`;
      const collectionOfMappingAndActionProfiles = [
        {
          mappingProfile: {
            name: `AT_C380480_ElectronicOrder_MappingProfile_${randomPostfix}`,
            typeValue: FOLIO_RECORD_TYPE.ORDER,
            orderStatus: ORDER_STATUSES.OPEN,
            approved: true,
            vendor: organization.name,
            title: '245$a',
            acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
            orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.ELECTRONIC_RESOURCE,
            receivingWorkflow: 'Synchronized',
            currency: 'USD',
            electronicUnitPrice: '"25"',
            quantityElectronic: '"1"',
            materialTypeElectronic: MATERIAL_TYPE_NAMES.BOOK,
            locationName: `"${LOCATION_NAMES.ANNEX}"`,
            locationQuantityElectronic: '"1"',
          },
          actionProfile: {
            typeValue: FOLIO_RECORD_TYPE.ORDER,
            name: `AT_C380480_ElectronicOrder_ActionProfile_${randomPostfix}`,
          },
        },
        {
          mappingProfile: {
            typeValue: FOLIO_RECORD_TYPE.HOLDINGS,
            name: `AT_C380480_SimpleHoldings_MappingProfile_${randomPostfix}`,
            permanentLocation: `"${LOCATION_NAMES.ANNEX}"`,
          },
          actionProfile: {
            typeValue: FOLIO_RECORD_TYPE.HOLDINGS,
            name: `AT_C380480_SimpleHoldings_ActionProfile_${randomPostfix}`,
          },
        },
        {
          mappingProfile: {
            typeValue: FOLIO_RECORD_TYPE.ITEM,
            name: `AT_C380480_SimpleItem_MappingProfile_${randomPostfix}`,
            materialType: `"${MATERIAL_TYPE_NAMES.BOOK}"`,
            permanentLoanType: LOAN_TYPE_NAMES.CAN_CIRCULATE,
            status: ITEM_STATUS_NAMES.ON_ORDER,
          },
          actionProfile: {
            typeValue: FOLIO_RECORD_TYPE.ITEM,
            name: `AT_C380480_SimpleItem_ActionProfile_${randomPostfix}`,
          },
        },
      ];
      const disabledPhysicalFields = [
        { accordion: 'Cost details', fieldName: 'Physical unit price' },
        { accordion: 'Cost details', fieldName: 'Quantity physical' },
        { accordion: 'Physical resource details', fieldName: 'Create inventory' },
        { accordion: 'Physical resource details', fieldName: 'Material type' },
      ];
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C380480_ElectronicOrder_JobProfile_${randomPostfix}`,
      };

      before('Create organization, user and login', () => {
        cy.getAdminToken();
        Organizations.createOrganizationViaApi(organization).then((response) => {
          organizationId = response;
        });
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

        if (orderNumber) {
          Orders.deleteOrderByOrderNumberViaApi(orderNumber);
        }
        Organizations.deleteOrganizationViaApi(organizationId);
        if (instanceHrid) {
          cy.getInstance({ limit: 1, expandAll: true, query: `"hrid"=="${instanceHrid}"` }).then(
            (instance) => {
              InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instance.id);
            },
          );
        }
      });

      it(
        'C380480 Import to create open orders: Electronic resource with Instances, Holdings, Items (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C380480'] },
        () => {
          // Steps 1-3: Fill the order field mapping profile
          FieldMappingProfiles.openNewMappingProfileForm();
          NewFieldMappingProfile.fillOrderMappingProfile(
            collectionOfMappingAndActionProfiles[0].mappingProfile,
          );
          disabledPhysicalFields.forEach(({ accordion, fieldName }) => {
            NewFieldMappingProfile.verifyFieldEmptyAndDisabled(accordion, fieldName);
          });
          NewFieldMappingProfile.verifyRowFieldEmptyAndDisabled(0, 'Location', 'Quantity physical');

          // Step 4: Save the order field mapping profile
          NewFieldMappingProfile.save();
          FieldMappingProfileView.closeViewMode(
            collectionOfMappingAndActionProfiles[0].mappingProfile.name,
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

          // Steps 8-10: Create the item field mapping profile
          FieldMappingProfiles.createItemMappingProfile(
            collectionOfMappingAndActionProfiles[2].mappingProfile,
          );
          FieldMappingProfiles.checkMappingProfilePresented(
            collectionOfMappingAndActionProfiles[2].mappingProfile.name,
          );

          // Steps 11-19: Create the order, holdings and item action profiles
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);

          collectionOfMappingAndActionProfiles.forEach((profile) => {
            SettingsActionProfiles.create(profile.actionProfile, profile.mappingProfile.name);
            SettingsActionProfiles.checkActionProfilePresented(profile.actionProfile.name);
          });

          // Steps 20-22: Create the job profile with the four action profiles in sequence
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
          JobProfiles.createJobProfile(jobProfile);
          NewJobProfile.linkActionProfile(collectionOfMappingAndActionProfiles[0].actionProfile);
          NewJobProfile.linkActionProfileByName(DEFAULT_ACTION_PROFILE_NAMES.CREATE_INSTANCE);
          NewJobProfile.linkActionProfile(collectionOfMappingAndActionProfiles[1].actionProfile);
          NewJobProfile.linkActionProfile(collectionOfMappingAndActionProfiles[2].actionProfile);
          NewJobProfile.saveAndClose();
          JobProfiles.checkJobProfilePresented(jobProfile.profileName);

          // Step 23: Upload the MARC file
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          DataImport.verifyUploadState();
          DataImport.uploadFile(filePathForCreateOrder, marcFileName);
          JobProfiles.waitFileIsUploaded();

          // Step 24: Run the import with the created job profile
          JobProfiles.search(jobProfile.profileName);
          JobProfiles.runImportFile();

          // Step 25: Check the job is completed and instance, holdings, item and order are created
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(marcFileName);

          [
            FileDetails.columnNameInResultList.srsMarc,
            FileDetails.columnNameInResultList.instance,
            FileDetails.columnNameInResultList.holdings,
            FileDetails.columnNameInResultList.item,
            FileDetails.columnNameInResultList.order,
          ].forEach((columnName) => {
            FileDetails.checkStatusInColumn(RECORD_STATUSES.CREATED, columnName);
          });

          // Step 26: Open the created order
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();

          // Step 27: Check "Create inventory" in the E-resources accordion
          OrderLines.checkCreatedInventoryInElectronicRecourceDetails(
            POL_CREATE_INVENTORY_SETTINGS_VIEW.INSTANCE_HOLDING_ITEM,
          );
          OrderLines.getAssignedPOLNumber().then((polNumber) => {
            orderNumber = polNumber.replace(/-\d+$/, '');

            // Step 28: Open the linked instance and check the hotlink to the POL
            OrderLines.openLinkedInstance();
            InstanceRecordView.verifyInstanceIsOpened(instanceTitle);
            InstanceRecordView.getAssignedHRID().then((initialInstanceHrId) => {
              instanceHrid = initialInstanceHrId;
            });
            InstanceRecordView.verifyHotlinkToPOL(polNumber);

            // Step 29: Check that one holdings was created
            InstanceRecordView.verifyIsHoldingsCreated([`${LOCATION_NAMES.ANNEX_UI} >`]);
            InventoryInstance.verifyHoldingsAccordionsCount(1);

            // Step 30: Open the holdings and check the hotlink to the POL
            InstanceRecordView.openHoldingView();
            HoldingsRecordView.checkHoldingRecordViewOpened();
            HoldingsRecordView.checkHotlinkToPOL(polNumber);
            HoldingsRecordView.close();

            // Step 31: Open the created item and check the hotlink to the POL
            InventoryInstance.openHoldingsAccordion(`${LOCATION_NAMES.ANNEX_UI} >`);
            InventoryInstance.openItemByBarcode('No barcode');
            ItemRecordView.waitLoading();
            ItemRecordView.checkHotlinksToCreatedPOL(polNumber);
          });
        },
      );
    });
  });
});
