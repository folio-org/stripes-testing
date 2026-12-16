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
  VENDOR_NAMES,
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
      let vendorOrganizationId;
      let donorOrganization;
      const randomPostfix = getRandomPostfix();
      const orderLineTitle = 'AT_C552506_Quiet time.';
      const filePathForCreateOrder = 'marcBibC552506.mrc';
      const marcFileName = `AT_C552506_MarcFile_${randomPostfix}.mrc`;
      const vendorOrganization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C552506_Organization_Vendor_${randomPostfix}`,
        code: `AT_C552506_V_${randomPostfix}`,
      };
      const mappingProfile = {
        name: `AT_C552506_DonorOrder_MappingProfile_${randomPostfix}`,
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
        donor: [{ value: '865$a', existingStatus: false }],
      };
      const actionProfile = {
        name: `AT_C552506_DonorOrder_ActionProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
      };
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C552506_DonorOrder_JobProfile_${randomPostfix}`,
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

      before('Create vendor organization, set up donor, create user and login', () => {
        cy.getAdminToken();
        Organizations.createOrganizationViaApi(vendorOrganization).then((id) => {
          vendorOrganizationId = id;
        });
        Organizations.getOrganizationViaApi({ query: `name="${VENDOR_NAMES.AMAZON}"` }).then(
          (organization) => {
            donorOrganization = organization;
            organization.isDonor = true;
            Organizations.addDonorInfoViaApi(organization.id, organization);
          },
        );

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
              CapabilitySets.uiOrganizationsView,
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
        Organizations.deleteOrganizationViaApi(vendorOrganizationId);
      });

      it(
        'C552506 Importing order with donor information using mapping (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C552506'] },
        () => {
          // Steps 1-3: Open the new field mapping profile form, populate the order fields and
          // map the donor from the 865$a field
          FieldMappingProfiles.openNewMappingProfileForm();
          NewFieldMappingProfile.fillOrderMappingProfile(mappingProfile);
          emptyDisabledFields.forEach(({ accordion, fieldName }) => {
            NewFieldMappingProfile.verifyFieldEmptyAndDisabled(accordion, fieldName);
          });

          // Step 4: Save the field mapping profile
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

          // Step 13: Check the job is completed, the order was created and no inventory records were
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(marcFileName);
          FileDetails.checkOrderQuantityInSummaryTable('1');
          FileDetails.checkInstanceQuantityInSummaryTable();
          FileDetails.checkHoldingsQuantityInSummaryTable();
          FileDetails.checkItemQuantityInSummaryTable();

          // Step 14: Open the created order line via the "Created" hotlink
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();

          // Step 15: Check the donor in "Donor information" accordion and its link to Organizations
          OrderLines.checkDonorInformation([donorOrganization.name]);
          OrderLines.checkDonorNameIsLink(donorOrganization.name);
          OrderLines.clickDonorNameLink(donorOrganization.name);
          Organizations.checkOrganizationInfo(donorOrganization);
        },
      );
    });
  });
});
