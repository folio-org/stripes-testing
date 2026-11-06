import {
  ACQUISITION_METHOD_NAMES,
  APPLICATION_NAMES,
  FOLIO_RECORD_TYPE,
  JOB_STATUS_NAMES,
  LOCATION_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  RECORD_STATUSES,
} from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import DataImport from '../../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../../support/fragments/data_import/logs/logs';
import NewOrganization from '../../../../support/fragments/organizations/newOrganization';
import Organizations from '../../../../support/fragments/organizations/organizations';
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
      let organizationId;
      const randomPostfix = getRandomPostfix();
      const orderLineTitle = 'AT_C464305_Quiet time.';
      const filePathForCreateOrder = 'marcBIbC464305.mrc';
      const marcFileName = `AT_C464305_MarcFile_${randomPostfix}.mrc`;
      const organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C464305_Organization_${randomPostfix}`,
        code: `(AT_C464305_${randomPostfix}`,
      };
      const mappingProfile = {
        name: `AT_C464305_PhysicalOrder_MappingProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        orderStatus: ORDER_STATUSES.OPEN,
        approved: true,
        vendor: organization.code,
        title: '245$a',
        acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
        orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
        receivingWorkflow: 'Synchronized',
        physicalUnitPrice: '"20"',
        quantityPhysical: '"1"',
        currency: 'USD',
        locationName: `"${LOCATION_NAMES.ANNEX}"`,
        locationQuantityPhysical: '"1"',
      };
      const actionProfile = {
        name: `AT_C464305_PhysicalOrder_ActionProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
      };
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C464305_PhysicalOrder_JobProfile_${randomPostfix}`,
      };

      before('Create organization, user and login', () => {
        cy.getAdminToken();
        Organizations.createOrganizationViaApi(organization).then((id) => {
          organizationId = id;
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
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
        OrderLines.getOrderLineViaApi({ query: `titleOrPackage=="${orderLineTitle}"` }).then(
          (orderLines) => {
            orderLines.forEach((orderLine) => {
              Orders.deleteOrderViaApi(orderLine.purchaseOrderId);
            });
          },
        );
        Organizations.deleteOrganizationViaApi(organizationId);
      });

      // Can be flaky due to MODORDERS-1488: mod-orders caches organizations for data import for 1 hour,
      // so the newly created vendor is dropped from the imported order if the cache was loaded earlier
      it(
        'C464305 Import to create open orders: Physical resource with NO Inventory and non-default mapping (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C464305'] },
        () => {
          // Steps 1-4: Create the order field mapping profile with the vendor code typed in
          FieldMappingProfiles.openNewMappingProfileForm();
          NewFieldMappingProfile.fillOrderMappingProfile(mappingProfile, {
            typeVendorValue: true,
          });
          NewFieldMappingProfile.save();
          FieldMappingProfileView.closeViewMode(mappingProfile.name);
          FieldMappingProfiles.checkMappingProfilePresented(mappingProfile.name);

          // Steps 5-7: Create the action profile linked to the mapping profile
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
          SettingsActionProfiles.create(actionProfile, mappingProfile.name);
          SettingsActionProfiles.checkActionProfilePresented(actionProfile.name);

          // Steps 8-10: Create the job profile with the action profile attached
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
          JobProfiles.createJobProfile(jobProfile);
          NewJobProfile.linkActionProfile(actionProfile);
          NewJobProfile.saveAndClose();
          JobProfiles.checkJobProfilePresented(jobProfile.profileName);

          // Step 11: Upload the MARC file
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          DataImport.verifyUploadState();
          DataImport.uploadFile(filePathForCreateOrder, marcFileName);
          JobProfiles.waitFileIsUploaded();

          // Step 12: Run the import with the created job profile
          JobProfiles.search(jobProfile.profileName);
          JobProfiles.runImportFile();

          // Step 13: Check the job completed, the order was created and no inventory records were
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(marcFileName);
          FileDetails.checkOrderQuantityInSummaryTable('1');
          FileDetails.checkInstanceQuantityInSummaryTable();
          FileDetails.checkHoldingsQuantityInSummaryTable();
          FileDetails.checkItemQuantityInSummaryTable();

          // Step 14: Open the created order
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();

          // Step 15: Open the PO and check the Vendor is the created organization
          OrderLines.viewPO();
          Orders.checkCreatedOrder({ vendor: organization.name });
        },
      );
    });
  });
});
