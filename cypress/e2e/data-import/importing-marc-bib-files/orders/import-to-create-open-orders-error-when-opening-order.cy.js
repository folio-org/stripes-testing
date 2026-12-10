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
  RECORD_STATUSES,
  VENDOR_NAMES,
} from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import DataImport from '../../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../../support/fragments/data_import/logs/logs';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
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
      const randomPostfix = getRandomPostfix();
      const instanceTitle = 'AT_C1322896_Quiet time.';
      const filePathForCreateOrder = 'marcBIbC1322896.mrc';
      const marcFileName = `AT_C1322896_MarcFile_${randomPostfix}.mrc`;
      const collectionOfMappingAndActionProfiles = [
        {
          mappingProfile: {
            name: `AT_C1322896_PhysicalOrder_MappingProfile_${randomPostfix}`,
            typeValue: FOLIO_RECORD_TYPE.ORDER,
            orderStatus: ORDER_STATUSES.OPEN,
            approved: true,
            vendor: VENDOR_NAMES.GOBI,
            title: '245$a',
            acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
            orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
            receivingWorkflow: 'Synchronized',
            physicalUnitPrice: '"20"',
            quantityPhysical: '"1"',
            currency: 'USD',
            locationName: `"${LOCATION_NAMES.ANNEX}"`,
            locationQuantityPhysical: '"1"',
          },
          actionProfile: {
            typeValue: FOLIO_RECORD_TYPE.ORDER,
            name: `AT_C1322896_PhysicalOrder_ActionProfile_${randomPostfix}`,
          },
        },
        {
          mappingProfile: {
            typeValue: FOLIO_RECORD_TYPE.HOLDINGS,
            name: `AT_C1322896_SimpleHoldings_MappingProfile_${randomPostfix}`,
            permanentLocation: `"${LOCATION_NAMES.ANNEX}"`,
          },
          actionProfile: {
            typeValue: FOLIO_RECORD_TYPE.HOLDINGS,
            name: `AT_C1322896_SimpleHoldings_ActionProfile_${randomPostfix}`,
          },
        },
        {
          mappingProfile: {
            typeValue: FOLIO_RECORD_TYPE.ITEM,
            name: `AT_C1322896_SimpleItem_MappingProfile_${randomPostfix}`,
            materialType: `"${MATERIAL_TYPE_NAMES.BOOK}"`,
            permanentLoanType: LOAN_TYPE_NAMES.COURSE_RESERVES,
            status: ITEM_STATUS_NAMES.ON_ORDER,
          },
          actionProfile: {
            typeValue: FOLIO_RECORD_TYPE.ITEM,
            name: `AT_C1322896_SimpleItem_ActionProfile_${randomPostfix}`,
          },
        },
      ];
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C1322896_PhysicalOrder_JobProfile_${randomPostfix}`,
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
        cy.getAdminToken().then(() => {
          Users.deleteViaApi(user.userId);
          SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
          collectionOfMappingAndActionProfiles.forEach((profile) => {
            SettingsActionProfiles.deleteActionProfileByNameViaApi(profile.actionProfile.name);
            SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(
              profile.mappingProfile.name,
            );
          });
          OrderLines.getOrderLineViaApi({ query: `titleOrPackage=="${instanceTitle}"` }).then(
            (orderLines) => {
              orderLines.forEach((orderLine) => {
                Orders.deleteOrderViaApi(orderLine.purchaseOrderId);
              });
            },
          );
          InventoryInstances.deleteFullInstancesByTitleViaApi(instanceTitle);
        });
      });

      it(
        'C1322896 Import to create open orders: error when opening order via DI (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C1322896'] },
        () => {
          // Steps 1-4: Create the order field mapping profile (Material type left empty)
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

          // Steps 8-10: Create the item field mapping profile
          FieldMappingProfiles.openNewMappingProfileForm();
          NewFieldMappingProfile.fillSummaryInMappingProfile(
            collectionOfMappingAndActionProfiles[2].mappingProfile,
          );
          NewFieldMappingProfile.fillMaterialType(
            collectionOfMappingAndActionProfiles[2].mappingProfile.materialType,
          );
          NewFieldMappingProfile.fillPermanentLoanType(
            collectionOfMappingAndActionProfiles[2].mappingProfile.permanentLoanType,
          );
          NewFieldMappingProfile.fillStatus(
            `"${collectionOfMappingAndActionProfiles[2].mappingProfile.status}"`,
          );
          NewFieldMappingProfile.save();
          FieldMappingProfileView.closeViewMode(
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

          // Step 25: Check the job status and that the order has an error
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED_WITH_ERRORS);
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

          FileDetails.checkStatusInColumn(
            RECORD_STATUSES.ERROR,
            FileDetails.columnNameInResultList.error,
          );

          // Step 26: Open the created order
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();

          // Step 27: Open the PO and check it was not opened
          OrderLines.viewPO();
          Orders.checkOrderStatus(ORDER_STATUSES.PENDING);
        },
      );
    });
  });
});
