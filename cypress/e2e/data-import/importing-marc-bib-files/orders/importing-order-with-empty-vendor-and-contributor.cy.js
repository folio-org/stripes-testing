import {
  ACQUISITION_METHOD_NAMES,
  APPLICATION_NAMES,
  FOLIO_RECORD_TYPE,
  JOB_STATUS_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_LINE_ACCORDION_NAMES,
  ORDER_STATUSES,
  POLINE_DETAILS_FIELDS,
  RECORD_STATUSES,
  THE_LIST_CONTAINS_NO_ITEMS,
} from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import DataImport from '../../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../../support/fragments/data_import/logs/logs';
import NewOrganization from '../../../../support/fragments/organizations/newOrganization';
import Organizations from '../../../../support/fragments/organizations/organizations';
import OrderLineDetails from '../../../../support/fragments/orders/orderLineDetails';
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
      let vendorOrganizationId;
      let orderNumber;
      const randomPostfix = getRandomPostfix();
      const filePathForCreateOrder = 'marcBibC663317.mrc';
      const marcFileName = `AT_C663317_MarcFile_${randomPostfix}.mrc`;
      const vendorOrganization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C663317_Organization_Vendor_${randomPostfix}`,
        code: `AT_C663317_V_${randomPostfix}`,
      };
      const mappingProfile = {
        name: `AT_C663317_EmptyVendorContributor_MappingProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        orderStatus: ORDER_STATUSES.OPEN,
        approved: true,
        vendor: vendorOrganization.name,
        title: '245$a',
        acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
        orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
        receivingWorkflow: 'Synchronized',
        physicalUnitPrice: '"20"',
        quantityPhysical: '"1"',
        currency: 'USD',
        contributor: '100$a; else 110$a; else 111$a',
        contributorType: 'Personal name',
        vendorReferenceNumber: '980$c',
        vendorReferenceType: 'Vendor internal number',
      };
      const actionProfile = {
        name: `AT_C663317_EmptyVendorContributor_ActionProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
      };
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C663317_EmptyVendorContributor_JobProfile_${randomPostfix}`,
      };
      const emptyDisabledFields = [
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          fieldName: POLINE_DETAILS_FIELDS.ELECTRONIC_UNIT_PRICE,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          fieldName: POLINE_DETAILS_FIELDS.QUANTITY_ELECTRONIC,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
          fieldName: POLINE_DETAILS_FIELDS.CREATE_INVENTORY,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
          fieldName: POLINE_DETAILS_FIELDS.MATERIAL_TYPE,
        },
      ];

      before('Create vendor organization, user and login', () => {
        cy.getAdminToken();
        Organizations.createOrganizationViaApi(vendorOrganization).then((id) => {
          vendorOrganizationId = id;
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
        cy.getAdminToken();
        Users.deleteViaApi(user.userId);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
        if (orderNumber) {
          Orders.getOrdersApi({ limit: 1, query: `"poNumber"=="${orderNumber}"` }).then(
            (orders) => {
              Orders.deleteOrderViaApi(orders[0].id);
            },
          );
        }
        Organizations.deleteOrganizationViaApi(vendorOrganizationId);
      });

      it(
        'C663317 Import of order with empty vendor and contributor (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C663317'] },
        () => {
          // Steps 1-4: Open the new field mapping profile form, populate the order fields,
          // and map the contributor and vendor reference number from absent MARC fields
          FieldMappingProfiles.openNewMappingProfileForm();
          NewFieldMappingProfile.fillOrderMappingProfile(mappingProfile);

          emptyDisabledFields.forEach(({ accordion, fieldName }) => {
            NewFieldMappingProfile.verifyFieldEmptyAndDisabled(accordion, fieldName);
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

          // Step 12: Upload the MARC file without 1xx and 980$c fields
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          DataImport.verifyUploadState();
          DataImport.uploadFile(filePathForCreateOrder, marcFileName);
          JobProfiles.waitFileIsUploaded();

          // Step 13: Run the import with the created job profile
          JobProfiles.search(jobProfile.profileName);
          JobProfiles.runImportFile();

          // Step 14: Check the job is completed, the order was created and no inventory records were
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(marcFileName);
          FileDetails.checkOrderQuantityInSummaryTable('1');
          FileDetails.checkInstanceQuantityInSummaryTable();
          FileDetails.checkHoldingsQuantityInSummaryTable();
          FileDetails.checkItemQuantityInSummaryTable();

          // Step 15: Open the created order line via the "Created" hotlink
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();
          OrderLines.getAssignedPOLNumber().then((polNumber) => {
            orderNumber = polNumber.replace(/-\d+$/, '');
          });

          // Step 16: Check "Contributor" and "Vendor reference number" fields are empty
          OrderLineDetails.checkItemDetailsSection([
            { key: 'Contributors', value: THE_LIST_CONTAINS_NO_ITEMS },
          ]);
          OrderLineDetails.checkVendorDetailsSection([
            { key: 'Vendor reference numbers', value: THE_LIST_CONTAINS_NO_ITEMS },
          ]);
        },
      );
    });
  });
});
