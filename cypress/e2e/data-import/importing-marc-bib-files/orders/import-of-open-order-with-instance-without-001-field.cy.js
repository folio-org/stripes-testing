import {
  ACQUISITION_METHOD_NAMES,
  APPLICATION_NAMES,
  DEFAULT_ACTION_PROFILE_NAMES,
  FOLIO_RECORD_TYPE,
  JOB_STATUS_NAMES,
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
import { InventoryInstances } from '../../../../support/fragments/inventory';
import InstanceRecordView from '../../../../support/fragments/inventory/instanceRecordView';
import NewOrganization from '../../../../support/fragments/organizations/newOrganization';
import Organizations from '../../../../support/fragments/organizations/organizations';
import OrderLines from '../../../../support/fragments/orders/orderLines';
import Orders from '../../../../support/fragments/orders/orders';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../../support/fragments/settings/dataImport';
import FieldMappingProfiles from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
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
      const organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C688753_Organization_${randomPostfix}`,
        code: `AT_C688753_${randomPostfix}`,
      };
      const orderLineTitle = 'AT_C688753_RUBY BRIDGES';
      const instanceTitle = 'AT_C688753_RUBY BRIDGES : a talk with my teacher.';
      const modeOfIssuance = 'single unit';
      const filePathForCreateOrder = 'marcBibC688753.mrc';
      const marcFileName = `AT_C688753_MarcFile_${randomPostfix}.mrc`;
      const mappingProfile = {
        name: `AT_C688753_PhysicalOrder_MappingProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        orderStatus: ORDER_STATUSES.OPEN,
        approved: true,
        vendor: organization.name,
        title: '245$a',
        acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
        orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
        receivingWorkflow: 'Synchronized',
        physicalUnitPrice: '"20"',
        quantityPhysical: '"1"',
        currency: 'USD',
      };
      const actionProfile = {
        name: `AT_C688753_PhysicalOrder_ActionProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
      };
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C688753_PhysicalOrder_JobProfile_${randomPostfix}`,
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
        cy.getAdminToken(false);
        Users.deleteViaApi(user.userId);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
        OrderLines.getOrderLineViaApi({ query: `titleOrPackage=="${orderLineTitle}*"` }).then(
          (orderLines) => {
            orderLines.forEach((orderLine) => {
              Orders.deleteOrderViaApi(orderLine.purchaseOrderId);
            });
          },
        );
        InventoryInstances.deleteInstanceByTitleViaApi(instanceTitle);
        Organizations.deleteOrganizationViaApi(organizationId);
      });

      it(
        'C688753 Import of open order with instance that does not contains 001 field (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C688753'] },
        () => {
          // Steps 1-3: Create the order field mapping profile
          FieldMappingProfiles.createOrderMappingProfile(mappingProfile);
          FieldMappingProfiles.checkMappingProfilePresented(mappingProfile.name);

          // Steps 4-6: Create the action profile linked to the mapping profile
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
          SettingsActionProfiles.create(actionProfile, mappingProfile.name);
          SettingsActionProfiles.checkActionProfilePresented(actionProfile.name);

          // Steps 7-9: Create the job profile with the order and default create instance action profiles
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
          JobProfiles.createJobProfile(jobProfile);
          NewJobProfile.linkActionProfile(actionProfile);
          NewJobProfile.linkActionProfileByName(DEFAULT_ACTION_PROFILE_NAMES.CREATE_INSTANCE);
          NewJobProfile.saveAndClose();
          JobProfiles.checkJobProfilePresented(jobProfile.profileName);

          // Step 10: Upload the MARC file
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          DataImport.verifyUploadState();
          DataImport.uploadFile(filePathForCreateOrder, marcFileName);
          JobProfiles.waitFileIsUploaded();

          // Step 11: Run the import with the created job profile
          JobProfiles.search(jobProfile.profileName);
          JobProfiles.runImportFile();

          // Step 12: Check the job is completed without errors, instance and order are created with hotlinks
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(marcFileName);
          FileDetails.checkInstanceQuantityInSummaryTable('1');
          FileDetails.checkOrderQuantityInSummaryTable('1');
          FileDetails.checkErrorQuantityInSummaryTable();
          [
            FileDetails.columnNameInResultList.instance,
            FileDetails.columnNameInResultList.order,
          ].forEach((columnName) => {
            FileDetails.checkStatusInColumn(RECORD_STATUSES.CREATED, columnName);
          });

          // Step 13: Open the created instance via the hotlink
          FileDetails.openInstanceInInventory(RECORD_STATUSES.CREATED);
          InstanceRecordView.verifyInstanceIsOpened(instanceTitle);

          // Step 14: Check "Mode of issuance" is populated according to the LDR in the file
          InstanceRecordView.verifyModeOfIssuance(modeOfIssuance);
        },
      );
    });
  });
});
