import {
  ACQUISITION_METHOD_NAMES,
  APPLICATION_NAMES,
  FOLIO_RECORD_TYPE,
  JOB_STATUS_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_LINE_ACCORDION_NAMES,
  ORDER_MAPPING_PROFILE_ACCORDION_NAMES,
  ORDER_STATUSES,
  RECORD_STATUSES,
  VENDOR_NAMES,
} from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import DataImport from '../../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../../support/fragments/data_import/logs/fileDetails';
import JsonScreenView from '../../../../support/fragments/data_import/logs/jsonScreenView';
import Logs from '../../../../support/fragments/data_import/logs/logs';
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
      const randomPostfix = getRandomPostfix();
      const filePathForCreateOrder = 'marcBIbC377032.mrc';
      const marcFileName = `AT_C377032_MarcFile_${randomPostfix}.mrc`;
      const title = 'Ella & Basie!';
      const profileName = `AT_C377032 Order multiple product ID types: ISBN first ${randomPostfix}`;
      const mappingProfile = {
        name: profileName,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        orderStatus: ORDER_STATUSES.PENDING,
        vendor: VENDOR_NAMES.GOBI,
        title: '245$a',
        acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
        orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
        receivingWorkflow: 'Synchronized',
        physicalUnitPrice: '"1"',
        quantityPhysical: '"1"',
        currency: 'USD',
        createInventory: 'None',
        contributor: '100$a',
        contributorType: 'Personal name',
        productId: '020$a',
        qualifier: '020$q',
        productIDType: 'ISBN',
        incomingRecordType: 'MARC_BIBLIOGRAPHIC',
        recordType: 'ORDER',
        description: '',
      };
      const mappingProfileFieldValues = [
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          field: 'Purchase order status*',
          value: `"${mappingProfile.orderStatus}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          field: 'Vendor*',
          value: `"${mappingProfile.vendor}"`,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          field: 'Title*',
          value: mappingProfile.title,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          field: 'Contributor',
          value: mappingProfile.contributor,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          field: 'Contributor type',
          value: `"${mappingProfile.contributorType}"`,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          field: 'Product ID',
          value: mappingProfile.productId,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          field: 'Qualifier',
          value: mappingProfile.qualifier,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          field: 'Product ID type',
          value: `"${mappingProfile.productIDType}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          field: 'Acquisition method*',
          value: `"${mappingProfile.acquisitionMethod}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          field: 'Order format*',
          value: `"${mappingProfile.orderFormat}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          field: 'Receiving workflow*',
          value: `"${mappingProfile.receivingWorkflow}"`,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          field: 'Physical unit price',
          value: mappingProfile.physicalUnitPrice,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          field: 'Quantity physical',
          value: mappingProfile.quantityPhysical,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          field: 'Currency*',
          value: `"${mappingProfile.currency}"`,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
          field: 'Create inventory',
          value: `"${mappingProfile.createInventory}"`,
        },
      ];
      const actionProfile = {
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        name: profileName,
      };
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName,
      };

      before('Create test user and login', () => {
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
        cy.getAdminToken();
        Users.deleteViaApi(user.userId);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
        Orders.deleteOrderByOrderNumberViaApi(orderNumber);
      });

      it(
        'C377032 Verify that no errors appears after importing order without a mapped product identifier (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C377032'] },
        () => {
          // Step 1: Open the new field mapping profile form
          FieldMappingProfiles.openNewMappingProfileForm();

          // Steps 2-4: Populate order fields, contributor and product ID
          NewFieldMappingProfile.fillOrderMappingProfile(mappingProfile);
          NewFieldMappingProfile.checkPreviouslyPopulatedDataIsDisplayed(mappingProfile);

          mappingProfileFieldValues.forEach(({ accordion, field, value }) => {
            NewFieldMappingProfile.verifyFieldValue(accordion, field, value);
          });

          // Step 5: Save the field mapping profile
          NewFieldMappingProfile.save();
          FieldMappingProfileView.closeViewMode(mappingProfile.name);
          FieldMappingProfiles.checkMappingProfilePresented(mappingProfile.name);

          // Steps 6-8: Create the action profile linked to the mapping profile
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
          SettingsActionProfiles.create(actionProfile, mappingProfile.name);
          SettingsActionProfiles.checkActionProfilePresented(actionProfile.name);

          // Steps 9-11: Create the job profile with the action profile attached
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
          JobProfiles.createJobProfile(jobProfile);
          NewJobProfile.linkActionProfile(actionProfile);
          NewJobProfile.saveAndClose();
          JobProfiles.checkJobProfilePresented(jobProfile.profileName);

          // Step 12: Upload the MARC file without a 020 field
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          DataImport.verifyUploadState();
          DataImport.uploadFile(filePathForCreateOrder, marcFileName);
          JobProfiles.waitFileIsUploaded();

          // Step 13: Run the import with the created job profile
          JobProfiles.search(jobProfile.profileName);
          JobProfiles.runImportFile();

          // Step 14: Open log details and check the import completed without errors
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(marcFileName);
          FileDetails.checkStatusInColumn(
            RECORD_STATUSES.CREATED,
            FileDetails.columnNameInResultList.order,
          );
          FileDetails.checkErrorQuantityInSummaryTable('0', 3);
          FileDetails.openJsonScreen(title);
          JsonScreenView.verifyJsonScreenIsOpened();
          JsonScreenView.openOrderTab();
          JsonScreenView.getOrderNumber().then((number) => {
            orderNumber = number;
          });

          // Step 15: Open the created order and check Product identifier is empty
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          Logs.openFileDetails(marcFileName);
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();
          OrderLines.verifyProductIdentifierAbsent();
        },
      );
    });
  });
});
